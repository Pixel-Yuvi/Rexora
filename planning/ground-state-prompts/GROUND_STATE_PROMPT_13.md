# REXORA — GROUND STATE PROMPT 13
## YouTube, Instagram and Facebook Social Platform Connectors & OAuth Management

---

### 1. Objective
Build production-grade API connectors and OAuth2 connection managers for YouTube (Data API v3), Instagram (Instagram Graph API), and Facebook (Pages API). Implement secure OAuth token exchange, AES-256-GCM database token encryption, automated token refresh lifecycles, rate-limit handling with exponential backoff, platform-specific media container formatting (YouTube Shorts, IG Reels, Carousels), and a comprehensive mock connector harness for offline development and continuous integration.

---

### 2. Context
Social media management applications depend on reliable external API integration. Social APIs have strict rate limits, complex token lifetimes (short-lived vs 60-day long-lived tokens), and distinct payload structures. A resilient connector must safely store credentials, gracefully refresh expiring tokens before publishing jobs fire, format media containers to meet platform video codecs and aspect ratios, and handle network flakiness.

---

### 3. Relevant Skills
- `security-and-hardening` (AES-256-GCM token encryption, PKCE OAuth flows, secrets hygiene)
- `api-and-interface-design` (Clean adapter pattern, uniform response interfaces, rate-limit handling)

---

### 4. Implementation Instructions
1. **OAuth2 Connection Lifecycle & Token Encryption:**
   - Client initiate endpoint: `GET /api/v1/auth/social/:platform/connect` generating OAuth state with PKCE code challenge.
   - Callback handler: `GET /api/v1/auth/social/:platform/callback` exchanging authorization code for access and refresh tokens.
   - Token encryption service: Encrypt access and refresh tokens using `AES-256-GCM` before writing to `public.social_accounts`. The encryption key resides in environment variables (`TOKEN_ENCRYPTION_KEY`), never in the database.
   - Token refresh worker: Scans for tokens expiring within 48 hours and executes refresh flows automatically.
2. **YouTube Data API Connector (`server/src/connectors/youtube.ts`):**
   - Resumable video upload pipeline for long-form videos and vertical YouTube Shorts (tagged `#Shorts` with 9:16 aspect ratio).
   - Video metadata setting: title (max 100 chars), description (max 5000 chars), tags, category ID, privacy status (`public`, `unlisted`, `private`).
   - Analytics retrieval: Views, watch time, subscriber delta, comment count.
3. **Instagram Graph API Connector (`server/src/connectors/instagram.ts`):**
   - Media container publishing workflow:
     1. Create media container (`POST /{ig-user-id}/media` with `image_url` or `video_url`, `caption`, `media_type=REELS|CAROUSEL|IMAGE`).
     2. Poll container status until `FINISHED` (handling async video encoding).
     3. Publish container (`POST /{ig-user-id}/media_publish`).
   - Fetch insights: Reach, impressions, engagement, saved posts.
4. **Facebook Pages API Connector (`server/src/connectors/facebook.ts`):**
   - Page feed publish (`POST /{page-id}/feed` or `POST /{page-id}/videos`).
   - Scheduled post support and status verification.
   - Page post metrics: Reactions, shares, comments, post impressions.
5. **Rate-Limit & Error Handling:**
   - Standardize external errors into internal error catalog (`TOKEN_EXPIRED`, `RATE_LIMITED`, `INVALID_ASPECT_RATIO`, `MEDIA_TOO_LARGE`).
   - Implement retry strategy with jittered exponential backoff for transient 5xx or rate-limit responses.
6. **Mock Social Connector Harness (`server/src/connectors/__mocks__/`):**
   - Provide high-fidelity mock connectors simulating upload delays, container encoding states, and platform responses for local development and CI testing.

---

### 5. Dependencies
- Successful completion of Ground State Prompt 12.
- Express backend running with database access in `server/`.
- Valid OAuth client IDs and secrets configured or mocked in `.env`.

---

### 6. Deliverables
1. Connector adapter interfaces in `server/src/connectors/interfaces.ts`.
2. YouTube, Instagram, and Facebook connector implementations.
3. AES-256-GCM token encryption and decryption utilities.
4. OAuth callback endpoints in `server/src/routes/socialAuthRoutes.ts`.
5. Mock connector suite and automated unit tests in `server/src/__tests__/connectors.test.ts`.
6. Updated `planning/EXECUTION_TRACKER.md`.

---

### 7. Acceptance Criteria
- [ ] OAuth tokens encrypted at rest using AES-256-GCM (plaintext tokens never stored).
- [ ] Automated token refresh logic successfully renews expiring tokens.
- [ ] Connectors validate media aspect ratios and lengths before initiating platform uploads.
- [ ] Rate-limit headers inspected and respected with backoff retries.
- [ ] 100% of connector unit tests pass against the mock harness.

---

### 8. Verification Commands
```bash
# Run connector test suite
cd server
npm test -- -t "Connectors"
```

---

### 9. Expected Test Evidence
- Unit test logs showing successful mocked upload to YouTube, container polling on Instagram, and post publishing on Facebook.
- Cryptographic test confirming ciphertext cannot be decrypted without the secret key.

---

### 10. Failure Conditions
- Committing real client secrets or test tokens to Git.
- Failing to handle Instagram's asynchronous container encoding, leading to immediate publication timeouts.
- Storing unencrypted access tokens in database tables.

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`feat(connectors): implement youtube, instagram and facebook api connectors with aes-256 encryption`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 14.
