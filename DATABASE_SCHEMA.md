# Database schema

PostgreSQL, hosted on Supabase. Twenty-four tables across ten migrations, with row-level security on every table.

Column-level detail is in [`docs/architecture/DATABASE_SCHEMA.md`](docs/architecture/DATABASE_SCHEMA.md). The SQL itself is in [`supabase/migrations/`](supabase/migrations/).

## The tables, by job

| Group | Tables |
|---|---|
| Identity and tenancy | `profiles`, `workspaces`, `workspace_settings`, `workspace_members`, `workspace_invitations`, `workspace_access_requests` |
| Social | `social_accounts`, `encrypted_social_tokens` |
| Content | `posts`, `post_targets`, `post_versions`, `publishing_jobs` |
| Media | `media_folders`, `media_assets` |
| Collaboration | `comments`, `tasks`, `chat_channels`, `chat_channel_members`, `chat_messages` |
| Insight and audit | `analytics_snapshots`, `analytics_metrics`, `notifications`, `activity_logs` |
| Studio | `creative_projects` |

## How they connect

```mermaid
erDiagram
  profiles ||--o{ workspace_members : "joins"
  workspaces ||--o{ workspace_members : "has"
  workspaces ||--o{ social_accounts : "connects"
  social_accounts ||--|| encrypted_social_tokens : "encrypts"
  workspaces ||--o{ posts : "owns"
  posts ||--o{ post_targets : "targets"
  posts ||--o{ post_versions : "history"
  post_targets ||--o{ publishing_jobs : "queues"
  workspaces ||--o{ media_folders : "holds"
  media_folders ||--o{ media_assets : "contains"
  workspaces ||--o{ creative_projects : "authoring"
```

## Seven rules I put into the schema

1. **RLS on every table.** Each migration runs `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`.
2. **Tenant check.** Policies ask `is_workspace_member(workspace_id)`.
3. **Role check.** Write policies ask `has_workspace_role(workspace_id, ARRAY['owner','admin','editor'])`.
4. **Safe helper functions.** Both helpers are `SECURITY DEFINER` with `SET search_path = ''`.
5. **Token isolation.** `encrypted_social_tokens` revokes access from `anon` and `authenticated`. Only the service role reads it.
6. **Plan caching.** Policies wrap the user id in `(SELECT auth.uid())`, so Postgres can reuse the plan.
7. **Cascade discipline.** Deleting a workspace removes its child rows. `profiles` points at `auth.users` with `ON DELETE CASCADE`.

## Migrations, in order

| File | Adds |
|---|---|
| `20261110000001_core_schema` | profiles, workspaces, members, invitations, social accounts, tokens, posts, targets, versions |
| `20261110000002_operations_schema` | publishing jobs, analytics, media, tasks, comments, chat, notifications, activity log |
| `20261110000003_row_level_security` | policies, helper functions, grants |
| `20261110000004_rollback_procedures` | documented rollback path |
| `20261129000005_security_hardening_and_rpc` | `chat_channel_members`, hardened functions |
| `20261201000006_access_control_and_profiles_sync` | `workspace_access_requests`, profile sync trigger |
| `20261206000008_phase_b_rls_and_persistence_hardening` | policy fixes for chat and comments |
| `20261208000009_phase_c_media_and_settings` | media and settings persistence |
| `20261208000010_phase_d_chat_and_analytics_hardening` | chat and analytics policy fixes |
| `20261209000011_phase_e_creative_studio_and_audio_media` | `creative_projects` |

## Before you apply a migration

Migrations `008` to `011` exist on disk and are **not confirmed applied** to the deployed project. Read [`ENVIRONMENT.md`](docs/integrations/ENVIRONMENT.md) first, and take a backup.

## What I have not proven

- I have not compared the live policies with the migration files.
- I have not run a two-tenant isolation test.
- CI has no schema drift check.

The two-factor records and the account-deletion requests are not in this schema yet. They live in memory, which means they reset on restart.
