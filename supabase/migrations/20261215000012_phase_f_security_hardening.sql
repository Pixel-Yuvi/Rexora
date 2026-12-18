-- ============================================================================
-- REXORA POSTGRESQL SCHEMA MIGRATION 12: Phase F Security Hardening (Phase 1)
-- Migration: 20261215000012_phase_f_security_hardening.sql
--
-- Scope:
--   1. CRIT-01: Remove caller-supplied p_owner_email escalation from
--      resolve_my_workspace_access(); move configured owner bootstrap to a
--      service_role-only bootstrap_configured_owner() RPC.
--   2. NEW-02: Persist TOTP 2FA records (user_two_factor) and account deletion
--      requests (account_deletion_requests) in PostgreSQL with strict RLS and
--      column-level privileges so users cannot self-disable MFA via PostgREST.
--   3. NEW-03 / SEC-AUDIT-02: Persist per-user session epochs (auth_session_epochs)
--      and revoked single-use / logged-out token JTIs (revoked_auth_tokens)
--      for server-side JWT & 2FA challenge revocation.
--   4. HIGH-06b: Require active approved workspace membership in storage.objects
--      DELETE policy (rexora_media_delete_admin_or_owner).
--   5. HIGH-07b: Enforce created_by = auth.uid() on chat_channels insert and keep
--      chat_channel_members synchronized from private chat_channels.member_ids
--      (filtered to approved workspace_members).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. CRIT-01: Harden resolve_my_workspace_access & add service_role bootstrap
-- ----------------------------------------------------------------------------

