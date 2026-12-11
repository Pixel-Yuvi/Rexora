-- ==============================================================================
-- REXORA POSTGRESQL SCHEMA MIGRATION 11: Phase E Creative Studio & Audio Assets
-- Migration: 20261209000011_phase_e_creative_studio_and_audio_media.sql
-- Description:
--   1. Expands public.media_assets.media_type CHECK to permit 'audio'.
--   2. Expands private 'rexora-media' storage bucket allowed_mime_types for
--      video/webm and browser/studio audio formats (audio/wav, audio/webm, etc.).
--   3. Creates public.creative_projects table with tenant-scoped RLS.
-- ==============================================================================

-- 1. Allow 'audio' asset records in media_assets
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE table_schema = 'public'
      AND table_name = 'media_assets'
      AND constraint_name = 'media_assets_media_type_check'
  ) THEN
    ALTER TABLE public.media_assets DROP CONSTRAINT media_assets_media_type_check;
  END IF;

  ALTER TABLE public.media_assets
    ADD CONSTRAINT media_assets_media_type_check
    CHECK (media_type IN ('image', 'video', 'audio', 'document'));
END
$$;

-- 2. Expand private Storage bucket allowed MIME types for Creative Studio outputs
DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    UPDATE storage.buckets
    SET allowed_mime_types = ARRAY[
      'image/jpeg',
      'image/png',
      'image/webp',
      'video/mp4',
      'video/quicktime',
      'video/webm',
      'audio/wav',
      'audio/x-wav',
      'audio/webm',
      'audio/mpeg',
      'audio/mp4',
      'audio/ogg',
      'application/pdf'
    ]
    WHERE id = 'rexora-media';
  END IF;
END
$$;

-- 3. Creative Studio Projects Persistence (Clips, Voice Takes, Motion Presets)
CREATE TABLE IF NOT EXISTS public.creative_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('clipper', 'voice', 'motion')),
  project_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_export_media_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_creative_projects_workspace_updated
  ON public.creative_projects (workspace_id, updated_at DESC);

DROP TRIGGER IF EXISTS trg_creative_projects_updated_at ON public.creative_projects;
CREATE TRIGGER trg_creative_projects_updated_at
  BEFORE UPDATE ON public.creative_projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.creative_projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS creative_projects_select_member ON public.creative_projects;
CREATE POLICY creative_projects_select_member ON public.creative_projects
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = creative_projects.workspace_id
        AND wm.user_id = (SELECT auth.uid())
        AND wm.status = 'approved'
    )
  );

DROP POLICY IF EXISTS creative_projects_insert_editor ON public.creative_projects;
CREATE POLICY creative_projects_insert_editor ON public.creative_projects
  FOR INSERT TO authenticated
  WITH CHECK (
    author_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = creative_projects.workspace_id
        AND wm.user_id = (SELECT auth.uid())
        AND wm.status = 'approved'
        AND wm.role IN ('owner', 'admin', 'editor')
    )
  );

DROP POLICY IF EXISTS creative_projects_update_editor ON public.creative_projects;
CREATE POLICY creative_projects_update_editor ON public.creative_projects
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = creative_projects.workspace_id
        AND wm.user_id = (SELECT auth.uid())
        AND wm.status = 'approved'
        AND wm.role IN ('owner', 'admin', 'editor')
    )
  );

DROP POLICY IF EXISTS creative_projects_delete_admin_or_author ON public.creative_projects;
CREATE POLICY creative_projects_delete_admin_or_author ON public.creative_projects
  FOR DELETE TO authenticated
  USING (
    author_id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = creative_projects.workspace_id
        AND wm.user_id = (SELECT auth.uid())
        AND wm.status = 'approved'
        AND wm.role IN ('owner', 'admin')
    )
  );
