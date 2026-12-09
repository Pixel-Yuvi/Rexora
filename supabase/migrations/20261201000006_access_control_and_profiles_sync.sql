-- ==============================================================================
-- REXORA MIGRATION 06: Profiles Sync, Company Verification Gate & Admin RPCs
-- ==============================================================================

-- 1. Ensure posts table supports PARTIALLY_PUBLISHED & lease columns for scheduler RPC
ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS claimed_by_worker TEXT,
  ADD COLUMN IF NOT EXISTS lease_expires_at TIMESTAMPTZ;

-- 2. Auto-sync auth.users -> public.profiles on registration / OAuth sign-in
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_name TEXT;
  v_avatar TEXT;
BEGIN
  v_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    split_part(COALESCE(NEW.email, 'user@rexora.io'), '@', 1)
  );
  v_avatar := COALESCE(
    NEW.raw_user_meta_data->>'avatar_url',
    NEW.raw_user_meta_data->>'picture'
  );

  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (NEW.id, lower(COALESCE(NEW.email, NEW.id::text || '@rexora.io')), v_name, v_avatar)
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
        avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
        updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- 3. Extend workspace_members & workspace_settings for granular verification & capabilities
ALTER TABLE public.workspace_members
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected')),
  ADD COLUMN IF NOT EXISTS permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;

ALTER TABLE public.workspace_settings
  ADD COLUMN IF NOT EXISTS require_member_approval BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS approved_email_allowlist TEXT[] NOT NULL DEFAULT '{}';

-- Restrict RLS helpers to approved members only
CREATE OR REPLACE FUNCTION public.is_workspace_member(lookup_workspace_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = lookup_workspace_id
      AND user_id = (SELECT auth.uid())
      AND status = 'approved'
  );
$$;

CREATE OR REPLACE FUNCTION public.get_workspace_role(lookup_workspace_id UUID)
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT role FROM public.workspace_members
  WHERE workspace_id = lookup_workspace_id
    AND user_id = (SELECT auth.uid())
    AND status = 'approved'
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.has_workspace_role(lookup_workspace_id UUID, allowed_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = lookup_workspace_id
      AND user_id = (SELECT auth.uid())
      AND status = 'approved'
      AND role = ANY(allowed_roles)
  );
$$;

-- 4. Workspace Access Requests table (pending / approved / rejected outsiders)
CREATE TABLE IF NOT EXISTS public.workspace_access_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  provider TEXT NOT NULL DEFAULT 'email' CHECK (provider IN ('email', 'google', 'github')),
  requested_role TEXT NOT NULL DEFAULT 'editor' CHECK (requested_role IN ('admin', 'editor', 'analyst', 'viewer')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_access_request_ws_email UNIQUE (workspace_id, email)
);

CREATE TRIGGER trg_workspace_access_requests_updated_at
  BEFORE UPDATE ON public.workspace_access_requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_access_requests_ws_status
  ON public.workspace_access_requests (workspace_id, status, created_at DESC);

ALTER TABLE public.workspace_access_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS access_requests_select_own_or_admin ON public.workspace_access_requests;
CREATE POLICY access_requests_select_own_or_admin ON public.workspace_access_requests
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
  );

DROP POLICY IF EXISTS access_requests_manage_admin ON public.workspace_access_requests;
CREATE POLICY access_requests_manage_admin ON public.workspace_access_requests
  FOR ALL TO authenticated
  USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

-- 5. Default permissions helper
CREATE OR REPLACE FUNCTION public.default_role_permissions(p_role TEXT)
RETURNS JSONB
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT CASE p_role
    WHEN 'owner' THEN '{"publish_posts":true,"manage_channels":true,"use_ai_studio":true,"use_creative_studio":true,"approve_content":true,"manage_media":true,"view_analytics":true,"run_scheduler":true,"admin_control":true}'::jsonb
    WHEN 'admin' THEN '{"publish_posts":true,"manage_channels":true,"use_ai_studio":true,"use_creative_studio":true,"approve_content":true,"manage_media":true,"view_analytics":true,"run_scheduler":true,"admin_control":true}'::jsonb
    WHEN 'editor' THEN '{"publish_posts":true,"manage_channels":false,"use_ai_studio":true,"use_creative_studio":true,"approve_content":false,"manage_media":true,"view_analytics":true,"run_scheduler":true,"admin_control":false}'::jsonb
    WHEN 'analyst' THEN '{"publish_posts":false,"manage_channels":false,"use_ai_studio":false,"use_creative_studio":false,"approve_content":false,"manage_media":false,"view_analytics":true,"run_scheduler":false,"admin_control":false}'::jsonb
    ELSE '{"publish_posts":false,"manage_channels":false,"use_ai_studio":false,"use_creative_studio":false,"approve_content":false,"manage_media":false,"view_analytics":false,"run_scheduler":false,"admin_control":false}'::jsonb
  END;
