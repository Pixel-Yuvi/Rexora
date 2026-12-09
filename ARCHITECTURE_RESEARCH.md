# REXORA — Backend & System Architecture Research

**Audit Date:** 2026-11-29  
**Baseline:** Direct code comparison of `Rexora/server/src` + `supabase/migrations` against **Postiz** (`postiz-app`), **Mixpost** (`mixpost`), **TryPost** (`trypost`), and **Socioboard 5.0**.

---

## 1. Cross-Project Architectural Comparison

| Architectural Dimension | Postiz (`AGPL-3.0`) | Mixpost Lite (`MIT`) | TryPost (`AGPL-3.0`) | Rexora Target Design (Independent TS / Express / Supabase) |
| :--- | :--- | :--- | :--- | :--- |
| **Persistence** | Prisma ORM + PostgreSQL (every CRUD & workflow step durable) | Laravel Eloquent + MySQL/Postgres | Laravel Eloquent + PostgreSQL + Redis locks | **Fix P0-4:** Replace `InMemoryDatabase` (`repository.ts`) with a clean Repository abstraction backed by Supabase PostgreSQL (`@supabase/supabase-js` service-role queries in Express + client RLS), retaining an explicit `IN_MEMORY` mode strictly for unit-test isolation / demo fallback. |
| **Job Queue & Locking** | Temporal workflows separating read-only polling (`proxyCheckTaskQueue`) from irreversible mutation (`proxyMutationTaskQueue` `maxAttempts: 1`) | Laravel Horizon / Redis Queue (`RunScheduledPosts`) | `ReflowChannelQueue`: sorted per-channel distributed locks outside DB transactions + queue slot timezone reflow | **Fix P1-5:** Implement durable `publishing_jobs` claims via Postgres `FOR UPDATE SKIP LOCKED` SQL RPC + `workerId` lease + SHA-256 idempotency keys + never re-execute completed target mutations on timeout. Fix Netlify `scheduler.ts` `dotenv` bundling crash (`502`). |
| **OAuth & Token Refresh** | `RefreshIntegrationService` handles parallel refresh races (polls DB 3x before flagging expired) | `ManagesRateLimit` & `MetaProvider` dynamic version/scope config | Workspace-scoped social accounts + per-channel posting schedule timezone | **Fix P0-3 & P1-7:** Bind `/social/accounts/:id/refresh` strictly to `workspaceId`; separate `HMAC_SECRET` from `TOKEN_ENCRYPTION_KEY`; enforce 32-byte key validation without `0`-padding (`SEC-09`); implement race-safe token refresh + real Google/Meta OAuth exchanges when credentials are configured (graceful sandbox/unconfigured indicator when absent). |
| **Auth & RBAC Isolation** | Auth middleware + `@casl/ability` `PoliciesGuard` | Session/auth middleware + controller checks | Workspace-bound tokens + `AuthorizesMcpTool` fail-closed `Gate::forUser` | **Fix P0-2 & P0-3:** Replace hardcoded `'password123'` & `'demo-token-active-session'` with real Supabase Auth JWT verification (`auth.getUser()` / JWKS / HS256 secret) + real Login/Sign-Up UI + optional explicit Demo Sandbox switch. Fix `rbacGuard.ts` (`:postId`, `invitations/:id`, private chat `chat_channel_members`, email check on `acceptInvitation`, real emails in `listMembers`). |
| **Provider Abstraction** | `ISocialMediaIntegration` with two-phase `postPending` -> `checkPostStatus` -> `finalizePost` | `SocialProvider` contract (`publishPost`, `postConfigs`) | `ListContentTypesTool` returning strict per-platform media/text validation rules | Extend Rexora `ISocialConnector` (`providerInterface.ts`) with platform capability matrix validation, normalized `AnalyticsData`, and explicit `checkPublishStatus` / container polling for Instagram Reels & YouTube processing. |
| **AI & MCP Readiness** | `@mastra/mcp` + `@modelcontextprotocol/sdk` (`pos_` OAuth / API keys) | None in Lite | `TryPostServer` (~70 tools) + `pending_approval` safety gate for non-publishers | Design internal `RexoraService` interfaces cleanly decoupled from Express HTTP handlers so Phase 7 can expose `RexoraMcpServer` (`draft_post`, `list_posts`, `schedule_post` -> enforces `PENDING_APPROVAL` unless member has direct publish permission). |
| **Analytics & Integrity** | Real provider fetch + period `offset` comparison + `aggregation` semantics | Account insights + imported post metric snapshots | `BuildChannelMetricSeries` + daily snapshot writes | Remove `Math.random()` / hardcoded literals (`analyticsService.ts`, `ReportsPage.tsx`). Compute real aggregates from `analytics_snapshots` / `analytics_metrics` / `posts` when connected, and visibly tag demo metrics when running in offline Demo Mode. |

---

## 2. Specific Rexora Gaps Identified for Immediate Engineering

1. **Production Netlify Cron (`502` Crash):** `netlify/functions/scheduler.ts` imports `./schedulerWorker` which transitively imports `dotenv` (`server/package.json` only, missing at root + no `[functions]` bundler config in `netlify.toml`).
2. **Demo Auth Auto-Seeding (`SEC-01` / `SEC-02`):** Both client `AuthProvider.tsx` and backend `authService.ts` hardcode mock identities instead of supporting real Supabase Auth + controlled Demo Mode toggle.
3. **Volatile `InMemoryDatabase` (`SEC-03`):** `repository.ts` uses plain arrays; Supabase SQL schema (`20261110000001`–`003`) has 21 tables ready on disk, plus minor schema fixes needed (`chat_channel_members` table + `is_private` RLS, `comments_insert_member` role alignment, `workspace_settings` auto-create trigger).
4. **Cross-Tenant IDOR & Authz (`SEC-04`–`SEC-11`):** Concrete fixes mapped across `socialAuthController.ts`, `rbacGuard.ts`, `invitationService.ts`, `chatService.ts`, `workspaceService.ts`, `tokenManager.ts`, `oauthManager.ts`, and `netlify.toml`.
