-- ==============================================================================
-- REXORA POSTGRESQL SCHEMA MIGRATION 08: Phase B RLS, Role Escalation Guards & RPCs
-- Migration: 20261206000008_phase_b_rls_and_persistence_hardening.sql
-- Description:
--   1. Reconciles search_path='' and EXECUTE revokes on all SECURITY DEFINER helpers.
--   2. Prevents admin->owner privilege escalation in workspace_members & invitations.
--   3. Prevents editor self-approval bypass in posts when approval workflow is enabled.
--   4. Re-applies private chat & comment role RLS fixes cleanly (reconciling drift).
--   5. Adds profiles optional ui_preferences JSONB and approved-member profile isolation.
--   6. Adds atomic, email-verified accept_workspace_invitation RPC.
--   7. Keeps all operations additive & idempotent (zero destructive drops).
--
-- ROLLBACK NOTES:
--   Drop added index/columns (profiles.ui_preferences) and accept_workspace_invitation
--   function, and restore prior policy definitions from migrations 003/005 if needed.
-- ==============================================================================

-- 1. Ensure profile UI metadata column exists safely for persistent customization
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS ui_preferences JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Approved-member covering partial index for RLS performance
CREATE INDEX IF NOT EXISTS idx_workspace_members_approved_lookup
  ON public.workspace_members (workspace_id, user_id, role)
  WHERE status = 'approved';

-- 2. Harden handle_updated_at, handle_workspace_settings_defaults & claim_next_scheduled_posts search_path
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_workspace_settings_defaults()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.workspace_settings (workspace_id)
  VALUES (NEW.id)
  ON CONFLICT (workspace_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_next_scheduled_posts(
  p_worker_id TEXT,
  p_batch_size INT DEFAULT 5,
  p_lease_seconds INT DEFAULT 120
)
RETURNS SETOF public.posts
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  WITH candidate_posts AS (
    SELECT p.id
    FROM public.posts p
    WHERE p.status = 'SCHEDULED'
      AND p.scheduled_at <= now()
      AND (p.lease_expires_at IS NULL OR p.lease_expires_at <= now())
    ORDER BY p.scheduled_at ASC
    LIMIT p_batch_size
    FOR UPDATE SKIP LOCKED
  )
  UPDATE public.posts p
  SET
    status = 'PUBLISHING',
    claimed_by_worker = p_worker_id,
    lease_expires_at = now() + make_interval(secs => p_lease_seconds),
    updated_at = now()
  FROM candidate_posts c
  WHERE p.id = c.id
  RETURNING p.*;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_next_scheduled_posts(TEXT, INT, INT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_next_scheduled_posts(TEXT, INT, INT) TO service_role;

REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_workspace_owner_membership() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_workspace_settings_defaults() FROM PUBLIC, anon, authenticated;

-- 3. Tighten Profiles RLS (approved co-members only + explicit own insert fallback)
DROP POLICY IF EXISTS profiles_select_shared ON public.profiles;
CREATE POLICY profiles_select_shared ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1
      FROM public.workspace_members wm1
      JOIN public.workspace_members wm2 ON wm1.workspace_id = wm2.workspace_id
      WHERE wm1.user_id = (SELECT auth.uid())
        AND wm2.user_id = profiles.id
        AND wm1.status = 'approved'
        AND wm2.status = 'approved'
    )
  );

DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
CREATE POLICY profiles_insert_own ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

-- 4. Prevent Admin -> Owner Privilege Escalation on workspace_members
DROP POLICY IF EXISTS members_insert_admin ON public.workspace_members;
CREATE POLICY members_insert_admin ON public.workspace_members
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_workspace_role(workspace_id, ARRAY['owner'])
    OR (
      public.has_workspace_role(workspace_id, ARRAY['admin'])
      AND role IN ('editor', 'analyst', 'viewer')
    )
  );

DROP POLICY IF EXISTS members_update_admin ON public.workspace_members;
CREATE POLICY members_update_admin ON public.workspace_members
  FOR UPDATE TO authenticated
  USING (
    public.has_workspace_role(workspace_id, ARRAY['owner'])
    OR (
      public.has_workspace_role(workspace_id, ARRAY['admin'])
      AND role IN ('editor', 'analyst', 'viewer')
    )
  )
  WITH CHECK (
    public.has_workspace_role(workspace_id, ARRAY['owner'])
    OR (
      public.has_workspace_role(workspace_id, ARRAY['admin'])
      AND role IN ('editor', 'analyst', 'viewer')
    )
  );

DROP POLICY IF EXISTS members_delete_admin ON public.workspace_members;
CREATE POLICY members_delete_admin ON public.workspace_members
  FOR DELETE TO authenticated
  USING (
    public.has_workspace_role(workspace_id, ARRAY['owner'])
    OR (
      public.has_workspace_role(workspace_id, ARRAY['admin'])
      AND role IN ('editor', 'analyst', 'viewer')
    )
    OR ((SELECT auth.uid()) = user_id AND status = 'approved' AND role <> 'owner')
  );

