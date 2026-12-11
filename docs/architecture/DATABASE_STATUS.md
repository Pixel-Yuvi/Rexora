# REXORA — Database & Supabase Schema Audit (`supabase/`)

**Audit Date:** 2026-11-11  
**Migrations Audited:** `20261110000001_core_schema.sql`, `20261110000002_operations_schema.sql`, `20261110000003_row_level_security.sql`, `20261110000004_rollback_procedures.sql`, `supabase/seed.sql`.

---

## 1. Critical Finding: SQL Exists on Disk, Runtime Persistence Is ~0%

Although 21 well-structured PostgreSQL tables and RLS policies exist in `supabase/migrations/`, **core Express API controllers, services, analytics, and the publishing scheduler do NOT read or write PostgreSQL**:
- `server/src/database/repository.ts` exports `export const db = new InMemoryDatabase();`, storing workspaces, members, invitations, social accounts, posts, comments, chat channels/messages, notifications, media metadata, publishing jobs, and analytics strictly in in-memory JavaScript arrays.
- Only **two** integration utilities contain conditional Supabase SDK calls (`if (!env.SUPABASE_URL.includes('mock-supabase'))`): `TokenManager` (`server/src/integrations/core/tokenManager.ts` L80–89) for `encrypted_social_tokens` and `SupabaseStorageService` (`server/src/integrations/supabase.ts`) for presigned upload URLs/public URLs. Even `MediaService.confirmUpload` (`server/src/services/mediaService.ts` L53) inserts the asset record only into `db.media` in memory.
- **Remote Supabase State Unverified:** No Supabase MCP server is active in `.agents/mcp_config.json`, local `.env` files are unverified, and shell execution is blocked in this session, so whether migrations `001`–`004` have actually been applied to a live Supabase instance cannot be verified here.

---

## 2. Complete 21-Table Inventory & Runtime Audit

### Migration 01 — Core Schema (`20261110000001_core_schema.sql`)
| # | Table (`public.*`) | RLS Enabled (`003`) | Summary of RLS Policies | Runtime Usage & Schema Gaps |
| :-: | :--- | :---: | :--- | :--- |
| 1 | `profiles` | Yes | `SELECT` shared workspace members/self; `UPDATE` own row | **Not queried at runtime** (`authService.ts` hardcodes 4 users in memory). |
| 2 | `workspaces` | Yes | `SELECT` member; `INSERT` `auth.uid() = owner_id`; `UPDATE` owner/admin; `DELETE` owner | **Not queried at runtime** (`db.workspaces`). |
| 3 | `workspace_settings` | Yes | `SELECT` member; `UPDATE` owner/admin | **Schema Gap:** No `INSERT` RLS policy and no `AFTER INSERT ON workspaces` trigger to auto-create default settings (unlike `workspace_members`); **no Express API route exists**. |
| 4 | `workspace_members` | Yes | `SELECT` co-members; `INSERT`/`UPDATE` owner/admin; `DELETE` owner/admin or self | **Not queried at runtime** (`db.members`). `handle_workspace_owner_membership` trigger auto-inserts owner. |
| 5 | `workspace_invitations` | Yes | `SELECT`/`INSERT`/`UPDATE` owner/admin | **Not queried at runtime** (`db.invitations`). |
| 6 | `social_accounts` | Yes | `SELECT` member; `FOR ALL` owner/admin | **Not queried at runtime** (`db.socialAccounts`). |
| 7 | `encrypted_social_tokens` | Yes | `FOR ALL USING (FALSE)` (client blocked; `service_role` only) | Partial conditional SDK upsert in `tokenManager.ts` when `!SUPABASE_URL.includes('mock-supabase')`; otherwise uses `db.encryptedTokens`. |
| 8 | `posts` | Yes | `SELECT` member; `INSERT` owner/admin/editor; `UPDATE` owner/admin/editor; `DELETE` owner/admin or author `'DRAFT'` | **Not queried at runtime** (`db.posts`). |
| 9 | `post_targets` | Yes | `SELECT` member via `posts`; `FOR ALL` owner/admin/editor via `posts` | **Not queried at runtime** (`db.postTargets`). |
| 10 | `post_versions` | Yes | `SELECT` member via `posts` | **Not queried at runtime**; no trigger or service writes version snapshots. |

