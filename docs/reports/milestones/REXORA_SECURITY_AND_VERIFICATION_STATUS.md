# REXORA — Security, License, Testing & Live Deployment Audit

**Audit Date:** 2026-12-06  
**Live Deployment:** `https://rexora-app.netlify.app` (Site `8cc8c297-711a-410d-b752-12116d664c81`, Latest Deploy `6b150e10dbfb615d29fe6702` — `ready`, `production`)

---

## 1. Fresh Verification Commands Executed (`2026-12-06`)

All checks run read-only / non-destructively after final code modifications:

| Verification Command | Exit Code | Exact Result | Scope / Caveats |
| :--- | :---: | :--- | :--- |
| `npm run typecheck` (`tsc --noEmit`) | **0** | Passed (`0` errors) | Excludes `netlify/`, `server/`, legacy Vite files via `tsconfig.json` |
| `npm run lint` (`eslint src --ext ts,tsx --max-warnings 0`) | **0** | Passed (`0` errors, `0` warnings) | Covers `src/` |
| `npm --prefix server test` (Jest) | **0** | **10 suites passed, 69/69 tests passed** (`2.641 s`) | Runs against `InMemoryDatabase` (`MOCK` / `NODE_ENV=test`), NOT live Postgres |
| `npm run build` (`build:server && next build`) | **0** | Passed (`0` errors; 24 routes + shared `103 kB`) | Emits `.next` & `server/dist` cleanly |
| `npx playwright test --reporter=list` | **0** | **40 passed, 2 skipped** (`1.4 m`) | Desktop (`1440×900`) + Mobile Chrome; runs in Demo Sandbox mode (`sessionStorage`), 2 mobile FFmpeg skips |
| `python .agents\skills\gravitas\scripts\doctor.py` | **0** | `gravitas_core_detected: true` (`sha256: 093c91dd...`) | `native_plugin` / `native_hooks` false |
| `.agents\skills\impeccable\scripts\impeccable.cmd detect --json src` | **0** | `[]` (`0` slop tells detected) | Client `src/` static rules |
| `npx -y github:dabit3/deslop score -a` | **0** | `Slop Score: 0/100` | Automated codebase scan |
| `npm audit --json` (root) | **1** | **11 vulnerabilities**: `1 critical`, `3 high`, `7 moderate` | Audited against npm advisory DB on `2026-12-06` |
| `npm --prefix server audit --json` | **1** | **21 vulnerabilities**: `1 critical`, `1 high`, `19 moderate` | Server dependency advisories |
| Live Chromium check (`live_audit.mjs` on Netlify) | **0** | `/login` (`overflowX: false`, mobile `overflowX: false`, `googleBtn: true`), `/watch.html` video (`1280×720`, `24s`, `readyState: 4`), **`0` consoleErrors, `0` pageErrors** | Live public routes verified (`rexora-app.netlify.app`) |

---

## 2. Live Deployment & Hosting Probe Results (`2026-12-06T07:35Z`)

- **`GET /login`:** `200 OK` (Headers: `strict-transport-security`, `x-content-type-options: nosniff`; **MISSING `content-security-policy` and `x-frame-options`**)
- **`GET /api/health`:** `200 OK` (`{"status":"ok","service":"rexora-api","version":"1.3.0"}`; Headers: `x-frame-options: SAMEORIGIN`)
- **`GET /api/ready`:** `200 OK` (`{"status":"ready","mode":"supabase","database":"connected","storage":"ready"}`)
- **`GET /api/v1/auth/providers`:** `200 OK` (`emailPassword: true`, `magicLink: true`, `supabaseConfigured: true`, `google: { configured: true, mode: "supabase_oauth" }`, `github: { configured: true, mode: "supabase_oauth" }`)
- **`GET /api/v1/workspaces` (unauthenticated):** `401 Unauthorized` (RFC 7807 `application/problem+json` — fail-closed JWT enforcement confirmed!)
- **`POST /api/v1/ai/free-agent`:** `200 OK` (`model: "nvidia/nemotron-3.5-lightning:free"`, `provenance: "kilo_free_live"`, `latencyMs: 1039`)
- **`GET /watch.html` & `/rexora-promo.html`:** `200 OK` (Headers include full `Content-Security-Policy` + `X-Frame-Options: DENY`)
- **`HEAD /rexora-promo.mp4`:** `200 OK` (`content-type=video/mp4`, `content-length=15017432`)

---

## 3. License & Source-Code Reuse Governance Audit

**CRITICAL NEW FINDING:** Inspecting `node_modules/@ffmpeg/core/package.json` revealed **`@ffmpeg/core@0.12.10` is licensed `GPL-2.0-or-later`** (due to bundled GPL `libx264`). Rexora copies `ffmpeg-core.js` & `ffmpeg-core.wasm` (`32.2 MB`) into `public/ffmpeg/` and distributes it to every Creative Studio user browser without documenting GPL compliance in `OPEN_SOURCE_LICENSE_AUDIT.md`!