REVOKE ALL ON FUNCTION public.resolve_my_workspace_access(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.resolve_my_workspace_access(TEXT) FROM anon, authenticated;
DROP FUNCTION IF EXISTS public.resolve_my_workspace_access(TEXT);

CREATE OR REPLACE FUNCTION public.resolve_my_workspace_access()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID := (SELECT auth.uid());
  v_email TEXT;
  v_name TEXT;
  v_avatar TEXT;
  v_provider TEXT;
  v_ws public.workspaces%ROWTYPE;
  v_member public.workspace_members%ROWTYPE;
  v_settings public.workspace_settings%ROWTYPE;
  v_req public.workspace_access_requests%ROWTYPE;
  v_allowlisted BOOLEAN := FALSE;
  v_perms JSONB;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT
    lower(COALESCE(u.email, '')),
    COALESCE(
      u.raw_user_meta_data->>'full_name',
      u.raw_user_meta_data->>'name',
      split_part(COALESCE(u.email, 'user'), '@', 1)
    ),
    COALESCE(u.raw_user_meta_data->>'avatar_url', u.raw_user_meta_data->>'picture'),
    CASE
      WHEN u.raw_app_meta_data->>'provider' IN ('google', 'github') THEN u.raw_app_meta_data->>'provider'
      ELSE 'email'
    END
  INTO v_email, v_name, v_avatar, v_provider
  FROM auth.users u
  WHERE u.id = v_uid
    AND u.email_confirmed_at IS NOT NULL;

  IF v_email IS NULL OR v_email = '' THEN
    RAISE EXCEPTION 'Authenticated account has no confirmed email';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (v_uid, v_email, v_name, v_avatar)
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
        avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
        updated_at = now();

  -- Bootstrap primary workspace safely on an empty installation only.
  SELECT * INTO v_ws FROM public.workspaces ORDER BY created_at ASC LIMIT 1;
  IF NOT FOUND THEN
    INSERT INTO public.workspaces (name, slug, owner_id, plan)
    VALUES ('Summit Agency', 'summit-agency', v_uid, 'pro')
    ON CONFLICT (slug) DO NOTHING
    RETURNING * INTO v_ws;

    IF v_ws.id IS NULL THEN
      SELECT * INTO v_ws FROM public.workspaces ORDER BY created_at ASC LIMIT 1;
    END IF;
  END IF;

  -- Check existing workspace membership.
  SELECT * INTO v_member
  FROM public.workspace_members
  WHERE user_id = v_uid
  ORDER BY created_at ASC
  LIMIT 1;

  IF FOUND THEN
    SELECT * INTO v_ws FROM public.workspaces WHERE id = v_member.workspace_id;
    IF v_member.status = 'pending' THEN
      RETURN jsonb_build_object('accessStatus', 'pending_approval', 'membership', NULL);
    ELSIF v_member.status = 'rejected' THEN
      RETURN jsonb_build_object('accessStatus', 'rejected', 'membership', NULL);
    END IF;

    v_perms := public.default_role_permissions(v_member.role) || COALESCE(v_member.permissions, '{}'::jsonb);
    IF v_member.role = 'owner' THEN
      v_perms := public.default_role_permissions('owner');
    END IF;

    RETURN jsonb_build_object(
      'accessStatus', 'approved',
      'membership', jsonb_build_object(
        'workspaceId', v_ws.id,
        'workspaceName', v_ws.name,
        'workspaceSlug', v_ws.slug,
        'role', v_member.role,
        'status', 'approved',
        'permissions', v_perms
      )
    );
  END IF;

  -- Check prior rejection.
  SELECT * INTO v_req
  FROM public.workspace_access_requests
  WHERE workspace_id = v_ws.id AND email = v_email;

  IF FOUND AND v_req.status = 'rejected' THEN
    RETURN jsonb_build_object('accessStatus', 'rejected', 'membership', NULL);
  END IF;

  SELECT * INTO v_settings FROM public.workspace_settings WHERE workspace_id = v_ws.id;
  IF NOT FOUND THEN
    INSERT INTO public.workspace_settings (workspace_id)
    VALUES (v_ws.id)
    ON CONFLICT (workspace_id) DO NOTHING;
    SELECT * INTO v_settings FROM public.workspace_settings WHERE workspace_id = v_ws.id;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM unnest(COALESCE(v_settings.approved_email_allowlist, '{}')) AS rule
    WHERE lower(trim(rule)) = v_email
       OR (left(trim(rule), 1) = '@' AND '@' || split_part(v_email, '@', 2) = lower(trim(rule)))
  ) INTO v_allowlisted;

  IF COALESCE(v_settings.require_member_approval, TRUE) = FALSE OR v_allowlisted THEN
    v_perms := public.default_role_permissions('editor');
    INSERT INTO public.workspace_members (workspace_id, user_id, role, status, permissions, approved_at)
    VALUES (v_ws.id, v_uid, 'editor', 'approved', v_perms, now())
    ON CONFLICT (workspace_id, user_id) DO NOTHING;

    IF FOUND AND v_req.id IS NOT NULL THEN
      UPDATE public.workspace_access_requests
      SET status = 'approved', reviewed_at = now(), updated_at = now()
      WHERE id = v_req.id;
    END IF;

    RETURN jsonb_build_object(
      'accessStatus', 'approved',
      'membership', jsonb_build_object(
        'workspaceId', v_ws.id,
        'workspaceName', v_ws.name,
        'workspaceSlug', v_ws.slug,
        'role', 'editor',
        'status', 'approved',
        'permissions', v_perms
      )
    );
  END IF;

  INSERT INTO public.workspace_access_requests (
    workspace_id, user_id, email, full_name, avatar_url, provider, requested_role, status
  )
  VALUES (v_ws.id, v_uid, v_email, v_name, v_avatar, v_provider, 'editor', 'pending')
  ON CONFLICT (workspace_id, email) DO UPDATE
    SET user_id = EXCLUDED.user_id,
        full_name = EXCLUDED.full_name,
        avatar_url = COALESCE(EXCLUDED.avatar_url, public.workspace_access_requests.avatar_url),
        provider = EXCLUDED.provider,
        updated_at = now();

  RETURN jsonb_build_object('accessStatus', 'pending_approval', 'membership', NULL);
END;
$$;

REVOKE ALL ON FUNCTION public.resolve_my_workspace_access() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.resolve_my_workspace_access() FROM anon;
GRANT EXECUTE ON FUNCTION public.resolve_my_workspace_access() TO authenticated, service_role;