$$;

-- 6. Resolve authenticated user access against company workspace + allowlist + verification gate
CREATE OR REPLACE FUNCTION public.resolve_my_workspace_access(p_owner_email TEXT DEFAULT NULL)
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
    COALESCE(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', split_part(COALESCE(u.email, 'user'), '@', 1)),
    COALESCE(u.raw_user_meta_data->>'avatar_url', u.raw_user_meta_data->>'picture'),
    CASE
      WHEN u.raw_app_meta_data->>'provider' IN ('google', 'github') THEN u.raw_app_meta_data->>'provider'
      ELSE 'email'
    END
  INTO v_email, v_name, v_avatar, v_provider
  FROM auth.users u
  WHERE u.id = v_uid;

  IF v_email = '' THEN
    RAISE EXCEPTION 'Authenticated account has no verified email';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (v_uid, v_email, v_name, v_avatar)
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
        avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
        updated_at = now();

  -- Bootstrap primary workspace for the very first user (or configured owner email)
  SELECT * INTO v_ws FROM public.workspaces ORDER BY created_at ASC LIMIT 1;
  IF NOT FOUND THEN
    INSERT INTO public.workspaces (name, slug, owner_id, plan)
    VALUES ('Summit Agency', 'summit-agency', v_uid, 'pro')
    RETURNING * INTO v_ws;
  END IF;

  -- Check existing workspace membership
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

  -- Check configured ADMIN_OWNER_EMAIL promotion
  IF p_owner_email IS NOT NULL AND lower(trim(p_owner_email)) = v_email THEN
    v_perms := public.default_role_permissions('owner');
    INSERT INTO public.workspace_members (workspace_id, user_id, role, status, permissions, approved_at)
    VALUES (v_ws.id, v_uid, 'owner', 'approved', v_perms, now())
    ON CONFLICT (workspace_id, user_id) DO UPDATE
      SET role = 'owner', status = 'approved', permissions = v_perms, approved_at = now();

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
  END IF;

  -- Check prior rejection
  SELECT * INTO v_req
  FROM public.workspace_access_requests
  WHERE workspace_id = v_ws.id AND email = v_email;

  IF FOUND AND v_req.status = 'rejected' THEN
    RETURN jsonb_build_object('accessStatus', 'rejected', 'membership', NULL);
  END IF;

  SELECT * INTO v_settings FROM public.workspace_settings WHERE workspace_id = v_ws.id;
  IF NOT FOUND THEN
    INSERT INTO public.workspace_settings (workspace_id) VALUES (v_ws.id) RETURNING * INTO v_settings;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM unnest(COALESCE(v_settings.approved_email_allowlist, '{}')) AS rule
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

  -- Strict company gate: create or update pending request
  INSERT INTO public.workspace_access_requests (workspace_id, user_id, email, full_name, avatar_url, provider, requested_role, status)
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

REVOKE ALL ON FUNCTION public.resolve_my_workspace_access(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.resolve_my_workspace_access(TEXT) TO authenticated, service_role;

-- 7. Admin Control RPCs (enforced by auth.uid() owner/admin check)
CREATE OR REPLACE FUNCTION public.admin_get_overview(p_workspace_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_ws public.workspaces%ROWTYPE;
  v_settings public.workspace_settings%ROWTYPE;
  v_members JSONB;
  v_pending JSONB;
  v_rejected JSONB;
  v_logs JSONB;
BEGIN
  IF NOT public.has_workspace_role(p_workspace_id, ARRAY['owner', 'admin']) THEN
    RAISE EXCEPTION 'Forbidden: Owner or Admin role required';
  END IF;

  SELECT * INTO v_ws FROM public.workspaces WHERE id = p_workspace_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Workspace not found';
  END IF;

  SELECT * INTO v_settings FROM public.workspace_settings WHERE workspace_id = p_workspace_id;

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', wm.id,
      'workspaceId', wm.workspace_id,
      'userId', wm.user_id,
      'role', wm.role,
      'status', wm.status,
      'email', p.email,
      'name', p.full_name,
      'avatarUrl', p.avatar_url,
      'permissions', CASE WHEN wm.role = 'owner' THEN public.default_role_permissions('owner') ELSE public.default_role_permissions(wm.role) || COALESCE(wm.permissions, '{}'::jsonb) END,
      'createdAt', wm.created_at
    ) ORDER BY CASE wm.role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, wm.created_at ASC
  ), '[]'::jsonb)
  INTO v_members
  FROM public.workspace_members wm
  JOIN public.profiles p ON p.id = wm.user_id
  WHERE wm.workspace_id = p_workspace_id;

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', r.id,
      'workspaceId', r.workspace_id,
      'userId', r.user_id,
      'email', r.email,
      'fullName', r.full_name,
      'avatarUrl', r.avatar_url,
      'provider', r.provider,
      'requestedRole', r.requested_role,
      'status', r.status,
      'createdAt', r.created_at,
      'updatedAt', r.updated_at
    ) ORDER BY r.created_at DESC
  ), '[]'::jsonb)
  INTO v_pending
  FROM public.workspace_access_requests r
  WHERE r.workspace_id = p_workspace_id AND r.status = 'pending';

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', r.id,
      'userId', r.user_id,
      'email', r.email,
      'fullName', r.full_name,
      'provider', r.provider,
      'status', r.status,
      'createdAt', r.created_at
    ) ORDER BY r.updated_at DESC
  ), '[]'::jsonb)
  INTO v_rejected
  FROM public.workspace_access_requests r
  WHERE r.workspace_id = p_workspace_id AND r.status = 'rejected';

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', al.id,
      'action', al.action,
      'entityType', al.entity_type,
      'entityId', al.entity_id,
      'details', al.details,
      'createdAt', al.created_at
    ) ORDER BY al.created_at DESC
  ), '[]'::jsonb)
  INTO v_logs
  FROM (SELECT * FROM public.activity_logs WHERE workspace_id = p_workspace_id ORDER BY created_at DESC LIMIT 25) al;

  RETURN jsonb_build_object(
    'workspaceId', v_ws.id,
    'workspaceName', v_ws.name,
    'ownerId', v_ws.owner_id,
    'requireMemberApproval', COALESCE(v_settings.require_member_approval, TRUE),
    'approvedEmailAllowlist', COALESCE(to_jsonb(v_settings.approved_email_allowlist), '[]'::jsonb),
    'pendingRequests', v_pending,
    'rejectedRequests', v_rejected,
    'members', v_members,
    'recentLogs', v_logs
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_get_overview(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_get_overview(UUID) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_approve_member(
  p_workspace_id UUID,
  p_request_id UUID DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_email TEXT DEFAULT NULL,
  p_role TEXT DEFAULT 'editor',
  p_permissions JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor UUID := (SELECT auth.uid());
  v_actor_role TEXT := public.get_workspace_role(p_workspace_id);
  v_req public.workspace_access_requests%ROWTYPE;
  v_target_uid UUID;
  v_perms JSONB;
  v_member public.workspace_members%ROWTYPE;
BEGIN
  IF v_actor_role NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'Forbidden: Owner or Admin role required';
  END IF;
  IF (p_role IN ('owner', 'admin') OR COALESCE((p_permissions->>'admin_control')::boolean, FALSE)) AND v_actor_role <> 'owner' THEN
    RAISE EXCEPTION 'Forbidden: Only Workspace Owner can grant Admin role or admin_control authority';
  END IF;

  SELECT * INTO v_req
  FROM public.workspace_access_requests
  WHERE workspace_id = p_workspace_id
    AND (
      (p_request_id IS NOT NULL AND id = p_request_id)
      OR (p_user_id IS NOT NULL AND user_id = p_user_id)
      OR (p_email IS NOT NULL AND lower(email) = lower(p_email))
    )
  LIMIT 1;

  v_target_uid := COALESCE(p_user_id, v_req.user_id);
  IF v_target_uid IS NULL THEN
    RAISE EXCEPTION 'Pending access request or user not found';
  END IF;

  v_perms := public.default_role_permissions(p_role) || COALESCE(p_permissions, '{}'::jsonb);

  IF v_req.id IS NOT NULL THEN
    UPDATE public.workspace_access_requests
    SET status = 'approved', reviewed_by = v_actor, reviewed_at = now(), updated_at = now()
    WHERE id = v_req.id;
  END IF;

  INSERT INTO public.workspace_members (workspace_id, user_id, role, status, permissions, approved_by, approved_at)
  VALUES (p_workspace_id, v_target_uid, p_role, 'approved', v_perms, v_actor, now())
  ON CONFLICT (workspace_id, user_id) DO UPDATE
    SET role = EXCLUDED.role,
        status = 'approved',
        permissions = EXCLUDED.permissions,
        approved_by = v_actor,
        approved_at = now(),
        updated_at = now()
  RETURNING * INTO v_member;

  INSERT INTO public.activity_logs (workspace_id, actor_id, action, entity_type, entity_id, details)
  VALUES (p_workspace_id, v_actor, 'admin.member.approved', 'member', v_target_uid, jsonb_build_object('role', p_role, 'permissions', v_perms));

  RETURN jsonb_build_object(
    'id', v_member.id,
    'workspaceId', v_member.workspace_id,
    'userId', v_member.user_id,
    'role', v_member.role,
    'status', v_member.status,
    'permissions', v_member.permissions
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_approve_member(UUID, UUID, UUID, TEXT, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_approve_member(UUID, UUID, UUID, TEXT, TEXT, JSONB) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_reject_member(
  p_workspace_id UUID,
  p_request_id UUID DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_reason TEXT DEFAULT 'Denied by administrator'
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor UUID := (SELECT auth.uid());
  v_actor_role TEXT := public.get_workspace_role(p_workspace_id);
  v_req public.workspace_access_requests%ROWTYPE;
  v_target_uid UUID;
  v_existing_role TEXT;
BEGIN
  IF v_actor_role NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'Forbidden: Owner or Admin role required';
  END IF;

  SELECT * INTO v_req
  FROM public.workspace_access_requests
  WHERE workspace_id = p_workspace_id
    AND ((p_request_id IS NOT NULL AND id = p_request_id) OR (p_user_id IS NOT NULL AND user_id = p_user_id))
  LIMIT 1;

  v_target_uid := COALESCE(p_user_id, v_req.user_id);

  IF v_target_uid IS NOT NULL THEN
    SELECT role INTO v_existing_role
    FROM public.workspace_members
    WHERE workspace_id = p_workspace_id AND user_id = v_target_uid;

    IF v_existing_role = 'owner' THEN
      RAISE EXCEPTION 'Forbidden: Cannot revoke or reject the Workspace Owner';
    END IF;
    IF v_existing_role = 'admin' AND v_actor_role <> 'owner' THEN
      RAISE EXCEPTION 'Forbidden: Only Workspace Owner can revoke an Admin';
    END IF;

    UPDATE public.workspace_members
    SET status = 'rejected', updated_at = now()
    WHERE workspace_id = p_workspace_id AND user_id = v_target_uid;
  END IF;

  IF v_req.id IS NOT NULL THEN
    UPDATE public.workspace_access_requests
    SET status = 'rejected', reviewed_by = v_actor, reviewed_at = now(), rejection_reason = p_reason, updated_at = now()
    WHERE id = v_req.id;
  END IF;

  INSERT INTO public.activity_logs (workspace_id, actor_id, action, entity_type, entity_id, details)
  VALUES (p_workspace_id, v_actor, 'admin.member.rejected', 'member', COALESCE(v_target_uid, p_request_id), jsonb_build_object('reason', p_reason));
END;
$$;

REVOKE ALL ON FUNCTION public.admin_reject_member(UUID, UUID, UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_reject_member(UUID, UUID, UUID, TEXT) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_update_member_permissions(
  p_workspace_id UUID,
  p_member_id UUID,
  p_role TEXT DEFAULT NULL,
  p_permissions JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor UUID := (SELECT auth.uid());
  v_actor_role TEXT := public.get_workspace_role(p_workspace_id);
  v_member public.workspace_members%ROWTYPE;
  v_next_role TEXT;
  v_perms JSONB;
BEGIN
  IF v_actor_role NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'Forbidden: Owner or Admin role required';
  END IF;

  SELECT * INTO v_member
  FROM public.workspace_members
  WHERE workspace_id = p_workspace_id AND (id = p_member_id OR user_id = p_member_id)
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member not found';
  END IF;
  IF v_member.role = 'owner' THEN
    RAISE EXCEPTION 'Forbidden: Owner permissions are locked to full master authority';
  END IF;
  IF (v_member.role = 'admin' OR p_role IN ('admin', 'owner') OR COALESCE((p_permissions->>'admin_control')::boolean, FALSE)) AND v_actor_role <> 'owner' THEN
    RAISE EXCEPTION 'Forbidden: Only Workspace Owner can modify Admin authority';
  END IF;

  v_next_role := COALESCE(NULLIF(p_role, ''), v_member.role);
  v_perms := public.default_role_permissions(v_next_role) || COALESCE(v_member.permissions, '{}'::jsonb) || COALESCE(p_permissions, '{}'::jsonb);

  UPDATE public.workspace_members
  SET role = v_next_role, permissions = v_perms, updated_at = now()
  WHERE id = v_member.id
  RETURNING * INTO v_member;

  INSERT INTO public.activity_logs (workspace_id, actor_id, action, entity_type, entity_id, details)
  VALUES (p_workspace_id, v_actor, 'admin.member.permissions_updated', 'member', v_member.user_id, jsonb_build_object('role', v_member.role, 'permissions', v_member.permissions));

  RETURN jsonb_build_object(
    'id', v_member.id,
    'workspaceId', v_member.workspace_id,
    'userId', v_member.user_id,
    'role', v_member.role,
    'status', v_member.status,
    'permissions', v_member.permissions
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_member_permissions(UUID, UUID, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_update_member_permissions(UUID, UUID, TEXT, JSONB) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_update_policy(
  p_workspace_id UUID,
  p_require_member_approval BOOLEAN DEFAULT NULL,
  p_approved_email_allowlist TEXT[] DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor UUID := (SELECT auth.uid());
  v_settings public.workspace_settings%ROWTYPE;
BEGIN
  IF NOT public.has_workspace_role(p_workspace_id, ARRAY['owner', 'admin']) THEN
    RAISE EXCEPTION 'Forbidden: Owner or Admin role required';
  END IF;

  INSERT INTO public.workspace_settings (workspace_id) VALUES (p_workspace_id) ON CONFLICT (workspace_id) DO NOTHING;

  UPDATE public.workspace_settings
  SET require_member_approval = COALESCE(p_require_member_approval, require_member_approval),
      approved_email_allowlist = COALESCE(p_approved_email_allowlist, approved_email_allowlist),
      updated_at = now()
  WHERE workspace_id = p_workspace_id
  RETURNING * INTO v_settings;

  INSERT INTO public.activity_logs (workspace_id, actor_id, action, entity_type, entity_id, details)
  VALUES (p_workspace_id, v_actor, 'admin.policy.updated', 'workspace', p_workspace_id, jsonb_build_object('requireMemberApproval', v_settings.require_member_approval, 'approvedEmailAllowlist', v_settings.approved_email_allowlist));

  RETURN jsonb_build_object(
    'workspaceId', v_settings.workspace_id,
    'requireMemberApproval', v_settings.require_member_approval,
    'approvedEmailAllowlist', COALESCE(to_jsonb(v_settings.approved_email_allowlist), '[]'::jsonb)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_policy(UUID, BOOLEAN, TEXT[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_update_policy(UUID, BOOLEAN, TEXT[]) TO authenticated, service_role;
