# REXORA — Phase B RLS & Multi-Tenant Security Report

**Date:** 2026-12-06  
**Scope:** Multi-tenant isolation, RBAC permission matrix, privilege-escalation hardening, invitation security, and SQL RLS policy audit across migrations `001`–`008`.  
**Cloud DB Constraint:** Read-only remote inspection performed via `supabase_mcp`; `20261206000008_phase_b_rls_and_persistence_hardening.sql` staged locally (NOT applied remotely without authorization).

---

## 1. Multi-Tenant RBAC Permission Matrix

| Operation | Owner | Admin | Editor | Analyst | Viewer | Enforcement Layers |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Manage workspace settings & metadata** | **YES** | **YES** *(except delete/owner transfer)* | NO | NO | NO | `requireRole(['owner','admin'])` + RLS `workspaces_update_admin` / `settings_update_admin` |
| **Invite members (`editor`/`analyst`/`viewer`)** | **YES** | **YES** *(cannot invite `admin`)* | NO | NO | NO | `invitationService.createInvitation` + `008` `invitations_insert_admin` |
| **Invite / promote `admin` or assign `owner`** | **YES** | **NO** | NO | NO | NO | `workspaceService.updateMemberRole` + `008` `members_insert_admin`/`members_update_admin` |
| **Create / edit draft posts** | **YES** | **YES** | **YES** | NO | NO | `requireRole(['owner','admin','editor'])` + `posts_insert_creator`/`posts_update_editor` |
| **Approve / reject posts & manage approvals** | **YES** | **YES** | **NO** *(blocked from self-approving)* | NO | NO | `requireRole(['owner','admin'])` + `postService` + `008` `posts_update_editor` |
| **View posts & analytics** | **YES** | **YES** | **YES** | **YES** | **YES** *(role gate in API; `view_analytics` capability toggleable)* | `requireRole` + `is_workspace_member` |
| **Manage social accounts** | **YES** | **YES** | NO | NO | NO | `requireRole(['owner','admin'])` + `social_accounts_manage_admin` |

---

## 2. Defense-in-Depth Resolution & BOLA/IDOR Controls

1. **`rbacGuard.ts` PostgreSQL Ownership Resolution:**
   - Updated [`rbacGuard.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/middlewares/rbacGuard.ts) to call `resolveOwnedEntityWorkspaceId(entity, id, req.accessToken)` querying real Postgres tables (`posts`, `social_accounts`, `workspace_invitations`, `chat_channels`) rather than `db.*` RAM arrays.
   - Any header mismatch between `X-Workspace-ID` and the entity's actual Postgres `workspace_id` fails immediately with `403 Forbidden`.
   - `WorkspaceService` and `PostService` execute scoped queries via `getSupabaseForUser(accessToken)` so Postgres RLS enforces tenant membership independently of Express middleware.

2. **Invitation Security Hardening (`invitationService.ts` + Migration `008`):**
   - Cryptographic 32-byte token hashed via SHA-256 (`token_hash` stored; raw token returned once at creation and redacted from `/invitations/verify` responses).
   - Fixed email-binding edge case: empty/missing `userEmail` now throws `403 Forbidden` cleanly instead of bypassing comparison.
   - Atomic single-use claim (`accept_workspace_invitation` RPC / conditional `UPDATE ... WHERE accepted_at IS NULL AND revoked_at IS NULL AND expires_at > now()`) eliminates concurrent replay races.
   - `revokeInvitation` resolves workspace strictly via `getWorkspaceId(req)` verified by `rbacGuard`, never raw headers/queries.

---

## 3. SQL RLS & `SECURITY DEFINER` Audit Findings

- **Remote DB Audit (`pg_proc` & `pg_policies` on `kndyzyvzsflqywygqgep`):**
  - Verified all `15` functions in `public` set `search_path = ""` remotely, while local `20261129000005` lacked `SET search_path = ''` on two functions — reconciled cleanly in `20261206000008_phase_b_rls_and_persistence_hardening.sql`.
  - Detected remote RLS drift: `chat_channels_select_member`, `chat_messages_select_member`, `chat_messages_insert_member`, and `comments_insert_member` reflected permissive `003` predicates remotely; also identified admin->owner escalation risk on `workspace_members` / `workspace_invitations`, unguarded `profiles_select_shared` (`status = 'approved'`), and editor self-approval risk on `posts`.
  - All gaps remediated cleanly inside additive [`supabase/migrations/20261206000008_phase_b_rls_and_persistence_hardening.sql`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/supabase/migrations/20261206000008_phase_b_rls_and_persistence_hardening.sql).
- **Testing Boundary Disclosure:** Because Docker is not installed on this Windows host and cloud schema mutation is prohibited in Phase B, SQL RLS policies were verified via **static migration assertion tests + backend Express/repository isolation suites**, **NOT live Postgres multi-session SQL execution** (`BLOCKED` pending Docker or authorized staging DB).
