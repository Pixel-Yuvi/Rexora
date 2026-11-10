-- ==============================================================================
-- REXORA POSTGRESQL SCHEMA MIGRATION 03: Row Level Security (RLS)
-- Migration: 20261110000003_row_level_security.sql
-- Description: Enable RLS across 100% of tables (21/21), helper security functions,
--              and granular workspace multi-tenant role enforcement policies.
-- ==============================================================================

-- 1. ENABLE ROW LEVEL SECURITY ON ALL 21 PUBLIC TABLES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.encrypted_social_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publishing_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- 2. SECURITY DEFINER HELPER FUNCTIONS
-- Per Supabase guidelines:
-- - Run with SECURITY DEFINER
-- - Set search_path = '' to prevent search_path injection attacks
-- - Check (select auth.uid()) explicitly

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
      AND role = ANY(allowed_roles)
  );
$$;

-- Revoke direct arbitrary execution from public where appropriate
REVOKE ALL ON FUNCTION public.is_workspace_member(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_workspace_member(UUID) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_workspace_role(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_workspace_role(UUID) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.has_workspace_role(UUID, TEXT[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_workspace_role(UUID, TEXT[]) TO authenticated, service_role;

-- ==============================================================================
-- 3. RLS POLICIES PER TABLE
-- ==============================================================================

-- A. PROFILES (Strict Co-Member Privacy Isolation)
CREATE POLICY profiles_select_shared ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.workspace_members wm1
      JOIN public.workspace_members wm2 ON wm1.workspace_id = wm2.workspace_id
      WHERE wm1.user_id = (SELECT auth.uid())
        AND wm2.user_id = profiles.id
    )
  );

CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- B. WORKSPACES
CREATE POLICY workspaces_select_member ON public.workspaces
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(id));

CREATE POLICY workspaces_insert_authenticated ON public.workspaces
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = owner_id);

CREATE POLICY workspaces_update_admin ON public.workspaces
  FOR UPDATE TO authenticated
  USING (public.has_workspace_role(id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_workspace_role(id, ARRAY['owner', 'admin']));

CREATE POLICY workspaces_delete_owner ON public.workspaces
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = owner_id);

-- C. WORKSPACE SETTINGS
CREATE POLICY settings_select_member ON public.workspace_settings
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE POLICY settings_update_admin ON public.workspace_settings
  FOR UPDATE TO authenticated
  USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

-- D. WORKSPACE MEMBERS
CREATE POLICY members_select_coworker ON public.workspace_members
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE POLICY members_insert_admin ON public.workspace_members
  FOR INSERT TO authenticated
  WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

CREATE POLICY members_update_admin ON public.workspace_members
  FOR UPDATE TO authenticated
  USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

CREATE POLICY members_delete_admin ON public.workspace_members
  FOR DELETE TO authenticated
  USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']) OR (SELECT auth.uid()) = user_id);

-- E. WORKSPACE INVITATIONS
CREATE POLICY invitations_select_admin ON public.workspace_invitations
  FOR SELECT TO authenticated
  USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

CREATE POLICY invitations_insert_admin ON public.workspace_invitations
  FOR INSERT TO authenticated
  WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

CREATE POLICY invitations_update_admin ON public.workspace_invitations
  FOR UPDATE TO authenticated
  USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

-- F. SOCIAL ACCOUNTS
CREATE POLICY social_accounts_select_member ON public.social_accounts
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE POLICY social_accounts_manage_admin ON public.social_accounts
  FOR ALL TO authenticated
  USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

-- G. ENCRYPTED SOCIAL TOKENS (Service Role ONLY, completely shielded from client)
CREATE POLICY tokens_deny_direct_client ON public.encrypted_social_tokens
  FOR ALL TO authenticated
  USING (FALSE);

-- H. POSTS (Core Content Lifecycle)
CREATE POLICY posts_select_member ON public.posts
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE POLICY posts_insert_creator ON public.posts
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor'])
    AND (SELECT auth.uid()) = author_id
  );

CREATE POLICY posts_update_editor ON public.posts
  FOR UPDATE TO authenticated
  USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor']))
  WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor']));

CREATE POLICY posts_delete_admin ON public.posts
  FOR DELETE TO authenticated
  USING (
    public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
    OR (author_id = (SELECT auth.uid()) AND status = 'DRAFT')
  );

-- I. POST TARGETS & POST VERSIONS
CREATE POLICY post_targets_select_member ON public.post_targets
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.posts p WHERE p.id = post_id AND public.is_workspace_member(p.workspace_id)
  ));

CREATE POLICY post_targets_manage_editor ON public.post_targets
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.posts p WHERE p.id = post_id AND public.has_workspace_role(p.workspace_id, ARRAY['owner', 'admin', 'editor'])
  ));

CREATE POLICY post_versions_select_member ON public.post_versions
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.posts p WHERE p.id = post_id AND public.is_workspace_member(p.workspace_id)
  ));

-- J. PUBLISHING JOBS (Service role executes, admin/editor inspects)
CREATE POLICY publishing_jobs_select_member ON public.publishing_jobs
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

-- K. ANALYTICS (Snapshots & Metrics)
CREATE POLICY analytics_snapshots_select_member ON public.analytics_snapshots
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE POLICY analytics_metrics_select_member ON public.analytics_metrics
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

-- L. MEDIA FOLDERS & ASSETS
CREATE POLICY media_folders_select_member ON public.media_folders
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE POLICY media_folders_manage_editor ON public.media_folders
  FOR ALL TO authenticated
  USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor']))
  WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor']));

CREATE POLICY media_assets_select_member ON public.media_assets
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE POLICY media_assets_insert_editor ON public.media_assets
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor'])
    AND (SELECT auth.uid()) = uploader_id
  );

CREATE POLICY media_assets_delete_admin ON public.media_assets
  FOR DELETE TO authenticated
  USING (
    public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
    OR (uploader_id = (SELECT auth.uid()) AND public.is_workspace_member(workspace_id))
  );

-- M. TASKS
CREATE POLICY tasks_select_member ON public.tasks
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE POLICY tasks_manage_editor ON public.tasks
  FOR ALL TO authenticated
  USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor']))
  WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor']));

-- N. COMMENTS
CREATE POLICY comments_select_member ON public.comments
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE POLICY comments_insert_member ON public.comments
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_workspace_member(workspace_id)
    AND (SELECT auth.uid()) = author_id
  );

CREATE POLICY comments_delete_author_or_admin ON public.comments
  FOR DELETE TO authenticated
  USING (
    (SELECT auth.uid()) = author_id
    OR public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
  );

-- O. CHAT CHANNELS & MESSAGES
CREATE POLICY chat_channels_select_member ON public.chat_channels
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE POLICY chat_channels_create_editor ON public.chat_channels
  FOR INSERT TO authenticated
  WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor']));

CREATE POLICY chat_messages_select_member ON public.chat_messages
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

CREATE POLICY chat_messages_insert_member ON public.chat_messages
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_workspace_member(workspace_id)
    AND (SELECT auth.uid()) = author_id
  );

-- P. NOTIFICATIONS
CREATE POLICY notifications_select_recipient ON public.notifications
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY notifications_update_recipient ON public.notifications
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- Q. ACTIVITY LOGS (Immutable Append-Only Audit Trail)
CREATE POLICY activity_logs_select_admin ON public.activity_logs
  FOR SELECT TO authenticated
  USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor', 'analyst']));

CREATE POLICY activity_logs_insert_system ON public.activity_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.is_workspace_member(workspace_id));
