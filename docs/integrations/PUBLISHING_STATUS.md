# REXORA — Publishing Engine & Scheduled Cron Audit

**Audit Date:** 2026-11-11  
**Components Audited:** `server/src/scheduler/publishingEngine.ts`, `server/src/scheduler/jobReaper.ts`, `netlify/functions/scheduler.ts`, `server/src/controllers/postController.ts`, live Netlify observability logs (`get-request-logs`).

---

## 1. Architecture Claimed vs Actual Implementation

| Aspect | Claimed in `EXECUTION_STATUS.md` / `FINAL_LAUNCH_REPORT.md` | Verified Reality in Code & Production Logs |
| :--- | :--- | :--- |
| **Atomic Job Claim** | PostgreSQL `SELECT ... FOR UPDATE SKIP LOCKED` with 10-min worker leases | **In-Memory JS Array Filter (`publishingEngine.ts`):** `claimScheduledPosts` filters `db.posts` in JavaScript memory (`Repository` RAM array). Multiple serverless invocations do **not** share memory or DB row locks; concurrency safety relies strictly on a single Node process. |
| **Idempotency & Leases** | Deterministic SHA-256 idempotency + durable job tracking | SHA-256 idempotency hash helper exists in TS (`publishingEngine.ts`) and updates in-memory `db.postTargets`/`db.publishingJobs`, which are discarded on serverless cold starts and never persisted to PostgreSQL `publishing_jobs`. |
| **Social Network Dispatch** | Live YouTube resumable uploads, IG 3-step container API, FB Page posts | Calls mocked connectors (`youtubeConnector`, `instagramConnector`, `facebookConnector`), producing fabricated IDs and zero HTTP requests to social platforms. |
| **Scheduled Cron Execution (`*/5 * * * *`)** | Production scheduled worker active on Netlify | **BROKEN IN PRODUCTION (`HTTP 502` EVERY 5 MINUTES).** |

---

## 2. Live Production Netlify Cron Failure Evidence

`netlify_netlify` `get-request-logs` (`2026-11-11T08:00Z–08:25Z`) recorded repeated `502` crashes on `POST /` invocations of the scheduled function (`08:00:14Z`, `08:05:13Z`, `08:10:12Z`, `08:15:10Z`, `08:20:10Z`, `08:25:10Z`):

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'dotenv' imported from /var/task/netlify/functions/scheduler.mjs
```

### Root Cause Observed in Configuration & Imports
1. `netlify/functions/scheduler.ts` imports `publishingEngine` (`../../server/src/scheduler/publishingEngine.js`) and `jobReaper` / `logger`, pulling in `server/src/config/env.ts` (which imports `dotenv`).
2. `dotenv` is listed in `server/package.json` (`"dotenv": "^16.4.7"`) **but is missing from root `package.json`**, and `netlify.toml` lacks a `[functions]` bundling configuration. Consequently, the bundled `/var/task/netlify/functions/scheduler.mjs` crashes before handler execution on every cron tick.
3. Even if `dotenv` bundling were fixed, the serverless cron would only process the 3 hardcoded demo posts inside `new InMemoryDatabase()` on a cold container and dispatch them to mock connectors.
