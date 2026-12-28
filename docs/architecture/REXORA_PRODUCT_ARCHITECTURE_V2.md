# Rexora — Product Architecture V2 (Verified Backend Audit)

**Date:** 2026-12-27  
**Baseline Commit:** `594322b`  
**Scope:** Backend runtime (`server/src/`), Supabase migrations (`supabase/migrations/`), API contracts, AI provider abstraction, and bounded next slices.  
**Evidence Standard:** Terms follow `SOUL.md` (`VERIFIED FACT`, `INFERENCE`, `PROPOSAL`, `UNVERIFIED`, `BLOCKED`).

> [!IMPORTANT]
> Previous audit doc [BACKEND_STATUS.md](file:///c:/Users/Yuvraj/Desktop/Project/Rexora/docs/architecture/BACKEND_STATUS.md) (dated `2026-11-11`) is **stale** — it predates Phases B–F persistence, security hardening, TOTP 2FA, CSRF protection, live YouTube transport, and honest analytics provenance. Use this document for current backend state.

---

## 1. Runtime & Request Pipeline (`VERIFIED FACT`)

- **Stack:** Node.js ESM (`NodeNext`), Express `^4.21.2`, TypeScript `^5.7.3` (`strict: true`), Zod `^4.6.6`, `@supabase/supabase-js` `^2.49.1`, `jsonwebtoken` `^9.0.2`, `bcryptjs` `^2.4.3`, `helmet` `^8.0.0`, `express-rate-limit` `^7.5.0`, `serverless-http` `^4.0.0` (`server/package.json:17-27`).
- **Pipeline (`server/src/app/createApp.ts:18-84`):**
  1. Strict JSON-only Helmet CSP (`default-src 'none'`, `frame-ancestors 'none'`, HSTS 1 year, `X-Frame-Options: DENY`).
  2. Explicit CORS origin allowlist (`allowedOrigins` + dynamic Netlify/Vercel origins in `server/src/config/env.ts:112-130`).
  3. JSON / URL-encoded body parsing (`10mb` cap).
  4. Correlation ID & structured logging (`requestLogger`).
  5. Unauthenticated `/health` & `/ready` probes mounted at both `/` and `/api`.
  6. `/api/v1` behind `standardRateLimiter` + `v1Router` (`server/src/routes/v1Router.ts:17-29`).
  7. `404 NotFoundError` + centralized RFC 7807 `errorHandler` (`application/problem+json`).
- **Fail-Closed Secret Validation (`server/src/config/env.ts:57-97`):** Rejects the known sample JWT secret in every environment; requires explicit `SUPABASE_JWT_SECRET` (≥32 chars) and non-default `TOKEN_ENCRYPTION_KEY` in `production`; generates an ephemeral per-process JWT secret only outside production.
- **Database Schema:** 13 SQL migrations verified under `supabase/migrations/` (`20261110000001_core_schema.sql` through `20261225000014_profile_theme_and_preferences.sql`).
- **Plan & Entitlements Edition (Added in this slice):** `server/src/services/entitlementsService.ts` + `server/src/routes/entitlementsRoutes.ts` (read-only; awaiting mount in `v1Router.ts` by coordinator). Active default is `free_self_hosted` — see [REXORA_PLAN_ENTITLEMENTS.md](file:///c:/Users/Yuvraj/Desktop/Project/Rexora/docs/architecture/REXORA_PLAN_ENTITLEMENTS.md).

---

## 2. Module-by-Module Verified State

### 2.1 System Probes (`server/src/controllers/healthController.ts:6-80`)
- **Status:** Real (`VERIFIED FACT`).
- `GET /health` returns uptime, service name, timestamp, and version `1.3.0`.
- `GET /ready` executes a real `workspaces` head count query when Supabase is configured; returns HTTP `503 degraded` in production/Netlify when unconfigured or on DB failure, and `200 in-memory-sandbox` only in non-production unconfigured dev/test.

### 2.2 Authentication, Sessions & Account Security
- **Files:** `server/src/routes/authRoutes.ts:1-204`, `server/src/services/authService.ts`, `server/src/middlewares/authMiddleware.ts:1-363`.
- **Status:** Real (`VERIFIED FACT`).
- **Verified Capabilities:**
  - Email/password sign-in/sign-up via Supabase GoTrue when configured (in-memory demo users exist **only** when `NODE_ENV === 'test' && !isSupabaseConfigured()`, `authService.ts:76-127`).
  - Magic link OTP (requires Supabase), password reset, password update (bumps session epoch + revokes current tokens, `authService.ts:1322-1356`).
  - Direct PKCE Google/GitHub OAuth (with encrypted one-time handoff code + `jti` replay protection, `authService.ts:1079-1127`) and Supabase GoTrue OAuth probe fallback.
  - **TOTP 2FA:** setup, verify, disable, and short-lived `rexora-2fa` pending challenge tokens (`MAX_TWO_FACTOR_CHALLENGE_FAILURES = 5`, recovery codes, sealed Supabase session unwrap, `authService.ts:448-558`).
  - **Session Hardening:** HS256 JWT verification, dedicated refresh HMAC secret + rotation with replay family epoch bump (`authService.ts:1167-1214`), double-submit CSRF cookie + Origin/Referer validation (`authMiddleware.ts:144-164`), external-token MFA enforcement.
  - **Account Deletion:** grace-period request & cancel endpoints backed by `getAccountDeletionRepository()` (`authService.ts:1585-1611+`).
  - **Profile Theme Note:** `authRoutes.ts:83` still accepts legacy `preferredTheme` enum values `'luxury'` and `'amoled'` alongside `'dark' | 'light' | 'system'`.

### 2.3 Workspaces, Team, Invitations & Approvals
- **Files:** `server/src/routes/workspaceRoutes.ts`, `server/src/routes/invitationRoutes.ts`, `server/src/services/invitationService.ts`, `server/src/middlewares/rbacGuard.ts`, `server/src/types/auth.ts`.
- **Status:** Real (`VERIFIED FACT`).
- **RBAC:** 5 roles (`owner`, `admin`, `editor`, `analyst`, `viewer`) + 9 granular `AutomationCapability` flags (`publish_posts`, `manage_channels`, `use_ai_studio`, `use_creative_studio`, `approve_content`, `manage_media`, `view_analytics`, `run_scheduler`, `admin_control`).
- **Tenant Scoping:** `rbacGuard.ts:43-114` resolves owning `workspace_id` from stored entity records (`post`, `socialAccount`, `invitation`, `chatChannel`, `media`, `creativeProject`) and rejects mismatched `X-Workspace-ID` headers.
- **Invitations:** 32-byte random token, SHA-256 hash stored, 7-day TTL, owner-only admin invites, strict verified email match before `acceptAtomic` (`invitationService.ts:24-27,86-90` — `SEC-05` fixed).
- **Approvals:** `postService.ts:110-129,165-184,214-263` blocks editors from creating/updating directly to `APPROVED`, `PUBLISHING`, `PUBLISHED`, or `REJECTED`; coerces `SCHEDULED` → `PENDING_APPROVAL` when `requireApproval` is enabled. `publishingEngine.publishNow()` also enforces approval workflow for editors (`publishingEngine.ts:660-715`).

### 2.4 Social Accounts & Multi-Platform Connectors
- **Files:** `server/src/routes/socialAuthRoutes.ts`, `server/src/services/socialAccountService.ts`, `server/src/integrations/core/connectorRegistry.ts`, `server/src/integrations/core/providerInterface.ts`, `server/src/integrations/core/integrationErrors.ts`.
- **Status:** **Mixed — 1 Live Transport (`youtube`) + 6 `501`-Guarded Connectors** (`VERIFIED FACT`).
- `socialAccountService.ts:87` declares `IMPLEMENTED_TRANSPORTS = new Set<SocialPlatform>(['youtube'])`.
- `GET /api/v1/social/platforms` honestly reports `oauthConfigured`, `transportImplemented`, `simulatedModeEnabled`, `requiredEnvVars`, and capability specs without leaking secret values.
- **Token Security:** OAuth PKCE + HMAC-signed state (`oauthManager`), AES-256-GCM encrypted token storage (`tokenManager`), best-effort revocation on disconnect, per-account in-flight refresh deduplication (`socialAccountService.ts:248-307`), origin allowlist check on `redirectUri`.
- **YouTube (`youtubeConnector.ts`):** Live HTTP transport for Google OAuth URL (`:336`), code exchange (`:356`), token refresh (`:459`), token revoke (`:506`), payload validation (`:520`), resumable video upload capped at `256 MB` server buffer (`:30,563`), and YouTube Analytics v2 reports (`:742`).
- **Instagram, Facebook, TikTok, X, LinkedIn, Twitch:** Real OAuth authorization URL builders + payload validation against `PLATFORM_CAPABILITY_MATRIX`; token exchange, token refresh, publish, and analytics return HTTP **`501` (`PROVIDER_TRANSPORT_NOT_IMPLEMENTED`)**. Note: IG/FB `exchangeCode` and `refreshToken` throw `501` unconditionally (`instagramConnector.ts:57-85`, `facebookConnector.ts:56-84`), while the remaining 4 connectors and IG/FB publish/analytics call `assertProviderTransport()` (which respects `REXORA_ALLOW_SIMULATED_PROVIDER=true` for local experiments only).

### 2.5 Publishing Engine & Content Calendar
- **Files:** `server/src/routes/postRoutes.ts`, `server/src/services/postService.ts`, `server/src/services/bulkScheduleService.ts`, `server/src/scheduler/publishingEngine.ts`.
- **Status:** Real core + external worker requirement (`VERIFIED FACT`).
- Keyset cursor pagination, multi-filter (`status`, `platform`, `search`), per-platform `platformOverrides`, `POST /api/v1/posts/bulk-import` (RFC-4180 CSV parser, max 500 rows, caption-limit validation), `POST /api/v1/posts/auto-slot` (IANA timezone validation + collision avoidance against existing `SCHEDULED`/`APPROVED` posts).
- **Scheduler (`publishingEngine.ts`):** Production atomic claiming uses Postgres RPC `claim_next_scheduled_posts` (`FOR UPDATE SKIP LOCKED`), per-target `post_targets` idempotency guard, token refresh check, bounded exponential backoff with jitter, and terminal `FAILED`/`PARTIALLY_PUBLISHED` status reporting.
- **Deployment Constraint:** Per `PROJECT_RULES.md` §1.5, Netlify serverless functions cannot run permanent background daemons. Continuous scheduled dispatch requires an external cron/worker process (`BLOCKED` / operational setup when deploying self-hosted or hosted).

### 2.6 Analytics
- **Files:** `server/src/routes/analyticsRoutes.ts`, `server/src/services/analyticsService.ts`, `server/src/services/analyticsAggregator.ts`.
- **Status:** Real with honest provenance (`VERIFIED FACT`).
- Every metric payload carries `provenance: 'live_synced' | 'unconnected' | 'sandbox_demo'`. No random or sine-wave mock series remain in production code.
- `analyticsAggregator.syncWorkspaceMetrics()` pulls live analytics via registered connectors and propagates HTTP `501` if `syncedAccounts === 0 && notImplementedError` (`analyticsAggregator.ts:82-84`). Currently only YouTube returns real synced data.

### 2.7 Media Vault, Storage Hub & Creative Studio
- **Files:** `server/src/routes/mediaRoutes.ts`, `server/src/services/mediaService.ts`, `server/src/routes/creativeRoutes.ts`.
- **Status:** Media & Creative Project persistence real (`VERIFIED FACT`); multi-provider Storage Hub is an **in-progress parallel slice** owned by `@storage-integrations` (`UNVERIFIED` here — not audited inside this doc).
- `mediaService.ts:32-69` blocks `..` and `\`, verifies workspace + folder regex namespace, confirms uploaded object exists in Supabase Storage, checks declared MIME matches stored MIME, and returns signed read URLs.
- `creativeRoutes.ts:15-48` persists `clipper | voice | motion` project state (Zod-validated, 64 KB cap) behind `manage_media` capability. Video/audio rendering runs client-side in browser APIs; no server-side FFmpeg daemon is assumed.

### 2.8 Collaboration (Chat, Notifications, Comments)
- **Chat (`chatService.ts`):** Real Supabase repository + private channel membership guard (`canAccessChannel`, `:8-12,75-85,103-105`) + Realtime broadcast.
- **Notifications (`notificationService.ts`):** Real Supabase repository (`getNotificationRepository()`).
- **Comments (`commentService.ts:1-89`):** **GAP — Still In-Memory Only (`VERIFIED FACT`).** Reads and writes `db.posts` and `db.comments` directly; no `SupabaseCommentRepository` exists in `server/src/database/persistentRepositories.ts`. Comments are lost on restart or serverless cold start.

### 2.9 Rexora Product MCP (`server/src/routes/mcpRoutes.ts`, `server/src/mcp/rexoraMcpHandler.ts`)
- **Status:** Real JSON-RPC 2.0 endpoint (`VERIFIED FACT`).
- Authenticated, workspace-scoped, RBAC-checked tool handler exposing 5 tools: `list_posts`, `create_draft_post`, `list_channels`, `get_analytics_summary`, `list_media`.
- **Scope Drift:** `createDraftSchema` limits `targetPlatforms` to `['youtube', 'instagram', 'facebook']` (`rexoraMcpHandler.ts:32-34`), whereas `postRoutes.ts:29-37` accepts all 7 platforms.

### 2.10 AI Provider Abstraction & AGY-BYOM Privacy Policy
- **Files:** `server/src/routes/aiRoutes.ts`, `server/src/services/aiAssistantService.ts`, `docs/architecture/REXORA_AI_ARCHITECTURE.md`, `docs/audits/AGY_BYOM_MODEL_QUALITY_AUDIT.md`.
- **Status:** Real typed direct adapter (`VERIFIED FACT`) — **no LangChain / LangGraph**.
- **Strict Separation:**
  1. **Product AI** (`server/src/services/aiAssistantService.ts`) handles customer copy adaptation, hooks, tags, and creative studio scripts. It has **zero** third-party AI framework dependencies.
  2. **Dev Agent Tooling** (`agy-byom`, Antigravity, OpenCode, Freebuff, `~/.agents/skills`) is strictly excluded from `package.json` and production runtime.
- **Product AI Safety Controls (verified in `aiAssistantService.ts`):**
  - Uncontracted public `https://api.kilo.ai/...` endpoint is **already removed** (lines 173–235 route solely to operator-configured `OFM_BASE_URL + OFM_API_KEY`; note `kilo-auto/free` remains only as a model name sent to the local OFM gateway).
  - Prompt-injection gate (`assertNoPromptInjection`, `:116-127`), control-char output sanitization, `AbortSignal.timeout`, and Zod runtime validation (`assistLlmOutputSchema`, `creativeLlmOutputSchema`).
  - Explicit paid provider opt-in (`BEICHEN_API_KEY`) restricted to `owner` / `admin` roles only (`:422-444`).
  - Honest provenance (`ofm_local_live`, `llm_live`, `beichen_explicit`, `deterministic_local`, `sandbox_heuristic`). `translate_transcript` refuses to fabricate fake translations offline (`:619-630`).
  - **Scope Drift:** `aiRoutes.ts:22-25` limits `targetPlatforms` to `['youtube', 'instagram', 'facebook']` instead of all 7 platforms.
- **AGY-BYOM Developer Privacy Policy (`VERIFIED FACT` from `docs/audits/AGY_BYOM_MODEL_QUALITY_AUDIT.md:11-20`):**
  - Local `agy-byom v1.5.13` binds loopback-only (`127.0.0.1:24180`; LAN probe failed) with `logPrompts: false`.
  - **Security Warning:** `agy-byom/config.json` stores FreeAI/FreeLLMAPI keys in **plaintext JSON** (protected by NTFS ACLs only, not OS keyring/DPAPI).
  - **Hard Privacy Rule:** **Never** send private Rexora source code, secrets, `.env*` files, OAuth tokens, or customer data to free-tier FreeAI / FreeLLMAPI endpoints. Restrict confidential engineering work to native Google Antigravity models or paid zero-retention endpoints; limit free BYOM models to disposable experiments, docs, or non-sensitive boilerplate.

---

## 3. Real vs. `501`-Guarded vs. Planned Matrix

| Module / Capability | State | Persistence | HTTP / Guard Evidence |
| :--- | :--- | :--- | :--- |
| Health & Readiness (`/health`, `/ready`) | **Real** | Supabase head query | `healthController.ts:6-80` (`503` when unconfigured in prod) |
| Auth, OAuth (Google/GitHub), Magic Link | **Real** | Supabase GoTrue + profile repo | `authService.ts`, `authMiddleware.ts` |
| TOTP 2FA & Account Deletion | **Real** | Supabase repos | `persistentRepositories.ts:2946,3079` |
| Workspaces, RBAC, Admin Policy | **Real** | Supabase repo | `workspaceRoutes.ts`, `rbacGuard.ts` |
| Invitations (SEC-05 email match) | **Real** | Supabase repo | `invitationService.ts:86-90` |
| Posts CRUD, Approvals, Calendar Filters | **Real** | Supabase repo | `postService.ts:110-263` |
| Bulk CSV Import & Auto-Slot | **Real** | Supabase repo (via `postService`) | `bulkScheduleService.ts:95,223` |
| Publishing Scheduler Engine | **Real (worker needed)** | RPC `claim_next_scheduled_posts` | `publishingEngine.ts:95-128` (no serverless daemon) |
| YouTube OAuth, Upload & Analytics | **Real** | Encrypted tokens + Supabase | `youtubeConnector.ts:336-742` |
| Instagram / Facebook Connectors | **`501`-Guarded** | OAuth URL + validation only | `instagramConnector.ts:57-85`, `facebookConnector.ts:56-84` |
| TikTok / X / LinkedIn / Twitch Connectors | **`501`-Guarded** | OAuth URL + validation only | `assertProviderTransport()` → HTTP `501` |
| Analytics Summary / Trends / Breakdown | **Real (honest provenance)** | Supabase repo | `analyticsService.ts:7-182` (`live_synced` / `unconnected` / `sandbox_demo`) |
| Media Upload URL / Confirm / Signed Read | **Real** | Supabase Storage + DB repo | `mediaService.ts:32-110` |
| Creative Studio Project State | **Real** | Supabase repo (64 KB max) | `creativeRoutes.ts:15-48` |
| Chat & Notifications | **Real** | Supabase repos + Realtime | `chatService.ts`, `notificationService.ts` |
| Post Comments | **Partial (In-Memory)** | `db.comments` RAM only | `commentService.ts:1-89` (lost on restart/cold start) |
| Product MCP (`/api/v1/mcp`) | **Real (3-platform draft cap)** | Delegates to services | `rexoraMcpHandler.ts:32-34` |
| Product AI (`/api/v1/ai/*`) | **Real (opt-in + fallback)** | Stateless | `aiAssistantService.ts:173-235,422-444,619-630` |
| Plan & Entitlements (`entitlementsRoutes.ts`) | **Real (unmounted)** | Pure env/config read-only | Awaiting `v1Router.use('/entitlements', ...)` mount |
| Storage Hub (Local / Telegram / TeraBox) | **In-Progress (Parallel Worker)** | `@storage-integrations` slice | `UNVERIFIED` here; see `REXORA_STORAGE_PROVIDER_ARCHITECTURE.md` |
| Hosted Billing / Stripe / Trial Provisioning | **Planned (Inactive)** | Not built; no schema migrated | Disabled by double-lock env flags; `checkoutAvailable: false` |

---

## 4. Document / Code Discrepancies Discovered

1. `docs/architecture/BACKEND_STATUS.md` (2026-11-11) describes in-memory demo auth, fake sine-wave analytics, missing email match on invitations, and missing private chat checks — **all superseded** in live source.
2. `docs/architecture/REXORA_AI_ARCHITECTURE.md` still flags `https://api.kilo.ai/...` as an active defect; live `server/src/services/aiAssistantService.ts` no longer calls `api.kilo.ai` and already validates LLM JSON with Zod.
3. `server/src/integrations/core/integrationErrors.ts:21-22` comment claims YouTube/IG/FB do not send HTTP requests; `youtubeConnector.ts` now implements live HTTP transport.
4. `server/src/routes/aiRoutes.ts:22-25` and `server/src/mcp/rexoraMcpHandler.ts:32-34` restrict `targetPlatforms` to 3 networks, whereas `postRoutes.ts:29-37` allows all 7.
5. `server/src/routes/authRoutes.ts:83` accepts legacy theme names `'luxury'` and `'amoled'`, which drift from Night Grove (`dark` / `light` / `system`).

---

## 5. Bounded Next Slices (`PROPOSAL`)

1. **Mount Entitlements & Storage Routes:** Wire `entitlementsRoutes` (and `@storage-integrations`'s `storageRoutes` once verified) into `server/src/routes/v1Router.ts` and add a smoke test via `createApp()`.
2. **Persist Post Comments:** Add `SupabaseCommentRepository` + `InMemoryCommentTestRepository` in `persistentRepositories.ts`, update `commentService.ts`, and resolve `:postId` workspace ownership in `rbacGuard.ts` (verify `commentRoutes` path matching).
3. **Second Live Social Transport (Instagram Business / Meta Graph):** Implement real HTTP transport for `exchangeCode`, `refreshToken`, container publish, and insights behind existing Zod + `SocialIntegrationError` contract; leave TikTok/X/LinkedIn/Twitch honestly `501` until credentials exist.
4. **Platform Enum Alignment:** Share `ALL_SOCIAL_PLATFORMS` Zod enum across `postRoutes.ts`, `aiRoutes.ts`, and `rexoraMcpHandler.ts` so validation stays consistent (while preserving honest `501` transport flags).
5. **External Scheduler Runner:** Document and test a lightweight cron-compatible trigger (GitHub Actions / Fly / VPS systemd) executing `publishingEngine.claimScheduledPosts()` against live Supabase without running a permanent daemon on serverless.
6. **Doc Cleanup:** Archive or refresh stale `BACKEND_STATUS.md`, `REXORA_AI_ARCHITECTURE.md`, and the stale comment in `integrationErrors.ts`.
7. **Theme Enum Alignment:** Deprecate `'luxury'` / `'amoled'` from `authRoutes.ts:83` after checking existing database rows and frontend callers.

---

## 6. Verification Note

- Files read directly in this session at commit `594322b`: `v1Router.ts`, `env.ts`, `createApp.ts`, `healthController.ts`, `authRoutes.ts`, `authService.ts`, `authMiddleware.ts`, `rbacGuard.ts`, `types/auth.ts`, `workspaceRoutes.ts`, `invitationRoutes.ts`, `invitationService.ts`, `postRoutes.ts`, `postController.ts`, `postService.ts`, `bulkScheduleService.ts`, `publishingEngine.ts`, `socialAuthRoutes.ts`, `socialAccountService.ts`, `connectorRegistry.ts`, `providerInterface.ts`, `integrationErrors.ts`, `youtubeConnector.ts` (outline + header), `instagramConnector.ts`, `facebookConnector.ts`, `tiktokConnector.ts`, `xConnector.ts`, `linkedinConnector.ts`, `twitchConnector.ts`, `analyticsRoutes.ts`, `analyticsService.ts`, `analyticsAggregator.ts`, `mediaRoutes.ts`, `mediaService.ts`, `creativeRoutes.ts`, `commentRoutes.ts`, `commentService.ts`, `chatRoutes.ts`, `chatService.ts`, `notificationRoutes.ts`, `notificationService.ts` (top lines), `realtimeService.ts`, `aiRoutes.ts`, `aiAssistantService.ts`, `mcpRoutes.ts`, `rexoraMcpHandler.ts`, `persistentRepositories.ts` (exports), `BACKEND_STATUS.md`, `REXORA_AI_ARCHITECTURE.md`, `AGY_BYOM_MODEL_QUALITY_AUDIT.md` (matches).
- **Not verified in this slice:** live Supabase production DB connectivity, live YouTube OAuth/upload credentials, live OFM/Beichen endpoints, and the parallel `@storage-integrations` files.
