# REXORA — Phase B API & PostgreSQL Persistence Report

**Date:** 2026-12-06  
**Scope:** Domain repository separation (`IProfileRepository`, `IWorkspaceRepository`, `IInvitationRepository`, `IPostRepository`), fail-closed production enforcement, backend controllers/routes, token expiry persistence, and rate-limiter adapter design.

---

## 1. Repository Architecture (`server/src/database/persistentRepositories.ts`)

| Repository Interface | PostgreSQL Implementation | Tables Accessed | Test DI Override |
| :--- | :--- | :--- | :--- |
| **`IProfileRepository`** | `SupabaseProfileRepository` | `public.profiles` | `setRepositoryOverrides({ profileRepo })` |
| **`IWorkspaceRepository`** | `SupabaseWorkspaceRepository` | `public.workspaces`, `workspace_members`, `workspace_settings`, `profiles`, `activity_logs` | `setRepositoryOverrides({ workspaceRepo })` |
| **`IInvitationRepository`** | `SupabaseInvitationRepository` | `public.workspace_invitations`, `workspace_members`, `activity_logs`, RPC `accept_workspace_invitation` | `InMemoryInvitationTestRepository` (`NODE_ENV=test` only) |
| **`IPostRepository`** | `SupabasePostRepository` | `public.posts` | `InMemoryPostTestRepository` (`NODE_ENV=test` only) |
| **Ownership Lookup Helper** | `resolveOwnedEntityWorkspaceId` | `posts`, `social_accounts`, `workspace_invitations`, `chat_channels` | `db.*` only when `NODE_ENV=test` and `!isSupabaseConfigured()` |

- **Fail-Closed Guarantee:** Added `isPersistentStoreRequired()` (`isSupabaseConfigured() || NODE_ENV === 'production' || NETLIFY === 'true'`) across [`env.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/config/env.ts), [`healthController.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/controllers/healthController.ts) (`/api/ready` returns `503 degraded` when unconfigured in prod), [`persistentRepositories.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/database/persistentRepositories.ts), [`authService.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/services/authService.ts), [`workspaceService.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/services/workspaceService.ts), and [`tokenManager.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/integrations/core/tokenManager.ts). Silent fallback to RAM arrays never executes in production or live Supabase mode.

---

## 2. Phase B8 Re-Visited Residual Items Resolved

1. **Social Account Token Expiry Sync (`tokenManager.ts` & `socialAccountService.ts`):**
   - Extended `tokenManager.saveEncryptedTokens` with optional `tokenExpiresAt?: Date | string` and persisted `social_accounts.token_expires_at` + `status = 'active'` inside Postgres on OAuth save & token refresh (without introducing fake provider credentials).
2. **Distributed Rate Limiting Adapter (`server/src/middlewares/rateLimiter.ts`):**
   - Added `RateLimitStoreFactory` + `setRateLimitStoreFactory()` seam for cleanly injecting a Redis/Upstash `express-rate-limit` store in Phase C without provisioning external services now; single-isolate `MemoryStore` limitations remain explicitly documented.
3. **Hardcoded Team Emails Removed (`listMembers`):**
   - `SupabaseWorkspaceRepository.listMembers` performs an explicit foreign-key join against `public.profiles` (`email`, `full_name`, `avatar_url`), eliminating placeholder member emails in Postgres mode.
4. **Domain Services Deferred to Phase C/D:**
   - `mediaService`, `commentService`, `chatService`, `notificationService`, `socialAccountService` (`listAccounts`/`disconnect`), and `analyticsService`/`analyticsAggregator` continue using in-memory structures for local unit tests and non-vertical-slice routes until Phase C/D migration.
