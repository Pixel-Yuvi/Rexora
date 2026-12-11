# REXORA — Phase A Security Review

**Review Date:** 2026-12-06  
**Repository:** `C:\Users\Yuvraj\Desktop\Project\Rexora` (`main`, HEAD `b12c4f8`)  
**Scope:** Phase A3 Security Headers Parity & Phase A6 `/api/v1/ai/free-agent` Endpoint Hardening + Independent Code Review Findings (`c590d8f7-90f9-40ec-aa8b-b15b225537bb`)  

---

## 1. Security Headers Verification (Phase A3)

### Implemented Changes
1. **Next.js SSR Response Headers ([`next.config.mjs`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/next.config.mjs)):**
   - Added `async headers()` applying security headers on `/:path*` so dynamic SSR pages (`/login`, `/app/[workspaceSlug]/*`, `/pending-approval`, `/auth/callback`) receive identical defense-in-depth headers alongside static CDN routes:
     - `X-Frame-Options: DENY`
     - `X-Content-Type-Options: nosniff`
     - `X-XSS-Protection: 1; mode=block`
     - `Referrer-Policy: strict-origin-when-cross-origin`
     - `Permissions-Policy`
     - `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
     - `Content-Security-Policy` aligned with [`netlify.toml`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/netlify.toml)
2. **Netlify Static Header Alignment ([`public/_headers`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/public/_headers)):**
   - Aligned `wss://*.supabase.co` and `'unsafe-inline'` script-src rules to match Next.js hydration and realtime requirements consistently.
3. **Express API Security Headers ([`server/src/app/createApp.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/app/createApp.ts)):**
   - Configured `helmet()` with explicit `xFrameOptions: { action: 'deny' }`, `referrerPolicy: { policy: 'strict-origin-when-cross-origin' }`, and `strictTransportSecurity`.
4. **Automated Browser & Header Tests ([`e2e/security-headers.spec.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/e2e/security-headers.spec.ts)):**
   - Verified `/login`, `/`, `/rexora-promo.html`, and `/api/health` header presence across Desktop & Mobile Chrome inside the Playwright suite (`48 passed, 2 skipped` total in `task-8269`).

---

## 2. AI Endpoint Hardening (`/api/v1/ai/free-agent` — Phase A6)

### Threat Model & Fixes Applied
1. **Reverse-Proxy IP Attribution (`trust proxy: 1`):**
   - Configured `app.set('trust proxy', 1)` in [`server/src/app/createApp.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/app/createApp.ts) so rate-limiting extracts the proxy-appended client IP rather than collapsing all Netlify/CDN traffic into one IP bucket.
2. **Dedicated Tight Rate Limiting (`freeAiRateLimiter`):**
   - Added `freeAiRateLimiter` (`10` requests per `60s` window, error code `FREE_AI_RATE_LIMIT_EXCEEDED`) in [`server/src/middlewares/rateLimiter.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/middlewares/rateLimiter.ts) and mounted it on `/api/v1/ai/free-agent` in [`server/src/routes/aiRoutes.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/routes/aiRoutes.ts).
3. **Input Validation & Bounds:**
   - Tightened Zod validation in [`server/src/routes/aiRoutes.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/routes/aiRoutes.ts): trimmed/bounded `prompt` (`2..1000` chars), `contextCaption` (`<= 2000` chars), and deduplicated/bounded `aiAssistSchema` (`trim()`, unique `.max(3)` `targetPlatforms`).
4. **Output Hygiene:**
   - Added `sanitizePlainTextOutput(raw, 2000)` in [`server/src/services/aiAssistantService.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/services/aiAssistantService.ts) to strip ASCII control characters before returning model responses as JSON.
5. **Automated Test Verification:**
   - [`server/src/__tests__/security.hardening.test.ts`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/server/src/__tests__/security.hardening.test.ts) (`FREE-AI-01`) verifies `400` validation rejections, response security headers, and `429 FREE_AI_RATE_LIMIT_EXCEEDED` burst enforcement under Jest (`74/74` passing).

---

## 3. Residual Security Limitations & Phase B/C Backlog

Identified by Phase A inspection and independent code review (`c590d8f7-90f9-40ec-aa8b-b15b225537bb`) — preserved transparently rather than hidden:

| Finding | Severity | Status / Scope | Mitigation Path (Phase B/C) |
| :--- | :---: | :--- | :--- |
| **Per-isolate `MemoryStore` rate-limiting** (`freeAiRateLimiter`, `authRateLimiter`, `standardRateLimiter`) | High | Architectural limit of serverless Functions | Replace in-memory `express-rate-limit` store with shared Redis / Upstash store. |
| **Public `/api/v1/ai/free-agent` unauthenticated quota abuse risk** | Medium | Intentional no-login UX with per-isolate 10 req/min limit | Add Cloudflare Turnstile verification (`turnstile-spin`) + shared edge/Redis rate quotas before monetization. |
| **`trust proxy: 1` header trust outside Netlify edge** | Medium | Safe behind Netlify single-hop CDN; spoofing risk if deployed behind arbitrary reverse proxies directly | Bind Express standalone server to loopback/trusted CIDR or validate edge proxy secrets outside Netlify. |
| **`'unsafe-inline'` in SSR CSP** | Low-Medium | Retained in `next.config.mjs` for Next.js 15 script/style hydration | Migrate to nonce-based CSP middleware in Next.js Phase B/C hardening. |
| **`tokenManager.saveEncryptedTokens` omits `token_expires_at` SQL update** | Low-Medium | Observed during Phase A2 review on connector refresh | Update `social_accounts.token_expires_at` alongside encrypted tokens during OAuth refresh in Phase B. |
