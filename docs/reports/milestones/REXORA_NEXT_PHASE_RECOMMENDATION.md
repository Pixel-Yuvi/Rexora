# REXORA — Next Phase Recommendation & ChatGPT Planning Handoff

**Date:** 2026-12-08  
**Repository Root:** `C:\Users\Yuvraj\Desktop\Project\Rexora` (`main` @ `b12c4f8`)

---

## 1. Verified Project Baseline Today (Truthful State)

| Phase / Track | Current Verified State | Key Passing Evidence | Blocking Gaps / Remaining Work |
| :--- | :--- | :--- | :--- |
| **Phase A** *(Security Baseline, Cron Method Fix & Header Hardening)* | **Completed & Verified** | SSR CSP/security headers, Zero critical `npm audit`, `scheduler.ts` method signature fixed, free AI agent live | Minor: GPL-2.0 `@ffmpeg/core@0.12.10` WASM asset remains shipped until replaced cleanly |
| **Phase B** *(Cookie Auth, Postgres Core Repos, SQL `008`, Posts/Calendar Slice)* | **Completed Locally (Remote Pending)** | Server Jest `12/12` suites (`87/87` tests pass), `tsc`/`lint`/`build` `rc=0`, `/api/ready` fails closed cleanly (`503`) | Live Postgres RLS execution blocked locally (no Docker); `phase-b-vertical-slice.spec.ts` currently hits `401` console noise after Sidebar live API wiring |
| **Phase C** *(Media Vault Storage, Brand Voice, Approvals, Team Removal, Activity, Sidebar)* | **Partially Implemented (Code + Jest Green; Playwright Failing)** | `npm --prefix server run typecheck` (`0`), Jest `87/87` (`0`), root `tsc` (`0`), `eslint --max-warnings 0` (`0`), `npm run build` (`0`), SQL `009` written | **6 Playwright E2E failures (`50 passed, 6 failed, 2 skipped`)**; migrations `008`+`009` & `rexora-media` bucket not yet applied to staging Supabase |
| **Phase D** *(Remaining Realtime Modules, Live YT/IG/FB Connectors, MIT Video Clipper, Rexora MCP)* | **Not Started** | Architecture & license boundaries documented cleanly | `ChatPage`, `NotificationsPage`, `AnalyticsPage`, `AccountsPage`, `OverviewPage`, `ReportsPage`, YouTube/Meta live HTTP APIs, WebCodecs MIT Clipper, Rexora MCP server |

---

## 2. Recommended Next Sequence (For Next Implementation Prompt)

### Step 1 — Close Phase C Verification Cleanly (Smallest Surgical Scope First)
1. **Fix the 6 Failing Playwright E2E Tests (Zero App Compromises):**
   - `e2e/phase-b-vertical-slice.spec.ts`: Stub newly wired Sidebar/Settings endpoints (`/api/v1/workspaces/:id/admin/overview`, `/api/v1/notifications`, `/api/v1/workspaces/:id/settings`, `/api/v1/channels`) inside the route interceptor and verify why `401 (Unauthorized)` occurred cleanly (also verify Sidebar/hooks don't fire unauthenticated requests prematurely).
   - `e2e/phase-c-modules.spec.ts`: Align LoginPage email selector (`getByPlaceholder` / accessible label) so authenticated Phase C tests run reliably on both Desktop Chrome and Mobile Viewport.
   - `e2e/visual-quality.spec.ts`: Investigate `60000ms` timeout on `/` (`01-dark-overview` / `02-light-overview`, likely `networkidle` wait or dev/prod asset stall).
2. Re-run the full post-edit verification suite until **zero** failures remain across Jest and Playwright.

### Step 2 — Git Hygiene Checkpoint & Private GitHub Setup (With User Auth)
1. Run `gh auth login` interactively.
2. Update `.gitignore` cleanly to exclude `reference-downloads/`, loose benchmark clones (`postiz-app/`, `mixpost/`, `trypost/`, `Socioboard-5.0/`, `bang-motion/`, `bang_motion/`, `hyperframes/`, `motion-canvas/`, `Gravitas/`, `_api_trees/`), `.next/`, `.netlify/`, `dist/`, and large test artifacts.
3. Commit Phase A + B + C changes in clean scoped commits, create the private GitHub repository (`--private`), push `main`, enable branch protection, and invite only explicitly approved friends (`Read` or `Write`).

### Step 3 — Authorized Staging Supabase Backup, Migrations & Live RLS Verification
1. Take a snapshot/backup of Supabase project `kndyzyvzsflqywygqgep`.
2. Apply [`20261206000008_phase_b_rls_and_persistence_hardening.sql`](./supabase/migrations/20261206000008_phase_b_rls_and_persistence_hardening.sql) and [`20261208000009_phase_c_media_and_settings.sql`](./supabase/migrations/20261208000009_phase_c_media_and_settings.sql) cleanly in staging.
3. Run a multi-user integration smoke test verifying real GoTrue login, `rexora-media` signed upload + signed read playback (`public = FALSE`), cross-tenant `403` isolation, and `brand_voice` persistence.
4. Remove dev `password123` fallback accounts in `authService.ts` for production environments.

### Step 4 — Phase D Feature & Compliance Execution
1. Wire remaining DemoStore pages (`ChatPage`, `NotificationsPage`, `AnalyticsPage`, `OverviewPage`, `AccountsPage`, `ReportsPage`) + Supabase Postgres repositories (`Chat`, `Notifications`, `Analytics`, `SocialAccounts`) + Supabase Realtime channels + distributed Redis/Upstash rate limiting.
2. Replace synthetic stubs in YouTube, Instagram, and Facebook connectors with real OAuth & publishing HTTP calls cleanly (and configure live Meta/Google OAuth credentials).
3. Replace GPL-2.0 `@ffmpeg/core@0.12.10` with MIT **WebCodecs + `mp4-muxer`** (or LGPL `--disable-gpl` WASM) prior to public SaaS monetization.
4. Build the workspace-scoped **Rexora MCP server** inheriting `rbacGuard` permissions, and update stale `PROJECT_RULES.md` Vite references cleanly via ADR.
