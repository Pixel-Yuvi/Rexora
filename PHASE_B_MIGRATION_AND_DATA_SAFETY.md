# REXORA — Phase B Migration & Data Safety Strategy

**Document Date:** 2026-12-06  
**Scope:** Separation of demo fixtures from real PostgreSQL tenant records, schema safety rules, and pre-deployment authorization checklist.  
**Cloud DB Constraint Honored:** **Zero destructive schema changes and zero remote cloud database migrations were executed in Phase B.**

---

## 1. Strict Environment & Data Class Separation

| Data Classification | Source / Storage Location | Production Behavior |
| :--- | :--- | :--- |
| **Interactive Demo Fixtures** | `src/mocks/*` + `localStorage.rexora_demo_store_v1` + `sessionStorage.rexora_sandbox_active` | Strictly scoped to `authMode === 'demo_sandbox'`. **Never auto-imported** into authenticated Supabase accounts or Postgres tables. |
| **Unit / Test Fixtures** | [`server/src/database/repository.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/database/repository.ts) + `authService` `TEST_SANDBOX_HASH` | Enabled **only** when `NODE_ENV === 'test'` and `!isSupabaseConfigured()`, or explicit `setRepositoryOverrides(...)` test DI. Zero hardcoded `'password123'` credentials exist in runtime non-test mode. |
| **Authenticated User Identity** | Supabase Auth (`auth.users`) + HTTP-only cookies (`rexora_sb_access_token`, `rexora_sb_refresh_token`) | Synced on login/signup/OAuth via `trg_on_auth_user_created` & `profileRepo.upsertProfile` -> `public.profiles`. |
| **Real Workspace & Post Data** | PostgreSQL tables `public.workspaces`, `workspace_members`, `workspace_settings`, `workspace_invitations`, `posts`, `post_targets` | Accessed exclusively through verified session/JWT + Postgres RLS (`getSupabaseForUser`) and service-role admin helpers only for system/atomic RPCs. Production fails closed (`503`) if Supabase credentials are missing. |

---

## 2. Additive SQL Migration Summary (Local Staging Ready)

New migration created on disk (not yet applied remotely):
- [`supabase/migrations/20261206000008_phase_b_rls_and_persistence_hardening.sql`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/supabase/migrations/20261206000008_phase_b_rls_and_persistence_hardening.sql)
  - Adds optional `ui_preferences JSONB DEFAULT '{}'::jsonb` on `public.profiles`.
  - Adds partial index `idx_workspace_members_approved_lookup` for fast approved-membership RLS lookups.
  - Reconciles `SET search_path = ''` and `REVOKE ALL FROM PUBLIC, anon` across trigger/scheduler helpers (`handle_updated_at`, `handle_workspace_settings_defaults`, `claim_next_scheduled_posts`).
  - Adds privilege-escalation guards on `workspace_members` & `workspace_invitations` (admins cannot grant/edit `'owner'` or `'admin'`), editor approval-bypass guards on `posts`, private-chat/comment RLS alignment, and atomic `accept_workspace_invitation(p_token_hash TEXT)`.

---

## 3. Data Mapping, Validation, Duplicate & Rollback Rules

- **Slug & Invite Uniqueness:** `workspaces.slug`, `workspace_invitations.token_hash`, and `(workspace_id, user_id)` in `workspace_members` enforce SQL unique constraints (`23505 -> 409 Conflict`).
- **Atomic Invite Claiming:** `accept_workspace_invitation` (`UPDATE ... WHERE id = ... AND accepted_at IS NULL`) prevents concurrent double-acceptance races; invalid/expired/mismatched tokens roll back without mutating `workspace_members`.
- **Backup & Pre-Deploy Protocol (Requires Explicit User Authorization Before Remote Execution):**
  1. Take a Supabase point-in-time / `pg_dump` schema + data backup of project `kndyzyvzsflqywygqgep` before applying any migration.
  2. Apply migration `20261206000008_phase_b_rls_and_persistence_hardening.sql` via `supabase db push` (or MCP `apply_migration` after explicit operator approval) — never auto-importing any `localStorage` client fixtures.
  3. Rollback procedure: drop added policy definitions / `accept_workspace_invitation` / `idx_workspace_members_approved_lookup` and restore prior `003`/`005` policy SQL (`ALTER TABLE ...` remains backwards-compatible even with `ui_preferences` nullable/defaulted).
