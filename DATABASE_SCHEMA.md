# Database Schema

PostgreSQL, hosted on Supabase. **24 tables**, **10 migrations**, row-level security on every table.

Column-level detail: [`docs/architecture/DATABASE_SCHEMA.md`](docs/architecture/DATABASE_SCHEMA.md).
Migration files: [`supabase/migrations/`](supabase/migrations/).

## Table groups

| Group | Tables |
|---|---|
| Identity and tenancy | `profiles`, `workspaces`, `workspace_settings`, `workspace_members`, `workspace_invitations`, `workspace_access_requests` |
| Social | `social_accounts`, `encrypted_social_tokens` |
| Content | `posts`, `post_targets`, `post_versions`, `publishing_jobs` |
| Media | `media_folders`, `media_assets` |
| Collaboration | `comments`, `tasks`, `chat_channels`, `chat_channel_members`, `chat_messages` |
| Insight and audit | `analytics_snapshots`, `analytics_metrics`, `notifications`, `activity_logs` |
| Studio | `creative_projects` |

## Relationships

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

## Security rules baked into the schema

1. **RLS on every table.** `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` in each migration.
2. **Tenant predicate.** Policies check membership through `is_workspace_member(workspace_id)`.
3. **Role predicate.** Write policies use `has_workspace_role(workspace_id, ARRAY['owner','admin','editor'])`.
4. **Safe functions.** Both helpers are `SECURITY DEFINER` with `SET search_path = ''`.
5. **Token isolation.** `encrypted_social_tokens` revokes access from `anon` and `authenticated`.
6. **Plan caching.** Policies wrap the user id in `(SELECT auth.uid())`.
7. **Cascade discipline.** Deleting a workspace removes its child rows; `profiles` references `auth.users` with `ON DELETE CASCADE`.

## Migration order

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

## Applying migrations

Migrations `008` to `011` are **on disk only** and are not confirmed applied to the deployed project. Read [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md) before applying anything, and take a backup first.

## Known gaps

- Live policy state has not been compared against the migration files.
- No two-tenant isolation test has been run.
- There is no automated schema drift check in CI.
