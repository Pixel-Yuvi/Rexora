# REXORA — Blockers & Prioritized Remediation Roadmap

**Audit Date:** 2026-11-11  
**Active Workspace:** `C:\Users\<user>\Desktop\Project\Rexora`  
**Current State:** Demo Prototype Online (~85% UI demo complete, **38.5%** weighted true production SaaS readiness)

---

## 1. Immediate Environment & Governance Blockers

1. **Host Session Working Directory Mismatch:**
   - Current Antigravity session `Command Working Directory` is bound to `c:\Users\the owner\Desktop\Rexora` (deleted/moved), causing every `run_command` call to abort (`no such directory`).
   - **Action Required:** Open a new Antigravity folder/window directly on `C:\Users\<user>\Desktop\Project\Rexora`.
2. **Gravitas Golden Rule Missing:**
   - Gravitas (`https://github.com/udaysharmadev/Gravitas`) is not installed (`.agents/skills/gravitas` and native plugin missing) and not yet codified in `AGENTS.md`.
   - **Action Required:** Install Gravitas Core + Native plugin cleanly inside `C:\Users\<user>\Desktop\Project\Rexora`, run official `doctor.py` verification, and integrate into `AGENTS.md`.
3. **Disconnected External Tooling:**
   - `rexora-engineering_github-readonly` returns `Authentication Failed: Bad credentials`.
   - No Supabase MCP or verified remote `.env` connection exists to inspect deployed PostgreSQL tables/migrations.

---

## 2. Top 10 Prioritized Remediation Actions (P0 → P3)

| Priority | Action Item | Primary Targets | Acceptance / Exit Criteria |
| :-: | :--- | :--- | :--- |
| **P0-1** | **Fix Crashing Production Netlify Cron (`502` `Cannot find package 'dotenv'`)** | `netlify/functions/scheduler.ts`, `netlify.toml`, root `package.json` | Scheduled function runs cleanly on Netlify without `ERR_MODULE_NOT_FOUND`; `[functions]` bundler and `/api/*` rewrite explicitly declared in `netlify.toml`. |
| **P0-2** | **Remove Auto-Seeded Client Demo Auth & Hardcoded Backend `'password123'`** | `src/app/providers/AuthProvider.tsx`, new `LoginPage.tsx`, `server/src/services/authService.ts` | No auto-seeded `demo-token-active-session` in production builds; real Supabase Auth GoTrue login/sign-up + JWT validation enforced end-to-end. |
| **P0-3** | **Fix High/Medium Authorization & Privacy Vulnerabilities** | `socialAuthController.ts`, `socialAccountService.ts`, `rbacGuard.ts`, `invitationService.ts`, `chatService.ts`, `003_row_level_security.sql` | Enforce workspace ownership on `/social/accounts/:id/refresh` and `:postId`/`:id` params; verify `user.email === invitation.email` on accept; add `chat_channel_members` + RLS check for `is_private`; align `comments_insert_member` RLS with Express roles; return real profile emails in `listMembers`. |
| **P0-4** | **Replace `InMemoryDatabase` (`repository.ts`) with Real Supabase PostgreSQL Queries** | `server/src/database/`, all services, `healthController.ts`, `001_core_schema.sql` | Zero CRUD reliance on RAM arrays; `/ready` runs a real Postgres query; migrations `001`–`004` verified applied on live Supabase; `workspace_settings` auto-inserted via trigger/service. |
| **P1-5** | **Implement Real Transactional Scheduler Locking (`FOR UPDATE SKIP LOCKED`)** | `publishingEngine.ts`, `jobReaper.ts`, Supabase SQL RPC | Concurrent worker ticks/daemons claim `publishing_jobs`/`posts` atomically from Postgres with durable leases and idempotency keys. |
| **P1-6** | **Connect Frontend Pages to Real Backend API (`HttpApiAdapter`)** | `src/features/*`, `WorkspaceProvider.tsx`, `ReportsPage.tsx`, `providers/index.tsx` | Feature pages use `HttpApiAdapter` / React Query instead of unconditionally reading `useDemoStore()`; `createWorkspace` persists; remove hardcoded dates/totals in `ReportsPage.tsx`; align platform scope (`YT`, `IG`, `FB`). |
| **P1-7** | **Implement Real Google/YouTube & Meta (Instagram/Facebook) OAuth & Publishing** | `youtubeConnector.ts`, `instagramConnector.ts`, `facebookConnector.ts`, `env.ts`, `ENVIRONMENT.md` | Real HTTP OAuth exchanges, chunked/container media uploads, analytics pulls, and validated OAuth env schema variables (`ENVIRONMENT.md` reconciled with `env.ts`). |
| **P2-8** | **Expose Missing APIs & Remove Synthetic Analytics** | `analyticsService.ts`, new `activityRoutes`/`settingsRoutes`/`tasksRoutes`, `workspaceRoutes.ts` | Real DB-backed metrics instead of `Math.sin`/`Math.random` constants; add API routes for `workspace_settings`, `activity_logs`, `media_folders`, and `PATCH /workspaces/:id/members/:memberId`. |
| **P2-9** | **Harden Crypto Key Handling, ESLint, Build Script & Headers** | `tokenManager.ts`, `oauthManager.ts`, `eslint.config.js`, `package.json`, `netlify.toml`, `public/_headers` | Enforce 32-byte encryption key without `0`-padding, split HMAC key, re-enable `@typescript-eslint/no-explicit-any`, add `tsc -b` to build verification, align security headers & tighten CSP. |
| **P3-10** | **Re-Execute Full QA Suite Against Live Stack & Reconcile GSD State** | `server/src/__tests__/`, `e2e/`, `.planning/REQUIREMENTS.md`, `PROJECT.md`, `QUALITY_GATES.md` | Passing `tsc`, ESLint (`0` warnings), real DB/API Jest integration tests, Playwright desktop/tablet/mobile tests against real API, `npm audit`, `coderabbit review`, plus `.planning/ROADMAP.md` & `REQUIREMENTS.md` updated truthfully. |