### Migration 02 — Operations & Collaboration Schema (`20261110000002_operations_schema.sql`)
| # | Table (`public.*`) | RLS Enabled (`003`) | Summary of RLS Policies | Runtime Usage & Schema Gaps |
| :-: | :--- | :---: | :--- | :--- |
| 11 | `publishing_jobs` | Yes | `SELECT` member (writes via `service_role`) | **Not queried at runtime** (`db.publishingJobs`); partial queue index unused. |
| 12 | `analytics_snapshots` | Yes | `SELECT` member | **Not queried at runtime** (`analyticsService` returns static constants). |
| 13 | `analytics_metrics` | Yes | `SELECT` member | **Not queried at runtime** (`db.analyticsMetrics`). |
| 14 | `media_folders` | Yes | `SELECT` member; `FOR ALL` owner/admin/editor | **Not queried at runtime**; **no Express route exposes folders**. |
| 15 | `media_assets` | Yes | `SELECT` member; `INSERT` editor/uploader; `DELETE` owner/admin/uploader | **Not queried at runtime** (`mediaService.confirmUpload` writes `db.media` only); no `UPDATE` RLS policy. |
| 16 | `tasks` | Yes | `SELECT` member; `FOR ALL` owner/admin/editor | **Not queried at runtime**; **no Express API route or frontend UI exists**. |
| 17 | `comments` | Yes | `SELECT`/`INSERT` any member; `DELETE` author or owner/admin | **Not queried at runtime** (`db.comments`). **Policy Mismatch:** SQL `comments_insert_member` allows `viewer` role to insert via Supabase client, whereas Express `commentRoutes` restricts `POST` to `['owner','admin','editor']`. |
| 18 | `chat_channels` | Yes | `SELECT` `is_workspace_member(workspace_id)`; `INSERT` owner/admin/editor | **Not queried at runtime** (`db.chatChannels`). **Security Defect:** RLS ignores `is_private`; any workspace member can read private channels. No `chat_channel_members` junction table exists. |
| 19 | `chat_messages` | Yes | `SELECT` `is_workspace_member(workspace_id)`; `INSERT` member + `author_id` | **Not queried at runtime** (`db.chatMessages`). **Security Defect:** Same private-channel RLS bypass as `chat_channels`. |
| 20 | `notifications` | Yes | `SELECT`/`UPDATE` `(SELECT auth.uid()) = user_id` | **Not queried at runtime** (`db.notifications`). |
| 21 | `activity_logs` | Yes | `SELECT` owner/admin/editor/analyst; `INSERT` member | **Not queried at runtime** (`db.activityLogs`); **no Express route exposes `activity_logs`**. |

---

## 3. SQL Quality Assessment (Static Review of DDL & Indexes)

- **Strengths in Migrations `001`–`004`:**
  - `uuid-ossp` and `pgcrypto` extensions enabled.
  - Consistent `handle_updated_at()` triggers across mutable tables.
  - Complete manual B-tree indexes on FKs (lines 220–249 of `002`), cursor pagination index (`idx_posts_cursor`), partial worker indexes (`idx_posts_scheduled_worker WHERE status = 'SCHEDULED'`, `idx_publishing_jobs_queue WHERE status = 'QUEUED'`), and JSONB GIN indexes.
  - `SECURITY DEFINER SET search_path = ''` helper functions (`is_workspace_member`, `get_workspace_role`, `has_workspace_role`) with explicit `REVOKE ALL ... FROM PUBLIC` and wrapped `(SELECT auth.uid())` initPlan calls.
- **SQL & Schema Risks Still Open:**
  - Private chat channel isolation missing (`chat_channels` / `chat_messages` RLS policies + missing `chat_channel_members` table).
  - `workspace_settings` missing auto-initialization trigger & `INSERT` policy.
  - Schema DDL execution against a real PostgreSQL instance has not been verified in this audit session.