-- Trusted server-only owner bootstrap invoked exclusively with service_role when
-- backend environment ADMIN_OWNER_EMAIL explicitly matches the verified user email.
CREATE OR REPLACE FUNCTION public.bootstrap_configured_owner(
  p_user_id UUID,
  p_owner_email TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_email TEXT;
  v_name TEXT;
  v_avatar TEXT;
  v_ws public.workspaces%ROWTYPE;
  v_perms JSONB;
BEGIN
  IF p_user_id IS NULL OR p_owner_email IS NULL OR trim(p_owner_email) = '' THEN
    RAISE EXCEPTION 'Invalid owner bootstrap parameters';
  END IF;

  SELECT
    lower(COALESCE(u.email, '')),
    COALESCE(
      u.raw_user_meta_data->>'full_name',
      u.raw_user_meta_data->>'name',
      split_part(COALESCE(u.email, 'owner'), '@', 1)
    ),
    COALESCE(u.raw_user_meta_data->>'avatar_url', u.raw_user_meta_data->>'picture')
  INTO v_email, v_name, v_avatar
  FROM auth.users u
  WHERE u.id = p_user_id
    AND u.email_confirmed_at IS NOT NULL;

  IF v_email IS NULL OR v_email = '' OR v_email <> lower(trim(p_owner_email)) THEN
    RAISE EXCEPTION 'Confirmed user email does not match configured owner email';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (p_user_id, v_email, v_name, v_avatar)
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
        avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
        updated_at = now();

  SELECT * INTO v_ws FROM public.workspaces ORDER BY created_at ASC LIMIT 1;
  IF NOT FOUND THEN
    INSERT INTO public.workspaces (name, slug, owner_id, plan)
    VALUES ('Summit Agency', 'summit-agency', p_user_id, 'pro')
    ON CONFLICT (slug) DO NOTHING
    RETURNING * INTO v_ws;

    IF v_ws.id IS NULL THEN
      SELECT * INTO v_ws FROM public.workspaces ORDER BY created_at ASC LIMIT 1;
    END IF;
  END IF;

  v_perms := public.default_role_permissions('owner');
  INSERT INTO public.workspace_members (workspace_id, user_id, role, status, permissions, approved_at)
  VALUES (v_ws.id, p_user_id, 'owner', 'approved', v_perms, now())
  ON CONFLICT (workspace_id, user_id) DO UPDATE
    SET role = 'owner',
        status = 'approved',
        permissions = v_perms,
        approved_at = COALESCE(public.workspace_members.approved_at, now());

  RETURN jsonb_build_object(
    'accessStatus', 'approved',
    'membership', jsonb_build_object(
      'workspaceId', v_ws.id,
      'workspaceName', v_ws.name,
      'workspaceSlug', v_ws.slug,
      'role', 'owner',
      'status', 'approved',
      'permissions', v_perms
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.bootstrap_configured_owner(UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.bootstrap_configured_owner(UUID, TEXT) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bootstrap_configured_owner(UUID, TEXT) TO service_role;

-- ----------------------------------------------------------------------------
-- 2. NEW-02: Persistent Two-Factor Authentication & Account Deletion Tables
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.user_two_factor (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  secret_encrypted TEXT NOT NULL,
  recovery_codes_hashes TEXT[] NOT NULL DEFAULT '{}'::text[],
  status TEXT NOT NULL DEFAULT 'pending_setup'
    CHECK (status IN ('pending_setup', 'enabled', 'disabled')),
  enabled_at TIMESTAMPTZ,
  disabled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_user_two_factor_updated_at ON public.user_two_factor;
CREATE TRIGGER trg_user_two_factor_updated_at
  BEFORE UPDATE ON public.user_two_factor
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.user_two_factor ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_two_factor_select_own ON public.user_two_factor;
CREATE POLICY user_two_factor_select_own ON public.user_two_factor
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

REVOKE ALL ON TABLE public.user_two_factor FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, user_id, status, enabled_at, disabled_at, created_at, updated_at)
  ON TABLE public.user_two_factor TO authenticated;
GRANT ALL ON TABLE public.user_two_factor TO service_role;

CREATE TABLE IF NOT EXISTS public.account_deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'completed', 'cancelled')),
  scheduled_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_account_deletion_one_pending_per_user
  ON public.account_deletion_requests (user_id)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS idx_account_deletion_user_created
  ON public.account_deletion_requests (user_id, created_at DESC);

DROP TRIGGER IF EXISTS trg_account_deletion_requests_updated_at ON public.account_deletion_requests;
CREATE TRIGGER trg_account_deletion_requests_updated_at
  BEFORE UPDATE ON public.account_deletion_requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS account_deletion_select_own ON public.account_deletion_requests;
CREATE POLICY account_deletion_select_own ON public.account_deletion_requests
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

REVOKE ALL ON TABLE public.account_deletion_requests FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.account_deletion_requests TO authenticated;
GRANT ALL ON TABLE public.account_deletion_requests TO service_role;

-- ----------------------------------------------------------------------------
-- 3. NEW-03 / SEC-AUDIT-02: Session Epochs & Revoked Token JTIs
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.auth_session_epochs (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_epoch BIGINT NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.auth_session_epochs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.auth_session_epochs FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.auth_session_epochs TO service_role;

CREATE TABLE IF NOT EXISTS public.revoked_auth_tokens (
  jti TEXT PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL
    CHECK (purpose IN ('access', 'refresh', '2fa_challenge', 'oauth_code')),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_revoked_auth_tokens_expires
  ON public.revoked_auth_tokens (expires_at);

ALTER TABLE public.revoked_auth_tokens ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.revoked_auth_tokens FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.revoked_auth_tokens TO service_role;

-- ----------------------------------------------------------------------------
-- 4. HIGH-06b: Storage Delete Policy Requires Active Workspace Membership
-- ----------------------------------------------------------------------------

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'storage' AND table_name = 'objects'
  ) THEN
    DROP POLICY IF EXISTS rexora_media_delete_admin_or_owner ON storage.objects;
    CREATE POLICY rexora_media_delete_admin_or_owner ON storage.objects
      FOR DELETE TO authenticated
      USING (
        bucket_id = 'rexora-media'
        AND (storage.foldername(name))[1] = 'workspaces'
        AND EXISTS (
          SELECT 1
          FROM public.workspace_members wm
          WHERE wm.user_id = (SELECT auth.uid())
            AND wm.status = 'approved'
            AND wm.workspace_id::text = (storage.foldername(name))[2]
            AND (
              wm.role IN ('owner', 'admin')
              OR (owner = (SELECT auth.uid()) AND wm.role = 'editor')
            )
        )
      );
  END IF;
END $$;

DROP POLICY IF EXISTS media_assets_delete_admin ON public.media_assets;
CREATE POLICY media_assets_delete_admin ON public.media_assets
  FOR DELETE TO authenticated
  USING (
    public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
    OR (
      (SELECT auth.uid()) = uploader_id
      AND public.has_workspace_role(workspace_id, ARRAY['editor'])
    )
  );

-- ----------------------------------------------------------------------------
-- 5. HIGH-07b: Reconcile Private Chat Channel Membership & RLS
-- ----------------------------------------------------------------------------

DROP POLICY IF EXISTS chat_channels_create_editor ON public.chat_channels;
CREATE POLICY chat_channels_create_editor ON public.chat_channels
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor'])
    AND created_by = (SELECT auth.uid())
  );

-- Backfill chat_channel_members for existing private channels so RLS matches API.
INSERT INTO public.chat_channel_members (channel_id, workspace_id, user_id)
SELECT DISTINCT ch.id, ch.workspace_id, uid_val
FROM public.chat_channels ch
CROSS JOIN LATERAL unnest(
  ARRAY[ch.created_by] || COALESCE(ch.member_ids, '{}'::uuid[])
) AS uid_val
INNER JOIN public.workspace_members wm
  ON wm.workspace_id = ch.workspace_id
 AND wm.user_id = uid_val
 AND wm.status = 'approved'
WHERE ch.is_private = TRUE
  AND uid_val IS NOT NULL
ON CONFLICT (channel_id, user_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.sync_chat_channel_members()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_allowed_uids UUID[];
BEGIN
  IF NEW.is_private IS DISTINCT FROM TRUE THEN
    DELETE FROM public.chat_channel_members
    WHERE channel_id = NEW.id;
    RETURN NEW;
  END IF;

  SELECT COALESCE(array_agg(DISTINCT wm.user_id), '{}'::uuid[])
  INTO v_allowed_uids
  FROM unnest(ARRAY[NEW.created_by] || COALESCE(NEW.member_ids, '{}'::uuid[])) AS candidate(uid)
  INNER JOIN public.workspace_members wm
    ON wm.workspace_id = NEW.workspace_id
   AND wm.user_id = candidate.uid
   AND wm.status = 'approved';

  DELETE FROM public.chat_channel_members
  WHERE channel_id = NEW.id
    AND NOT (user_id = ANY(v_allowed_uids));

  INSERT INTO public.chat_channel_members (channel_id, workspace_id, user_id)
  SELECT NEW.id, NEW.workspace_id, uid
  FROM unnest(v_allowed_uids) AS uid
  ON CONFLICT (channel_id, user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_chat_channel_members ON public.chat_channels;
CREATE TRIGGER trg_sync_chat_channel_members
  AFTER INSERT OR UPDATE OF is_private, member_ids ON public.chat_channels
  FOR EACH ROW EXECUTE FUNCTION public.sync_chat_channel_members();
