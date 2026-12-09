-- ==============================================================================
-- REXORA POSTGRESQL SCHEMA MIGRATION 09: Phase C Media Persistence & Settings
-- Migration: 20261208000009_phase_c_media_and_settings.sql
-- Description:
--   1. Adds workspace_settings.brand_voice column for persistent Studio voice config.
--   2. Adds media_assets covering index for workspace-scoped gallery listing.
--   3. Idempotently ensures private Storage bucket 'rexora-media' and tenant-scoped
--      storage.objects RLS enforcing workspaces/<workspace_id>/... isolation.
-- ==============================================================================

-- 1. Persist workspace brand voice in PostgreSQL
ALTER TABLE public.workspace_settings
  ADD COLUMN IF NOT EXISTS brand_voice TEXT NOT NULL DEFAULT 'Authoritative studio voice';

-- 2. Optimize media library listing by workspace + recency
CREATE INDEX IF NOT EXISTS idx_media_assets_workspace_created
  ON public.media_assets (workspace_id, created_at DESC);

-- 3. Idempotent private Supabase Storage bucket + tenant-scoped object RLS
DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES (
      'rexora-media',
      'rexora-media',
      FALSE,
      524288000,
      ARRAY['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'application/pdf']
    )
    ON CONFLICT (id) DO NOTHING;
  END IF;

  IF to_regclass('storage.objects') IS NOT NULL THEN
    DROP POLICY IF EXISTS rexora_media_select_member ON storage.objects;
    CREATE POLICY rexora_media_select_member ON storage.objects
      FOR SELECT TO authenticated
      USING (
        bucket_id = 'rexora-media'
        AND (storage.foldername(name))[1] = 'workspaces'
        AND EXISTS (
          SELECT 1
          FROM public.workspace_members wm
          WHERE wm.user_id = (SELECT auth.uid())
            AND wm.status = 'approved'
            AND wm.workspace_id::text = (storage.foldername(name))[2]
        )
      );

    DROP POLICY IF EXISTS rexora_media_insert_editor ON storage.objects;
    CREATE POLICY rexora_media_insert_editor ON storage.objects
      FOR INSERT TO authenticated
      WITH CHECK (
        bucket_id = 'rexora-media'
        AND (storage.foldername(name))[1] = 'workspaces'
        AND EXISTS (
          SELECT 1
          FROM public.workspace_members wm
          WHERE wm.user_id = (SELECT auth.uid())
            AND wm.status = 'approved'
            AND wm.role IN ('owner', 'admin', 'editor')
            AND wm.workspace_id::text = (storage.foldername(name))[2]
        )
      );

    DROP POLICY IF EXISTS rexora_media_delete_admin_or_owner ON storage.objects;
    CREATE POLICY rexora_media_delete_admin_or_owner ON storage.objects
      FOR DELETE TO authenticated
      USING (
        bucket_id = 'rexora-media'
        AND (storage.foldername(name))[1] = 'workspaces'
        AND (
          owner = (SELECT auth.uid())
          OR EXISTS (
            SELECT 1
            FROM public.workspace_members wm
            WHERE wm.user_id = (SELECT auth.uid())
              AND wm.status = 'approved'
              AND wm.role IN ('owner', 'admin')
              AND wm.workspace_id::text = (storage.foldername(name))[2]
          )
        )
      );
  END IF;
END
$$;
