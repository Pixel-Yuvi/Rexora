-- ============================================================================
-- REXORA SECURITY HARDENING, PRIVATE CHAT MEMBERSHIP & ATOMIC SCHEDULER RPC
-- ============================================================================

-- 1. Add platform_overrides JSONB column to posts for Mixpost-style per-platform variations
ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS platform_overrides JSONB NOT NULL DEFAULT '{}'::jsonb;

-- 2. Private Chat Channel Members Table (SEC-06 enforcement at DB layer)
CREATE TABLE IF NOT EXISTS public.chat_channel_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID NOT NULL REFERENCES public.chat_channels(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_channel_member UNIQUE (channel_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_chat_channel_members_user
  ON public.chat_channel_members (user_id, channel_id);

ALTER TABLE public.chat_channel_members ENABLE ROW LEVEL SECURITY;

-- Replace permissive public-only chat policies with private-channel aware RLS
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

DROP POLICY IF EXISTS chat_channel_members_select ON public.chat_channel_members;
CREATE POLICY chat_channel_members_select ON public.chat_channel_members
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS chat_channel_members_manage ON public.chat_channel_members;
CREATE POLICY chat_channel_members_manage ON public.chat_channel_members
  FOR ALL TO authenticated
  USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']))
  WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

-- 3. Align comment insert policy with editor/admin/owner workflow (SEC-10)
DROP POLICY IF EXISTS comments_insert_member ON public.comments;
CREATE POLICY comments_insert_member ON public.comments
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'editor'])
    AND author_id = (SELECT auth.uid())
  );

-- 4. Auto-provision workspace_settings row upon workspace creation
CREATE OR REPLACE FUNCTION public.handle_workspace_settings_defaults()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.workspace_settings (workspace_id)
  VALUES (NEW.id)
  ON CONFLICT (workspace_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_workspace_settings_defaults ON public.workspaces;
CREATE TRIGGER trg_workspace_settings_defaults
  AFTER INSERT ON public.workspaces
  FOR EACH ROW EXECUTE FUNCTION public.handle_workspace_settings_defaults();

-- 5. Atomic Multi-Worker Post Claim RPC using SELECT ... FOR UPDATE SKIP LOCKED
CREATE OR REPLACE FUNCTION public.claim_next_scheduled_posts(
  p_worker_id TEXT,
  p_batch_size INT DEFAULT 5,
  p_lease_seconds INT DEFAULT 120
)
RETURNS SETOF public.posts
LANGUAGE plpgsql
SECURITY DEFINER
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

REVOKE ALL ON FUNCTION public.claim_next_scheduled_posts(TEXT, INT, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_next_scheduled_posts(TEXT, INT, INT) TO service_role;
