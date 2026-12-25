# Rexora — Prioritized Security Audit

**Audit Date:** 2026-12-25  
**Scope:** Static source audit of `src/`, `server/src/`, `supabase/migrations/`, and deployment config (`next.config.mjs`, `vercel.json`).  
**Note:** Existing comprehensive audit history remains in `docs/audits/` and `docs/security/`. This document tracks the **current actionable findings** against HEAD `b60a475`.

---

## 1. Priority Findings Matrix

| ID | Severity | Area | Finding & Evidence | Remediation / Status |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-NEW-01** | **HIGH** | AI Privacy / Egress | `server/src/services/aiAssistantService.ts:199` sends customer prompts & `contextCaption` drafts to unauthenticated `https://api.kilo.ai/api/gateway/chat/completions` when `NODE_ENV !== 'test'` (no API key, no opt-in, no DPA). | **FIXING NOW (Phase 4):** Remove `api.kilo.ai` lane completely; restrict live calls strictly to explicitly configured `OFM_BASE_URL`+`OFM_API_KEY` or owner/admin `BEICHEN_API_KEY`; add Zod output validation. |
| **SEC-NEW-02** | **HIGH** | Auth / Social Integrity | `server/src/integrations/instagram/instagramConnector.ts:62,93` and `facebookConnector.ts:60,91` still synthesize fake `IGQV_*`/`EAAB_*` OAuth tokens and mock account profiles inside `exchangeCode()`/`refreshToken()` even though `publishPost` throws `501`. | **FIXING NOW (Phase 4):** Fail closed with `SocialIntegrationError` (`501 PROVIDER_CREDENTIALS_MISSING`) until real Meta Graph transport + credentials are wired. |
| **SEC-NEW-03** | **MEDIUM** | Profile / Theme Integrity | `server/src/routes/authRoutes.ts:66` and `supabase/migrations/20261110000001_core_schema.sql:29` restrict `preferred_theme` to `('dark','light','system')`, rejecting `'luxury'` and `'amoled'` themes offered by UI. | **FIXING NOW (Phase 4):** Expand Zod enum in `authRoutes.ts` and `AuthProvider.tsx`, add local migration `20261225000014_profile_theme_and_preferences.sql`. |
| **SEC-NEW-04** | **MEDIUM** | Profile Persistence & XSS Surface | `src/lib/profile-customization.tsx` stores profile display name/avatar purely in `localStorage` instead of `PATCH /api/v1/auth/profile`. When wiring `avatarUrl` persistence, arbitrary `javascript:`/`data:` URLs must be rejected. | **FIXING NOW (Phase 3/4):** Wire authenticated edits to `PATCH /api/v1/auth/profile` and restrict `avatarUrl` strictly to `https://` (or `http://` in dev) and same-origin `/` paths in backend Zod schema + UI rendering. |
| **SEC-NEW-05** | **MEDIUM** | Serverless Scheduler Reliability | `server/src/scheduler/schedulerWorker.ts` relies on `setInterval(30000)`, which does not execute in Vercel/Netlify serverless functions. | **DOCUMENTED / PLANNED:** Add `CRON_SECRET`-authenticated `POST /api/v1/internal/scheduler/tick` endpoint wired to Vercel Cron or Supabase `pg_cron` before production launch. |
| **SEC-NEW-06** | **MEDIUM** | CSP Broad Directives | `next.config.mjs:50-51` permits `img-src 'self' data: https: blob:` and `media-src 'self' data: https: blob:` plus `'unsafe-inline'` in `script-src` (required currently for inline `themeBootstrapScript`). | **DOCUMENTED / DEFERRED:** Migrate inline bootstrap script to nonce-based CSP and tighten `img-src` / `connect-src` allowlists once Supabase/CDN domains are finalized. |
| **SEC-NEW-07** | **LOW** | Secret Defaults (Non-Prod) | `server/src/config/env.ts:34-36` defaults `TOKEN_ENCRYPTION_KEY` to `0123456789abcdef...` in dev/test. Production startup **correctly throws** if unset or starting with default prefix (`env.ts:87-94`). | Verified safe in production; keep unique secret requirement in deployment checklist. |
| **SEC-NEW-08** | **FUTURE GATE** | URL Video Clipping SSRF | Planned URL-based clipping endpoint does **not** exist yet. Arbitrary server-side URL fetching creates severe SSRF / cloud-metadata / DNS-rebinding risk if built naively. | **Design gate documented** in `REXORA_BACKEND_ARCHITECTURE.md §6`: HTTPS-only, DNS IP denylist (loopback, RFC1918, link-local, `169.254.169.254`), hop re-validation, size/time caps, no DRM bypass. |

---

## 2. Previously Fixed Security Controls (Verified Present in Source)

- **CRIT-01 (Owner Escalation):** `20261215000012_phase_f_security_hardening.sql` drops `resolve_my_workspace_access(TEXT)` and removes caller-supplied owner email escalation.
- **CRIT-02 / NEW-02 (2FA & Primary Auth):** `authMiddleware.ts` enforces TOTP verification marker (`mfa-ok:<sha256>`) for external Supabase tokens when 2FA is enabled.
- **NEW-03 / SEC-AUDIT-02 (Token Separation & Revocation):** `authMiddleware.ts:206-247` rejects `refresh` and `2fa_challenge` tokens on API routes, checks `jti` + SHA-256 revocation + `sessionEpoch`.
- **CSRF Double-Submit:** `authMiddleware.ts:154-174` validates `X-CSRF-Token` or trusted `Origin`/`Referer` for cookie-authenticated mutations.
- **Media Storage Traversal / MIME Guard:** `mediaService.ts:31-67` blocks `..` / `\`, verifies workspace + folder regex (with `escapeRegExp`), and compares declared MIME against uploaded storage object metadata.
- **Security Headers:** `createApp.ts` uses `helmet` with strict `default-src 'none'` on JSON API responses, HSTS preload, `X-Frame-Options: DENY`.

---

## 3. External / Live-Environment Verification Still Required (`BLOCKED`)

1. Apply and verify Supabase migrations `01..14` on a real staging Supabase project (confirm RLS isolation with two real test user JWTs).
2. Configure `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWT_SECRET`, `TOKEN_ENCRYPTION_KEY`, `OAUTH_STATE_SECRET`, `PUBLIC_APP_URL`.
3. Configure `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` to execute live YouTube OAuth + upload + revoke verification.
4. Run `npm audit` / Dependabot triage and confirm production branch protection + secret scanning on GitHub.
