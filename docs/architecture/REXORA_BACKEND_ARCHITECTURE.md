# Rexora — Backend Architecture & Strengthening Plan

**Updated:** 2026-12-25  
**API Root:** `server/src/` (Express 4 + TypeScript, mounted on `/api/v1` via standalone Node server or `src/app/api/[[...slug]]/route.ts` `serverless-http` adapter)

---

## 1. Layered Architecture

```
Client (Next.js App Router)
  └─> /api/v1/* (Next.js catch-all serverless bridge OR Express port 4000)
        ├─ helmet (strict JSON CSP, HSTS, X-Frame-Options: DENY)
        ├─ cors (explicit allowedOrigins allowlist + dynamic Vercel/Netlify origins)
        ├─ requestLogger (correlation ID)
        ├─ standardRateLimiter / authRateLimiter
        ├─ authMiddleware (HS256 JWT + Supabase RS256 fallback + CSRF double-submit + revocation + session epoch + MFA check)
        ├─ rbacGuard (owner / admin / editor / analyst / viewer + capability flags)
        ├─ validateRequest (Zod schemas)
        └─ Routes -> Controllers -> Services -> Repositories (Supabase PostgreSQL w/ RLS)
```

---

## 2. Database & Migration Status

12 existing versioned migrations (`supabase/migrations/20261110000001` .. `20261219000013`), plus **Migration 14 added locally**:
- `supabase/migrations/20261225000014_profile_theme_and_preferences.sql`
  - Expands `public.profiles.preferred_theme` CHECK constraint from `('dark', 'light', 'system')` to `('dark', 'light', 'system', 'luxury', 'amoled')` so all UI themes offered by `ThemeProvider` persist cleanly without PostgreSQL constraint errors.
  - Non-destructive, idempotent (`DROP CONSTRAINT IF EXISTS` + `ADD CONSTRAINT`).
  - **NOT applied remotely** — local migration file only until authorized Supabase credentials are provided.

---

## 3. Universal User Profile Architecture

Previously split between `PATCH /api/v1/auth/profile` (backend PostgreSQL) and `localStorage`-only `rexora_character_profiles_v1` (frontend).

**Target unified flow:**
1. Authenticated users read profile via `GET /api/v1/auth/me` (or `/auth/profile`), returning `fullName`, `avatarUrl`, `timezone`, `preferredTheme`, and `uiPreferences`.
2. Users edit display name, avatar URL (validated `https://` or relative safe path), timezone, theme preference, and UI preferences via `PATCH /api/v1/auth/profile`.
3. `ProfileCustomizationProvider` hydrates from `useAuth().user` and persists through `useAuth().updateProfile()` when authenticated; `localStorage` serves purely as demo-sandbox convenience and instant offline hydration cache.
4. Ownership is strictly enforced by `authMiddleware` scoping updates to `req.user.id` (users cannot mutate other users' profiles).

---

## 4. Background Processing & Serverless Constraint

- Current `server/src/scheduler/schedulerWorker.ts` runs `setInterval(30000)` calling `jobReaper.reapStalePublishingJobsAsync()` and `publishingEngine.claimScheduledPosts(workerId, 5, 120)`.
- **Verified architectural limit:** `setInterval` works when running `npm run start:backend` on a persistent Node container/VPS, **not** inside ephemeral Vercel or Netlify serverless functions.
- **Recommended production path (zero new daemons on serverless):**
  1. Add a protected internal endpoint `POST /api/v1/internal/scheduler/tick` guarded by a constant-time `CRON_SECRET` header (`Authorization: Bearer <secret>`), invoking `schedulerWorker.tick()` once per request.
  2. Trigger it every 1 minute from **Vercel Cron / Vercel Schedules** or **Supabase `pg_cron` + `pg_net`** (keeping `claimScheduledPosts` atomic via existing DB lease columns `claimed_by_worker`, `lease_expires_at`).
  3. Never rely on an open browser tab to execute scheduled publishing.

---

## 5. Social Connector Honesty & Readiness Matrix

| Platform | OAuth URL | `exchangeCode` / `refreshToken` | `publishPost` / `getAnalytics` | Live Status |
| :--- | :--- | :--- | :--- | :--- |
| **YouTube** | Real Google OAuth 2.0 | Real HTTP token exchange + revoke | Real Data API v3 resumable upload + Analytics v2 | Implemented; live E2E **BLOCKED** (missing `GOOGLE_CLIENT_ID`/`SECRET`) |
| **Instagram** | Meta Graph URL template | Hardened: fails closed (`501 PROVIDER_CREDENTIALS_MISSING`) — **fake `IGQV_*` tokens removed** | Guarded `501` | Unconfigured (`META_*` keys & Graph transport needed) |
| **Facebook** | Meta Graph URL template | Hardened: fails closed (`501 PROVIDER_CREDENTIALS_MISSING`) — **fake `EAAB_*` tokens removed** | Guarded `501` | Unconfigured (`META_*` keys & Graph transport needed) |
| **TikTok** | Template URL | `501` stub | `501` stub | Unconfigured |
| **X (Twitter)** | Template URL | `501` stub | `501` stub | Unconfigured |
| **LinkedIn** | Template URL | `501` stub | `501` stub | Unconfigured |
| **Twitch** | Template URL | `501` stub | `501` stub | Unconfigured |

---

## 6. Video Clipping Architecture (Local & Future URL Clipping)

- **Local clipper (Active):** Browser-native **WebCodecs** (`VideoEncoder` / `AudioEncoder`) + `mp4-muxer@5.2.2` (**MIT**) + Web Audio API. Zero GPL WASM binaries bundled; zero server upload needed. Native `ffmpeg`/`ffprobe` remain optional user-local CLI recipes (`REXORA_FFMPEG_ENGINE_DECISION.md`).
- **URL-based clipping (Design Only — Not Implemented Yet):**
  - Requires strict allowlist + SSRF defense before any backend media fetch: parse URL via `new URL()`, allow only `https:`, resolve DNS and block loopback (`127.0.0.0/8`, `::1`), RFC 1918 private ranges (`10/8`, `172.16/12`, `192.168/16`), link-local / cloud metadata (`169.254.169.254`, `fe80::/10`), and disable arbitrary redirects or re-validate every redirect hop.
  - Only accept direct user-owned/authorized media files or official creator APIs; never bypass DRM, paywalls, authentication, or YouTube stream protections.
  - Apply byte caps, request timeouts, isolated temp directory cleanup, and short-lived signed downloads.

---

## 7. API Quality & Hardening Checklist

- Zod validation on request bodies (`authRoutes`, `postRoutes`, etc.) and AI structured outputs.
- Uniform RFC 7807 `ProblemDetails` error format via `errorHandler.ts` (no internal stack traces returned to clients).
- Express rate limiting (`standardRateLimiter` 100/min, `authRateLimiter` 15/min).
- Idempotency & atomic job leases in `publishingEngine.ts` + `jobReaper.ts`.
