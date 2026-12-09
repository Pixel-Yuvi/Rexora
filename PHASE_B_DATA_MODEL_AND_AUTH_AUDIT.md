# REXORA — Phase B Data Model & Authentication Architecture Audit

**Audit Date:** 2026-12-06  
**Repository:** `C:\Users\Yuvraj\Desktop\Project\Rexora` (`main`, HEAD `b12c4f8`)  
**Remote Supabase Project:** `kndyzyvzsflqywygqgep` (`rexora`, region `ap-south-1`, PostgreSQL `17.12.0.002`, `ACTIVE_HEALTHY`) — *Read-only inspection via `supabase_mcp` only; no remote mutations executed.*

---

## 1. Environment & Tooling Inspection Summary

| Component | Status on Host / Repo | Verified Evidence |
| :--- | :--- | :--- |
| **Supabase CLI** | Not globally installed; runnable via `npx supabase@3.5.0` | `supabase --version` (`rc=1`); `npx supabase --version` -> `3.5.0` (`rc=0`) |
| **Docker / Local Supabase DB** | **Unavailable** (`docker` not installed) | `docker --version` & `docker ps` fail (`'docker' is not recognized`) -> local Docker Postgres stack cannot start on host |
| **Local Environment Files** | `.env`, `.env.local`, `.env.production`, `server/.env` **missing**; [`server/.env.example`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/.env.example) present | All 18 required keys listed in `server/.env.example`; zero secret values printed or committed |
| **Remote Migrations (`supabase_mcp`)** | `6` applied remotely (`20261201111148` .. `20261201112836`) | Applied: `001_core_schema`, `002_operations_schema`, `003_row_level_security`, `005_security_and_access_control`, `006_access_control_and_admin_rpcs`, `007_harden_rpc_anon_revokes` |
| **Local Migrations (`supabase/migrations/`)** | `6` files on disk (`20261110000001..004`, `20261129000005`, `20261201000006`) | Note drift: `007_harden_rpc_anon_revokes` exists remotely only; local `005` lacked `SET search_path = ''` on two `SECURITY DEFINER` functions, whereas remote `pg_proc` shows `search_path=""` on all 15 `public` functions |
| **Dependency Vulnerabilities Recheck** | **0 Critical** (`npm audit --json`) | Root: `2` (`0 critical, 1 high [postcss/next], 1 moderate`); Server: `20` (`0 critical, 1 high [zod@3], 19 moderate [jest/glob]`) |

---

## 2. Entity Mapping & Persistence Baseline (Pre-Phase B Implementation)

| Entity | Database Table (`public.*`) | Frontend Source (`src/`) | Backend Service (`server/src/`) | Pre-Phase B Persistence | RLS Status (`pg_policies` Remote) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **User Profiles** | `profiles` (`1` row) | `AuthProvider.tsx` (`localStorage.rexora_user`) + `localStorage` Discord profile | `authService.ts` (`this.users` RAM array; never updates `profiles` on profile edit) | **Volatile / Partial** | `profiles_select_shared` joins `workspace_members` without `status = 'approved'` check |
| **Workspaces** | `workspaces` (`1` row) | `WorkspaceProvider.tsx` (`useDemoStore` + 1 primary membership) | `workspaceService.ts` (`list/get` conditional Supabase; `createWorkspace` & `update` RAM-only!) | **Partial / Split** | `workspaces_select_member`, `workspaces_insert_authenticated`, `workspaces_update_admin`, `workspaces_delete_owner` |
| **Workspace Memberships** | `workspace_members` (`1` row) | `TeamPage.tsx` (`useDemoStore`) + `AdminControlPage.tsx` | `workspaceService.ts` (`getMemberRole` conditional Supabase; `listMembers` / `updateMemberRole` RAM-only) | **Partial / Split** | **Risk:** `members_insert_admin` & `members_update_admin` let `admin` set `role = 'owner'` directly via SQL/PostgREST |
| **Workspace Settings & Access Requests** | `workspace_settings` (`1` row), `workspace_access_requests` (`0` rows) | `SettingsPage.tsx` (`localStorage`), `AdminControlPage.tsx` | `workspaceService.ts` (RPCs `admin_get_overview`, `admin_approve_member`, `admin_reject_member`, `admin_update_policy` use Supabase when token exists) | **Partial** | Remote `workspace_access_requests` policies active |
| **Invitations** | `workspace_invitations` (`0` rows) | `TeamPage.tsx` (demo URL generator in browser) | `invitationService.ts` (**100% RAM `db.invitations`**) | **In-Memory Only** | Admins only; invitees lack `SELECT` policy for own email, and service checks `if (userEmail && ...)` |
| **Posts & Drafts** | `posts` (`0` rows), `post_versions` (`0` rows) | `ContentStudioPage.tsx`, `PostsPage.tsx`, `CalendarPage.tsx` (`useDemoStore`) | `postService.ts` (**100% RAM `db.posts`**) | **In-Memory Only** | **Risk:** `posts_update_editor` allows `editor` to change `status` directly to `'APPROVED'` or `'SCHEDULED'` |
| **Scheduled Posts & Publishing** | `posts`, `post_targets`, `publishing_jobs` (`0` rows) | `CalendarPage.tsx` (`useDemoStore`) | `publishingEngine.ts` + `jobReaper.ts` (Phase A2 repaired Supabase RPC + CAS) | **Scheduler Wired; Post Creation Unwired** | `post_targets`, `publishing_jobs` RLS enabled |
| **Social Account Metadata** | `social_accounts` (`0`), `encrypted_social_tokens` (`0`) | `AccountsPage.tsx` (`useDemoStore`) | `socialAccountService.ts` (RAM `db.socialAccounts`) + `tokenManager.ts` (conditional Supabase `encrypted_social_tokens`) | **Split (`tokens` Supabase, `accounts` RAM)** | `tokens_deny_direct_client` (`USING (FALSE)`); `social_accounts` RLS enabled (`tokenManager.saveEncryptedTokens` omits `token_expires_at` SQL update) |
| **Media Metadata** | `media_assets` (`0`), `media_folders` (`0`) | `MediaLibraryPage.tsx` (`useDemoStore`) | `mediaService.ts` (RAM) + `SupabaseStorageService` (conditional Storage signed URLs) | **In-Memory Metadata** | RLS enabled on `media_assets` & `media_folders` |
| **Activity Logs & Collaboration** | `activity_logs`, `comments`, `chat_channels`, `chat_messages`, `notifications` (`0` rows) | `ActivityLogPage.tsx`, `ChatPage.tsx`, `NotificationsPage.tsx` (`useDemoStore`) | `commentService.ts`, `chatService.ts`, `notificationService.ts` (RAM); `workspaceService.listActivityLogs` (RAM) | **In-Memory Only** | **Remote Drift Detected:** `chat_channels_select_member`, `chat_messages_select_member`, `chat_messages_insert_member`, `comments_insert_member` still reflect `003` permissive predicates in remote `pg_policies` |

