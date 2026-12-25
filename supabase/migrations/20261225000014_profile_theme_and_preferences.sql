-- ============================================================================
-- REXORA POSTGRESQL SCHEMA MIGRATION 14: Expand preferred_theme constraint
-- Migration: 20261225000014_profile_theme_and_preferences.sql
--
-- Scope:
--   Non-destructive alignment between public.profiles.preferred_theme and
--   the frontend ThemeProvider / authRoutes Zod schema ('dark', 'luxury',
--   'amoled', 'light', 'system').
--
-- Rollback (if ever needed, after remapping 'luxury'/'amoled' rows to 'dark'):
--   ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_preferred_theme_check;
--   ALTER TABLE public.profiles ADD CONSTRAINT profiles_preferred_theme_check
--     CHECK (preferred_theme IN ('dark', 'light', 'system'));
-- ============================================================================

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'profiles'
      AND column_name = 'preferred_theme'
  ) THEN
    ALTER TABLE public.profiles
      DROP CONSTRAINT IF EXISTS profiles_preferred_theme_check;

    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_preferred_theme_check
      CHECK (preferred_theme IN ('dark', 'luxury', 'amoled', 'light', 'system'));
  END IF;
END;
$$;