-- Prevent non-owner authenticated callers from modifying permissions/status via raw PostgREST UPDATE
CREATE OR REPLACE FUNCTION public.protect_workspace_member_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := (SELECT auth.uid());
BEGIN
  IF v_uid IS NOT NULL AND current_user = 'authenticated' THEN
    IF NEW.workspace_id IS DISTINCT FROM OLD.workspace_id OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
      RAISE EXCEPTION 'Forbidden: workspace_id and user_id are immutable';
    END IF;
    IF NOT public.has_workspace_role(OLD.workspace_id, ARRAY['owner']) THEN
      IF NEW.permissions IS DISTINCT FROM OLD.permissions OR NEW.status IS DISTINCT FROM OLD.status THEN
        RAISE EXCEPTION 'Forbidden: Only Workspace Owner or authorized RPCs may alter permissions or approval status';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_workspace_members_protect_escalation ON public.workspace_members;
CREATE TRIGGER trg_workspace_members_protect_escalation
  BEFORE UPDATE ON public.workspace_members
  FOR EACH ROW EXECUTE FUNCTION public.protect_workspace_member_columns();

-- 5. Invitations RLS: Owner/Admin management (admin cannot grant admin) + Invitee read-own by verified email
DROP POLICY IF EXISTS invitations_select_admin ON public.workspace_invitations;
DROP POLICY IF EXISTS invitations_select_admin_or_invitee ON public.workspace_invitations;
CREATE POLICY invitations_select_admin_or_invitee ON public.workspace_invitations
  FOR SELECT TO authenticated
  USING (
    public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
    OR lower(email) = lower(COALESCE((SELECT auth.jwt()->>'email'), ''))
  );

DROP POLICY IF EXISTS invitations_insert_admin ON public.workspace_invitations;
CREATE POLICY invitations_insert_admin ON public.workspace_invitations
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_workspace_role(workspace_id, ARRAY['owner'])
    OR (
      public.has_workspace_role(workspace_id, ARRAY['admin'])
      AND role IN ('editor', 'analyst', 'viewer')
    )
  );

DROP POLICY IF EXISTS invitations_update_admin ON public.workspace_invitations;
CREATE POLICY invitations_update_admin ON public.workspace_invitations
  FOR UPDATE TO authenticated
  USING (
    public.has_workspace_role(workspace_id, ARRAY['owner'])
    OR (
      public.has_workspace_role(workspace_id, ARRAY['admin'])
      AND role IN ('editor', 'analyst', 'viewer')
    )
  )
  WITH CHECK (
    public.has_workspace_role(workspace_id, ARRAY['owner'])
    OR (
      public.has_workspace_role(workspace_id, ARRAY['admin'])
      AND role IN ('editor', 'analyst', 'viewer')
    )
  );

-- 6. Prevent Editor Self-Approval Bypass in posts RLS
DROP POLICY IF EXISTS posts_insert_creator ON public.posts;
CREATE POLICY posts_insert_creator ON public.posts
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = author_id
    AND (
      public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
      OR (
        public.has_workspace_role(workspace_id, ARRAY['editor'])
        AND approved_by IS NULL
        AND (
          status IN ('DRAFT', 'PENDING_APPROVAL')
          OR (
            status = 'SCHEDULED'
            AND NOT EXISTS (
              SELECT 1 FROM public.workspace_settings ws
              WHERE ws.workspace_id = posts.workspace_id
                AND COALESCE(ws.approval_workflow_enabled, TRUE) = TRUE
            )
          )
        )
      )
    )
  );

DROP POLICY IF EXISTS posts_update_editor ON public.posts;
CREATE POLICY posts_update_editor ON public.posts
  FOR UPDATE TO authenticated
  USING (
    public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
    OR (
      public.has_workspace_role(workspace_id, ARRAY['editor'])
      AND status NOT IN ('PUBLISHED', 'PUBLISHING')
    )
  )
  WITH CHECK (
    public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
    OR (
      public.has_workspace_role(workspace_id, ARRAY['editor'])
      AND approved_by IS NULL
      AND approved_at IS NULL
      AND status IN ('DRAFT', 'PENDING_APPROVAL', 'SCHEDULED')
      AND (
        status <> 'SCHEDULED'
        OR NOT EXISTS (
          SELECT 1 FROM public.workspace_settings ws
          WHERE ws.workspace_id = posts.workspace_id
            AND COALESCE(ws.approval_workflow_enabled, TRUE) = TRUE
        )
      )
    )
  );

CREATE OR REPLACE FUNCTION public.protect_post_immutable_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF (SELECT auth.uid()) IS NOT NULL AND current_user = 'authenticated' THEN
    IF NEW.workspace_id IS DISTINCT FROM OLD.workspace_id OR NEW.author_id IS DISTINCT FROM OLD.author_id THEN
      RAISE EXCEPTION 'Forbidden: Post workspace_id and author_id are immutable';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_posts_protect_immutable_fields ON public.posts;
CREATE TRIGGER trg_posts_protect_immutable_fields
  BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.protect_post_immutable_fields();

