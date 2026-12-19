-- ============================================================================
-- REXORA POSTGRESQL SCHEMA MIGRATION 13: Revoke Direct Execute on Trigger Functions
-- Migration: 20261219000013_revoke_trigger_fn_execute.sql
--
-- Scope:
--   Trigger functions (protect_workspace_member_columns, sync_chat_channel_members)
--   are invoked internally by PostgreSQL triggers and must not be directly
--   callable via PostgREST /rest/v1/rpc/* by anon or authenticated roles.
-- ============================================================================

REVOKE ALL ON FUNCTION public.protect_workspace_member_columns() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.sync_chat_channel_members() FROM PUBLIC, anon, authenticated;
