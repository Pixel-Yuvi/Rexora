# REXORA — Production Deployment & Netlify Verification Status

**Audit Date:** 2026-11-11  
**Site URL:** `https://rexora-app.netlify.app`  
**Netlify Site ID:** `8cc8c297-711a-410d-b752-12116d664c81`  
**Active Production Deploy ID:** `6af3078cd88e67582773bba7` (`published_at: 2026-11-10T12:02:09.593Z`, `deploy_source: cli`, `state: ready`, `framework: vite`)

---

## 1. Live Infrastructure Verification (Netlify MCP + Browser Subagent)

| Surface | Status | Directly Observed Behavior |
| :--- | :---: | :--- |
| **Frontend Static SPA** | **ONLINE (`200 OK`)** | Edge logs confirm `GET /` `200`, `GET /assets/index-DjKHbQUz.js` `200`, `GET /assets/index-BJr9G2ST.css` `200`. Read-only browser verification confirmed all 14 workspace views render with 0 uncaught JS errors and 0 horizontal overflow on `1440×900`. **Runs strictly as client-side `localStorage` demo.** |
| **Serverless Express API (`/.netlify/functions/api`)** | **ONLINE (`nodejs24.x`, Volatile RAM)** | Edge logs (`has_function_invocation: true`) confirm `GET /api/health` -> `200`, `GET /api/ready` -> `200` (hardcoded mock ready), `GET /api/v1/workspaces` -> `401`. Uses `InMemoryDatabase`; unused by deployed SPA; state is lost on function cold starts. |
| **Scheduled Cron (`/.netlify/functions/scheduler`)** | **CRASHING (`502` every 5 min)** | Configured at `*/5 * * * *`. Request logs at `08:00:14Z`, `08:05:13Z`, `08:10:12Z`, `08:15:10Z`, `08:20:10Z`, `08:25:10Z` (`2026-11-11`) all fail `HTTP 502` with: `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'dotenv' imported from /var/task/netlify/functions/scheduler.mjs`. |

---

## 2. Configuration & Environment Drift Matrix

| Config Area | Expected / Claimed | Actual Code on Disk | Impact |
| :--- | :--- | :--- | :--- |
| **`netlify.toml` Functions & Rewrites** | `EXECUTION_TRACKER.md` L302 claims `netlify.toml` configures `esbuild` bundler & `/api/*` rewrites | `netlify.toml` L1–33 has **zero `[functions]` block** and **zero `/api/*` rewrite** (only `/* -> /index.html`). `/api/*` proxy rewrite lives only in `public/_redirects` (`/api/* /.netlify/functions/api/:splat 200!`). | Function dependency resolution & Node version drift (`netlify.toml` sets `NODE_VERSION = "20"`, runtime uses `nodejs24.x`); `scheduler.mjs` misses `dotenv` from `server/package.json`. |
| **Security Headers** | `EXECUTION_TRACKER.md` L305 claims `public/_headers` has CSP, HSTS, `X-Frame-Options: DENY` | `public/_headers` L1–10 omits `Content-Security-Policy` (only present in `netlify.toml` L27 with `'unsafe-inline'`). | Header mismatch across deployment/static rules. |
| **Environment Variable Contracts** | `ENVIRONMENT.md` lists `JWT_SECRET`, `ALLOWED_ORIGINS`, `DATABASE_URL`, `GOOGLE_CLIENT_ID`, `META_APP_ID`, plus root `.env.example` | `server/src/config/env.ts` expects `SUPABASE_JWT_SECRET`, `CORS_ORIGIN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`; **omits Google/Meta vars**; only `server/.env.example` verified. | Confusing onboarding & blocked real OAuth configuration. |
| **GitHub Actions CI/CD** | `.github/workflows/{ci,deploy-preview,deploy-production}.yml` exist | GitHub MCP `rexora-engineering_github-readonly` fails with `Bad credentials`; remote CI run history is **unverified**. | Cannot verify whether CI passes on `main`. |