| Project / Package | Verified License | Code Used? | Files / Location | Attribution Present? | Legal Concern |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`@ffmpeg/core@0.12.10`** (`public/ffmpeg/*`) | **`GPL-2.0-or-later`** | **YES (Bundled in `public/ffmpeg/`)** | `public/ffmpeg/ffmpeg-core.js`, `ffmpeg-core.wasm`, `localAutoClipper.ts` | **NO (`Missing` from `OPEN_SOURCE_LICENSE_AUDIT.md`)** | **HIGH LEGAL RISK:** Distributing GPLv2 binary WASM in proprietary SaaS requires GPL source disclosure or replacing with LGPL `@ffmpeg/core` build / WebCodecs |
| **Postiz** (`postiz-app`) | `AGPL-3.0` | Concepts only (`0` code copied) | `postiz-app/` (research extract only) | Yes (`SOURCE_ATTRIBUTION.md`) | None (clean-room architecture study only) |
| **TryPost** (`trypost`) | `AGPL-3.0` | Concepts only (`0` code copied) | `trypost/` (research extract only) | Yes (`SOURCE_ATTRIBUTION.md`) | None |
| **Lago** (`getlago/lago`) | `AGPL-3.0` | Metering table UI concept only | `reference-downloads/lago/` | Yes (`OPEN_SOURCE_LICENSE_AUDIT.md`) | Verify zero source lines shared |
| **OpenMontage** | `GNU AGPL` | Workflow/skills only (`window.__hf`) | `reference-downloads/OpenMontage/` | **Implicit only** | Document `OpenMontage` AGPL boundary clearly alongside HyperFrames |
| **Mixpost (Lite)** | `MIT` | UI concept adaptation (`PostVersionsTab`, Calendar math) | `mixpost/`, `ContentStudioPage.tsx`, `CalendarPage.tsx` | Yes (`SOURCE_ATTRIBUTION.md`) | Low (clean React/TS rewrite with notice) |
| **Remotion** | Proprietary Remotion License | Rejected (`0` deps) | Documented only | Yes | None |
| **Bang Motion & Gravitas** | `MIT` | Direct reuse (motion stage + core skill) | `bang-motion/`, `.agents/skills/gravitas/` | Yes (`SOURCE_ATTRIBUTION.md`) | Low (preserve LICENSE files) |
| **HyperFrames spec** | `Apache-2.0` | `window.__hf` seek pattern | `public/rexora-promo.html` | Yes (`SOURCE_ATTRIBUTION.md`) | None |
| **App Dependencies** (`next`, `react`, `@supabase/supabase-js`, `express`, `animejs`, `motion`, `recharts`, `zod`, etc.) | `MIT` / `ISC` / `Apache-2.0` / `BSD-2-Clause` | Direct dependencies | `package.json`, `server/package.json` | Standard npm | Permissive |

---

## 4. Security Gaps & Findings Summary

| Severity | Finding | Evidence |
| :-: | :--- | :--- |
| **CRITICAL** | **Netlify Cron Method Bug & Volatile In-Memory Scheduler** | `netlify/functions/scheduler.ts:21` calls `publishingEngine.claimScheduledPosts()` which does not exist (`PublishingEngine` only defines `claimNextScheduledPost`), while Postgres `claim_next_scheduled_posts` RPC sits unused. |
| **HIGH** | **GPL-2.0 `@ffmpeg/core` WASM Distributed Without License Switch/Notice** | `package.json` + `public/ffmpeg/` serves `GPL-2.0-or-later` binary WASM. |
| **HIGH** | **SSR Security Header Drift (`Content-Security-Policy` & `X-Frame-Options` Absent on `/login`)** | `netlify.toml` sets `[[headers]]` for static assets, omitted on Next.js SSR routes (`next.config.mjs` lacks `async headers()`). |
| **HIGH** | **Core Backend Services & `rbacGuard` Rely on Volatile RAM `db.*` Instead of Live Postgres** | `PostService`, `MediaService`, `CommentService`, `ChatService`, `NotificationService`, `SocialAccountService`, `AnalyticsService`, and `rbacGuard.ts` ownership checks still target in-memory arrays despite Supabase migrations existing on disk. |
| **MEDIUM** | **Known npm Advisories (`1 Critical, 3 High` root; `1 Critical, 1 High` server)** | `npm audit --json` & `npm --prefix server audit --json` non-zero exits. |
| **MEDIUM** | **Fallback Static Password Hash (`'password123'`) Retained in `authService.ts`** | `server/src/services/authService.ts:43-91` still defines `DEFAULT_PASSWORD_HASH` for non-Supabase dev/test fallbacks (guarded in tests, ensure production enforces `isSupabaseConfigured()`). |
| **LOW / OPS** | **Entire Post-Nov-10 Codebase Uncommitted on `main` + Bloated 4.38 GB Working Directory** | `HEAD` is `b12c4f8` (`2026-11-10`); `git status` shows uncommitted app, migrations, and `2.41 GB` reference clones + loose folders. |
