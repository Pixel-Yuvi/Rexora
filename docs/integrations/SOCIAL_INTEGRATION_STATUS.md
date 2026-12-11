# REXORA — Social Platform Integrations Audit (YouTube, Instagram, Facebook)

**Audit Date:** 2026-11-11  
**Components Audited:** `server/src/integrations/core/*`, `server/src/integrations/youtube/*`, `server/src/integrations/instagram/*`, `server/src/integrations/facebook/*`, `server/src/controllers/socialAuthController.ts`, `server/src/services/socialAccountService.ts`, `server/src/config/env.ts`, `src/features/accounts/AccountsPage.tsx`.

---

## 1. Summary Verdict

The integration layer implements clean TypeScript abstractions (`ISocialConnector`, `ConnectorRegistry`, `PLATFORM_CAPABILITY_MATRIX`), strong AES-256-GCM token encryption (`TokenManager`), and HMAC-SHA256 OAuth state verification (`OAuthManager`), **but all three platform connectors (`YouTubeConnector`, `InstagramConnector`, `FacebookConnector`) are 100% mocked/simulated** with zero external HTTP calls to Google or Meta APIs. On the live website (`https://rexora-app.netlify.app/app/summit-agency/accounts`), `AccountsPage.tsx` explicitly displays a **`SIMULATION / DEMO MODE`** banner.

---

## 2. Cryptographic & OAuth Plumbing Audit

| Component | File | Implementation Reality | Gap / Finding |
| :--- | :--- | :--- | :--- |
| **AES-256-GCM Token Vault** | `server/src/integrations/core/tokenManager.ts` (L1–189) | Uses Node `crypto` `aes-256-gcm` with 12-byte random IV (`NIST SP 800-38D`) and 16-byte auth tag formatted as `v1:<iv>:<tag>:<cipher>`. Has conditional Supabase persistence to `encrypted_social_tokens` when `!env.SUPABASE_URL.includes('mock-supabase')`. | Key derives via `env.TOKEN_ENCRYPTION_KEY.padEnd(64, '0').slice(0, 64)` in hex (zero-padding weakens weak/short test secrets). Falls back to in-memory `db.encryptedTokens` in mock mode. |
| **OAuth State Manager** | `server/src/integrations/core/oauthManager.ts` (L1–90+) | Generates `base64url(payloadJSON).base64url(hmacSignature)` using `HMAC-SHA256` with `env.TOKEN_ENCRYPTION_KEY`, random 16-byte nonce, expiration TTL (`15m`), and `crypto.timingSafeEqual` verification. | Signed with `TOKEN_ENCRYPTION_KEY` (reusing encryption key for HMAC signing). Live OAuth callback exchange does not hit Google/Meta token endpoints in connectors. |
| **Environment Config Drift** | `server/src/config/env.ts` vs `ENVIRONMENT.md` | `ENVIRONMENT.md` lists `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `META_APP_ID`, `META_APP_SECRET`. | **`server/src/config/env.ts` omits all YouTube/Google & Meta/Facebook OAuth env variables**; connectors rely on hardcoded constructor defaults/mock credentials. |
| **Capability Matrix & Registry** | `providerInterface.ts`, `connectorRegistry.ts` | Registers `youtube`, `instagram`, `facebook`. Enforces limits (YT 5,000 chars / 256GB / 12h / 9:16 Shorts; IG 2,200 chars / 10 carousel / 100MB video / 8MB image; FB 63,206 chars / 10 attachments). | Backend supports 3 platforms (`youtube`, `instagram`, `facebook`), whereas `ContentStudioPage` / `AccountsPage` UI also shows X (Twitter) & LinkedIn cards/toggles in demo mode. |

---

## 3. Connector-by-Connector Reality Check

| Platform | Connector Class | Validation Logic | `publishPost(...)` Reality | `getAnalytics(...)` Reality |
| :--- | :--- | :--- | :--- | :--- |
| **YouTube** | `YouTubeConnector` (`youtubeConnector.ts` L103–248) | Validates required video attachment, rejects images, checks 256GB / 12h / 60s Shorts & `9:16` constraints, 100-char title, 5,000-char description. | **MOCKED (L174–200):** Explicit comment: `// In a live integration, executes chunked byte transfers to https://www.googleapis.com/upload/youtube/v3/videos`. Generates fake ID `` `yt_vid_${Date.now().toString(36)}` ``. **Zero HTTP requests.** | **MOCKED (L222–245):** Comment `// Simulated deterministic metric distribution for YouTube`. Always returns `views: 14250, impressions: 48900, reach: 39200, engagements: 1680, subscribersGained: 145`. |
| **Instagram** | `InstagramConnector` (`instagramConnector.ts` L101–269) | Validates required media (1–10 items), image ≤8MB, video ≤100MB, aspect ratios (`1:1`, `4:5`, `9:16`, `16:9`), caption ≤2,200 chars. | **MOCKED (L164–226):** Simulates 3-step container lifecycle (`container_ig_${Date.now()}`), sleeps in `pollContainerStatus` (`attempt >= 2 -> 'FINISHED'`), returns fake media ID `` `178414${Date.now()}` ``. **Zero Meta Graph API requests.** | **MOCKED (L247–266):** Always returns `views: 31200, impressions: 48900, reach: 34100, engagements: 3840`. |
| **Facebook** | `FacebookConnector` (`facebookConnector.ts` L101–203) | Allows text or up to 10 attachments, caption ≤63,206 chars. | **MOCKED (L141–160):** Generates fake post ID `` `${account.platformAccountId}_${Date.now()}` ``. **Zero Facebook Graph API requests.** | **MOCKED (L181–200):** Always returns `views: 18400, impressions: 29500, reach: 22800, engagements: 1950`. |
