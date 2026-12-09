-- ==============================================================================
-- REXORA POSTGRESQL SCHEMA MIGRATION 10: Phase D Chat Membership Hardening
-- Migration: 20261208000010_phase_d_chat_and_analytics_hardening.sql
-- ==============================================================================

ALTER TABLE public.chat_channels
  ADD COLUMN IF NOT EXISTS member_ids UUID[] NOT NULL DEFAULT '{}'::uuid[];

CREATE INDEX IF NOT EXISTS idx_chat_channels_member_ids_gin
  ON public.chat_channels USING GIN (member_ids);