-- 7. Re-reconcile Private Chat & Comment Insert Policies (fixes remote drift)
DROP POLICY IF EXISTS chat_channels_select_member ON public.chat_channels;
CREATE POLICY chat_channels_select_member ON public.chat_channels
  FOR SELECT TO authenticated
  USING (
    public.is_workspace_member(workspace_id)
    AND (
      is_private = FALSE
      OR created_by = (SELECT auth.uid())
      OR EXISTS (
        SELECT 1 FROM public.chat_channel_members ccm
        WHERE ccm.channel_id = id AND ccm.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS chat_messages_select_member ON public.chat_messages;
CREATE POLICY chat_messages_select_member ON public.chat_messages
  FOR SELECT TO authenticated
  USING (
    public.is_workspace_member(workspace_id)
    AND EXISTS (
      SELECT 1 FROM public.chat_channels ch
      WHERE ch.id = channel_id
        AND (
          ch.is_private = FALSE
          OR ch.created_by = (SELECT auth.uid())
          OR EXISTS (
            SELECT 1 FROM public.chat_channel_members ccm
            WHERE ccm.channel_id = ch.id AND ccm.user_id = (SELECT auth.uid())
          )
        )
    )
  );

DROP POLICY IF EXISTS chat_messages_insert_member ON public.chat_messages;
CREATE POLICY chat_messages_insert_member ON public.chat_messages
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor'])
    AND author_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.chat_channels ch
      WHERE ch.id = channel_id
        AND (
          ch.is_private = FALSE
          OR ch.created_by = (SELECT auth.uid())
          OR EXISTS (
            SELECT 1 FROM public.chat_channel_members ccm
            WHERE ccm.channel_id = ch.id AND ccm.user_id = (SELECT auth.uid())
          )
        )
    )
  );

DROP POLICY IF EXISTS comments_insert_member ON public.comments;
CREATE POLICY comments_insert_member ON public.comments
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor'])
    AND author_id = (SELECT auth.uid())
  );

-- 8. Atomic Email-Verified Workspace Invitation Acceptance RPC
CREATE OR REPLACE FUNCTION public.accept_workspace_invitation(p_token_hash TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := (SELECT auth.uid());
  v_email TEXT;
  v_inv public.workspace_invitations%ROWTYPE;
  v_perms JSONB;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: Authentication required';
  END IF;

  SELECT lower(COALESCE(email, '')) INTO v_email
  FROM auth.users
  WHERE id = v_uid
    AND email_confirmed_at IS NOT NULL;

  IF v_email = '' THEN
    RAISE EXCEPTION 'Forbidden: Authenticated account lacks a verified confirmed email address';
  END IF;

  SELECT * INTO v_inv
  FROM public.workspace_invitations
  WHERE token_hash = p_token_hash
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'NotFound: Invalid invitation token or invite no longer exists';
  END IF;
  IF v_inv.revoked_at IS NOT NULL THEN
    RAISE EXCEPTION 'BadRequest: This invitation has been revoked by an administrator';
  END IF;
  IF v_inv.accepted_at IS NOT NULL THEN
    RAISE EXCEPTION 'BadRequest: This invitation has already been accepted';
  END IF;
  IF v_inv.expires_at < now() THEN
    RAISE EXCEPTION 'BadRequest: This invitation link has expired';
  END IF;
  IF lower(v_inv.email) <> v_email THEN
    RAISE EXCEPTION 'Forbidden: Invitation email does not match your authenticated account';
  END IF;

  UPDATE public.workspace_invitations
  SET accepted_at = now()
  WHERE id = v_inv.id AND accepted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'BadRequest: This invitation has already been accepted';
  END IF;

  v_perms := public.default_role_permissions(v_inv.role);

  INSERT INTO public.workspace_members (workspace_id, user_id, role, status, permissions, invited_by, approved_by, approved_at)
  VALUES (v_inv.workspace_id, v_uid, v_inv.role, 'approved', v_perms, v_inv.invited_by, v_inv.invited_by, now())
  ON CONFLICT (workspace_id, user_id) DO UPDATE
    SET role = CASE WHEN public.workspace_members.role = 'owner' THEN 'owner' ELSE EXCLUDED.role END,
        status = 'approved',
        permissions = public.default_role_permissions(CASE WHEN public.workspace_members.role = 'owner' THEN 'owner' ELSE EXCLUDED.role END),
        approved_by = COALESCE(public.workspace_members.approved_by, EXCLUDED.approved_by),
        approved_at = COALESCE(public.workspace_members.approved_at, now()),
        updated_at = now();

  INSERT INTO public.activity_logs (workspace_id, actor_id, action, entity_type, entity_id, details)
  VALUES (
    v_inv.workspace_id,
    v_uid,
    'invitation.accepted',
    'invitation',
    v_inv.id,
    jsonb_build_object('email', v_email, 'role', v_inv.role)
  );

  RETURN jsonb_build_object(
    'workspaceId', v_inv.workspace_id,
    'role', v_inv.role
  );
END;
$$;

REVOKE ALL ON FUNCTION public.accept_workspace_invitation(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_workspace_invitation(TEXT) TO authenticated, service_role;
