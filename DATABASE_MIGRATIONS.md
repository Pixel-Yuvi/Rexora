# Rexora Database Migrations Guide

## Migration Files
All migrations reside in `supabase/migrations/` in sequential, timestamped SQL format:

1. **`20261110000001_core_schema.sql`**
   - Extensions: `uuid-ossp`, `pgcrypto`
   - Trigger: `handle_updated_at()`
   - Tables: `profiles`, `workspaces`, `workspace_settings`, `workspace_members`, `workspace_invitations`, `social_accounts`, `encrypted_social_tokens`, `posts`, `post_targets`, `post_versions`.
2. **`20261110000002_operations_schema.sql`**
   - Tables: `publishing_jobs`, `analytics_snapshots`, `analytics_metrics`, `media_folders`, `media_assets`, `tasks`, `comments`, `chat_channels`, `chat_messages`, `notifications`, `activity_logs`.
   - Indexes: B-tree indexes on 100% of foreign keys, composite scheduler index (`posts(scheduled_at, status)`), GIN indexes on JSONB fields, keyset cursor pagination index.
3. **`20261110000003_row_level_security.sql`**
   - Enables RLS on all 21 tables.
   - Creates `SECURITY DEFINER` functions (`is_workspace_member`, `has_workspace_role`).
   - Granular `SELECT`, `INSERT`, `UPDATE`, `DELETE` policies for all 5 roles.
4. **`20261110000004_rollback_procedures.sql`**
   - Complete inverse transactional DDL for rolling back changes.
5. **`supabase/seed.sql`**
   - Deterministic test seed data.

## Running Migrations
To apply migrations against a remote or local Supabase project:
```bash
supabase db push
# Or via psql
psql -h <host> -U postgres -d postgres -f supabase/migrations/20261110000001_core_schema.sql
psql -h <host> -U postgres -d postgres -f supabase/migrations/20261110000002_operations_schema.sql
psql -h <host> -U postgres -d postgres -f supabase/migrations/20261110000003_row_level_security.sql
```
