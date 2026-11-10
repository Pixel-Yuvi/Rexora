-- ==============================================================================
-- REXORA POSTGRESQL SCHEMA MIGRATION 04: Rollback Procedures
-- Migration: 20261110000004_rollback_procedures.sql
-- Description: Explicit, step-by-step inverse DDL operations for clean, safe
--              rollback of migrations 01, 02, and 03.
-- ==============================================================================

/*
-- SAFE DOWNGRADE / ROLLBACK SCRIPT
-- WARNING: Executing this will drop all Rexora application tables and data.
-- Run within an explicit transaction:

BEGIN;

-- 1. Drop RLS policies & helper functions
DROP FUNCTION IF EXISTS public.has_workspace_role(UUID, TEXT[]) CASCADE;
DROP FUNCTION IF EXISTS public.get_workspace_role(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.is_workspace_member(UUID) CASCADE;

-- 2. Drop operational & collaboration tables (in reverse foreign key order)
DROP TABLE IF EXISTS public.activity_logs CASCADE;
DROP TABLE IF EXISTS public.notifications CASCADE;
DROP TABLE IF EXISTS public.chat_messages CASCADE;
DROP TABLE IF EXISTS public.chat_channels CASCADE;
DROP TABLE IF EXISTS public.comments CASCADE;
DROP TABLE IF EXISTS public.tasks CASCADE;
DROP TABLE IF EXISTS public.media_assets CASCADE;
DROP TABLE IF EXISTS public.media_folders CASCADE;
DROP TABLE IF EXISTS public.analytics_metrics CASCADE;
DROP TABLE IF EXISTS public.analytics_snapshots CASCADE;
DROP TABLE IF EXISTS public.publishing_jobs CASCADE;

-- 3. Drop core architecture tables
DROP TABLE IF EXISTS public.post_versions CASCADE;
DROP TABLE IF EXISTS public.post_targets CASCADE;
DROP TABLE IF EXISTS public.posts CASCADE;
DROP TABLE IF EXISTS public.encrypted_social_tokens CASCADE;
DROP TABLE IF EXISTS public.social_accounts CASCADE;
DROP TABLE IF EXISTS public.workspace_invitations CASCADE;
DROP TABLE IF EXISTS public.workspace_members CASCADE;
DROP TABLE IF EXISTS public.workspace_settings CASCADE;
DROP TABLE IF EXISTS public.workspaces CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- 4. Drop trigger function
DROP FUNCTION IF EXISTS public.handle_updated_at() CASCADE;

COMMIT;
*/