---

## 3. Critical Architectural & Security Gaps Identified for Phase B

1. **Dual-Runtime Authentication Split & Password Hash Fallback (`authService.ts`, `auth.ts`, `AppShellLayout.tsx`):**
   - Frontend stores tokens solely in `localStorage` (`rexora_access_token`) with no SSR/cookie session transport, no refresh-token rotation endpoint, and no password-reset flow.
   - `authService.ts` still seeds 4 in-memory users sharing `bcrypt.hashSync('password123', 10)` and `getUserById()` never queries `public.profiles`.
   - `rbacGuard.ts` resolves `:id` / `:postId` / `:accountId` / `:invitationId` / `:channelId` ownership exclusively against RAM `db.*` arrays! When real posts/invitations live in Supabase Postgres, `rbacGuard.ts` throws `404` on real UUIDs unless upgraded to query Postgres!
2. **UI-to-API Adapter Schema Mismatch (`http-api-adapter.ts` vs `postController.ts`):**
   - Frontend `Post` uses `masterCaption`, `status: 'draft'`, `targetChannels`, and `mediaUrls`, whereas Express `postRoutes.ts` expects `title`, `content`, `status: 'DRAFT'`, `targetPlatforms`, `mediaIds`. `HttpPostService.createPost` sends frontend fields verbatim (`400 Validation Failed`).
3. **Database RLS Escalation & Drift Risks:**
   - `members_insert_admin` / `members_update_admin` permit `admin` to escalate a member (or self) to `'owner'` via direct Supabase client calls.
   - `posts_update_editor` / `posts_insert_creator` do not prevent an `'editor'` from setting `status = 'APPROVED'` or `'PUBLISHED'` when `approval_workflow_enabled = TRUE`.
   - Remote `chat_channels` / `chat_messages` / `comments` policies drifted from local migration `005` (`is_private` & role check).
   - `workspace_invitations` lacks a policy allowing an authenticated user whose verified JWT email matches the invite email to read their pending invite, and `invitationService.ts:76` skips email verification if `userEmail` is empty/undefined.
4. **Supabase Security Advisor Findings (Remote Project):**
   - `authenticated_security_definer_function_executable`: `9` functions in `public` are `SECURITY DEFINER` executable by `authenticated`. Audit confirms `admin_*`, `resolve_my_workspace_access`, `is_workspace_member`, `get_workspace_role`, `has_workspace_role` all set `search_path = ''` and check `(SELECT auth.uid())` / role guards internally; direct non-auth helpers (`claim_next_scheduled_posts`, triggers) are revoked from `PUBLIC`/`authenticated`.
   - `auth_leaked_password_protection`: Warning — HaveIBeenPwned leaked password protection is disabled on remote Supabase Auth project settings (documented for operator toggle).
