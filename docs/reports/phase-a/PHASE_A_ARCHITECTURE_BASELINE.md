# REXORA — Phase A Architecture Baseline

**Document Date:** 2026-12-06  
**Active Repository:** `C:\Users\Yuvraj\Desktop\Project\Rexora` (`main`, HEAD `b12c4f8`)

---

## 1. Authoritative Runtime Stack (Verified from Source)

| Layer | Authoritative Runtime (Live & Compiled) | Entrypoint & Build Config | Notes on Legacy Docs |
| :--- | :--- | :--- | :--- |
| **Authoritative Frontend Runtime** | **Next.js `15.5.29` App Router** + React `19.3.1` + TypeScript `5.9.3` + Tailwind CSS `3.4.19` | [`package.json`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/package.json), [`next.config.mjs`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/next.config.mjs), [`src/app/**`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/app) | Legacy Vite entrypoints (`src/app/routes`, `src/app/App.tsx`, `src/main.tsx`, `src/pages`) are excluded via [`tsconfig.json`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/tsconfig.json#L36-L46); `PROJECT.md` / `AGENTS.md` referencing Vite/`client/` are **obsolete**. |
| **Authoritative API Runtime** | **Express `4.22.3` TypeScript Server** (`@rexora/server`) mounted cleanly via Next.js catch-all API route | [`src/app/api/[[...slug]]/route.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/app/api/%5B%5B...slug%5D%5D/route.ts) (`serverless-http` → `server/dist/app/createApp.js`) & [`server/src/app/createApp.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/app/createApp.ts) | Express is **still independently runnable** via `npm run start:backend` (`server/dist/server.js`) and [`netlify/functions/api.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/netlify/functions/api.ts), while Next.js `/api/[[...slug]]` serves production `/api/*` requests. |
| **Netlify Deployment Model** | `@netlify/plugin-nextjs@5.16.10` + Next.js `.next` output + esbuild Netlify Functions | [`netlify.toml`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/netlify.toml) (`command = "npm run build"`, `publish = ".next"`, `functions = "netlify/functions"`, `node_bundler = "esbuild"`) | Built via `npm run build:server && next build`; API traces `server/dist/**/*` & `server/node_modules/**/*` via `outputFileTracingIncludes`. |
| **Scheduled Worker Model** | Netlify Cron (`*/5 * * * *`) + Express Scheduler Engine & Job Reaper | [`netlify/functions/scheduler.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/netlify/functions/scheduler.ts), [`publishingEngine.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/scheduler/publishingEngine.ts), [`jobReaper.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/scheduler/jobReaper.ts) | Calls durable Supabase SQL RPC `claim_next_scheduled_posts` (`20261129000005`) when `isSupabaseConfigured()` is true, falling back to RAM mutex only in local sandbox/test mode. |
| **Database & Storage Access** | Hybrid: Supabase GoTrue Auth + Postgres schema (`001`–`006`) + In-Memory RAM fallback (`db.*`) | [`supabase.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/integrations/supabase.ts), [`repository.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/database/repository.ts), [`supabase/migrations/`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/supabase/migrations) | `healthController`, `authService`, `TokenManager`, partial `WorkspaceService`, and `PublishingEngine` / `JobReaper` (repaired in Phase A2) query Supabase; remaining CRUD services & 17 React workspace views still target RAM/Demo Store (`Phase B/C` scope). |

---

## 2. Obsolete Documentation Identified (Not Overwritten)

- [`PROJECT.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/PROJECT.md) / [`.planning/PROJECT.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/.planning/PROJECT.md) — Explicitly forbade Next.js SSR and cited Vite/monorepo (`Prompt 00 [ACTIVE]`), superseded by Next.js 15 App Router implementation (`src/app/`).
- [`DESIGN_SYSTEM.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/DESIGN_SYSTEM.md) — Lists `#05090B`/`#23C7AD` tokens; superseded by [`DESIGN.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/DESIGN.md) & [`src/styles/globals.css`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/styles/globals.css) (`#090A0D` Obsidian, `#000000` AMOLED, Green/Red gradients).
- Legacy [`AGENTS.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/AGENTS.md) §2 Directory Layout — Refers to `client/`, whereas active Next.js source lives under `src/`.
