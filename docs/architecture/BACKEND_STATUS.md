# REXORA — Backend API & Endpoint Audit (`server/`)

**Audit Date:** 2026-11-11  
**Framework & Runtime (`server/package.json`):** Node.js ESM (`NodeNext`), Express `^4.21.2`, TypeScript `^5.7.3`, Zod `^3.24.2`, `@supabase/supabase-js` `^2.49.1`, `jsonwebtoken` `^9.0.2`, `bcryptjs` `^2.4.3`, `helmet` `^8.0.0`, `express-rate-limit` `^7.5.0`, `serverless-http` `^4.0.0`.  
**Deployment Wrapper:** `netlify/functions/api.ts` exports `serverless(createApp())`.

---

## 1. Middleware Pipeline (`server/src/app/createApp.ts`)

1. `helmet(...)` (CSP disabled unless `NODE_ENV === 'production'`, `crossOriginEmbedderPolicy: false`).
2. `cors(...)` with `allowedOrigins` whitelist (`credentials: true`, allowed headers `Content-Type`, `Authorization`, `X-Workspace-ID`, `X-Correlation-ID`).
3. `express.json({ limit: '10mb' })` & `express.urlencoded({ extended: true, limit: '10mb' })`.
4. `requestLogger` (correlation ID & structured JSON logging).
5. Health & readiness mounted at **both** root (`/health`, `/ready`) and `/api` (`/api/health`, `/api/ready`).
6. `/api/v1` protected by `standardRateLimiter` + `v1Router`.
7. Unmatched route `NotFoundError` (`404`) + centralized RFC 7807 `errorHandler` (`application/problem+json`).

---

## 2. Complete Endpoint Inventory & Persistence Audit

### A. System Probes (`server/src/routes/healthRoutes.ts` -> `healthController.ts`)
| Method & Path | Auth | Behavior | Real Backing vs Defect |
| :--- | :--- | :--- | :--- |
| `GET /health`, `GET /api/health` | Public | Returns `{ status: 'ok', service: 'rexora-api', uptimeSeconds, timestamp }` | **Working.** Verified HTTP `200` in live Netlify edge logs (`GET /api/health`). |
| `GET /ready`, `GET /api/ready` | Public | Returns `{ status: 'ready', database: 'connected', storage: 'ready' }` | **Hardcoded Lie.** Performs **zero** DB or Supabase Storage connectivity checks. Verified HTTP `200` on Netlify despite zero DB connection. |

### B. Authentication (`server/src/routes/authRoutes.ts` -> `authController.ts`)
| Method & Path | Middlewares | Backing Service (`authService.ts`) | Status & Gaps |
| :--- | :--- | :--- | :--- |
| `POST /api/v1/auth/sign-in` | `authRateLimiter`, Zod (`email`, `password` min 6) | Checks in-memory array of **4 static users** against `DEFAULT_PASSWORD_HASH = bcrypt.hashSync('password123', 10)` | **Hardcoded Demo Users.** Never calls Supabase Auth GoTrue. |
| `POST /api/v1/auth/sign-up` | `authRateLimiter`, Zod (`email`, `password` min 8, `fullName`) | Appends to in-memory `users` array (`authService.ts`) | **In-Memory Only.** Lost on serverless cold start; doesn't persist to `profiles` or Supabase Auth. |
| `GET /api/v1/auth/me` | `authMiddleware` | Looks up `req.user.id` in memory or returns token payload | Works for JWT claims; returns `401` without Bearer token. |

### C. Workspaces (`server/src/routes/workspaceRoutes.ts` -> `workspaceController.ts`)
| Method & Path | Middlewares | Backing (`workspaceService.ts`) | Status & Gaps |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/workspaces` | `authMiddleware` | Filters `db.members` & `db.workspaces` in RAM | Verified HTTP `401` unauthenticated in live Netlify logs. In-memory only. |
| `POST /api/v1/workspaces` | `authMiddleware`, Zod (`name`, `slug`) | Pushes to in-memory `db.workspaces` & `db.members` | Volatile RAM; does not create `workspace_settings` row. |
| `GET /api/v1/workspaces/:id` | `authMiddleware`, `requireRole` (all 5 roles) | Reads `db.workspaces` | Validates `:id` in `rbacGuard.ts`. |
| `GET /api/v1/workspaces/:id/members` | `authMiddleware`, `requireRole` (all 5 roles) | Reads `db.members` | **Hardcoded PII Fake Data (`workspaceService.ts` L74–75):** `email` is `'owner@example.com'` or `'team@rexora.io'`. Note: `updateMemberRole` (`L79–86`) has **no Express route**. |

### D. Invitations (`server/src/routes/invitationRoutes.ts` -> `invitationController.ts`)
| Method & Path | Middlewares | Backing (`invitationService.ts`) | Status & Gaps |
| :--- | :--- | :--- | :--- |
| `POST /api/v1/invitations` | `authMiddleware`, `requireRole(['owner','admin'])`, Zod | Creates 32-byte random token, stores SHA-256 hash in `db.invitations` (7d TTL) | In-memory only; good crypto hashing pattern, no DB persistence or email delivery. |
| `GET /api/v1/invitations/verify` | Public | Validates SHA-256 hash & expiry in `db.invitations` | In-memory only. |
| `POST /api/v1/invitations/accept` | `authMiddleware`, Zod (`token`) | Calls `acceptInvitation(token, req.user.id)` | **Security Flaw:** Grants membership to `req.user.id` **without checking whether `req.user.email` matches `invitation.email`**. |
| `DELETE /api/v1/invitations/:id` | `authMiddleware`, `requireRole(['owner','admin'])` | Revokes by `id` + `getWorkspaceId(req)` | `rbacGuard` uses header/query rather than verifying `:id` ownership prior to guard; in-memory only. |

### E. Posts (`server/src/routes/postRoutes.ts` -> `postController.ts`)
| Method & Path | Middlewares | Backing (`postService.ts` / `publishingEngine.ts`) | Status & Gaps |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/posts` | `authMiddleware`, `requireRole` (all 5) | Filters `db.posts`, keyset cursor pagination | Well-structured pagination on in-memory `db.posts`. |
| `GET /api/v1/posts/:id` | `authMiddleware`, `requireRole` (all 5) | Reads `db.posts` (`rbacGuard` checks `:id` workspace match) | Strong BOLA check against `X-Workspace-ID` header on `:id`. |
| `POST /api/v1/posts` | `authMiddleware`, `requireRole(['owner','admin','editor'])`, Zod | Pushes to `db.posts` | In-memory only; zero Postgres writes. |
| `PATCH /api/v1/posts/:id` | `authMiddleware`, `requireRole(['owner','admin','editor'])`, Zod | Mutates `db.posts` | In-memory only. |
| `DELETE /api/v1/posts/:id` | `authMiddleware`, `requireRole(['owner','admin'])` | Splices `db.posts` | In-memory only. |
| `POST /api/v1/posts/:id/approve` | `authMiddleware`, `requireRole(['owner','admin'])` | Updates `db.posts` status | In-memory only. |
| `POST /api/v1/posts/:id/reject` | `authMiddleware`, `requireRole(['owner','admin'])`, Zod (`reason`) | Updates `db.posts` status | In-memory only. |
| `POST /api/v1/posts/:id/publish-now` | `authMiddleware`, `requireRole(['owner','admin','editor'])` | Dispatches via `publishingEngine` | Calls mocked YouTube/IG/FB connectors; no real social upload. |

### F. Analytics (`server/src/routes/analyticsRoutes.ts` -> `analyticsController.ts`)
| Method & Path | Middlewares | Backing | Status & Gaps |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/analytics/summary` | `authMiddleware`, `requireRole` (all 5) | `analyticsService.getSummary(_workspaceId)` | **Hardcoded Fake Numbers** (`84320`, `142580`, `12840`, `4.9`, `480`), ignores workspace. |
| `GET /api/v1/analytics/trends` | `authMiddleware`, `requireRole` (all 5) | `analyticsService.getTrends(_workspaceId, days)` | **Synthetic Sine/Random Math** (`Math.sin(i)`, `Math.random()`). |
| `GET /api/v1/analytics/breakdown` | `authMiddleware`, `requireRole` (all 5) | `analyticsService.getPlatformBreakdown(_workspaceId)` | **Hardcoded Static Shares** (`youtube: 48`, `instagram: 36`, `facebook: 16`). |
| `GET /api/v1/analytics/leaderboard` | `authMiddleware`, `requireRole` (all 5) | `analyticsAggregator.getTopPerformingPosts()` | Reads in-memory `db.posts` / `db.analyticsMetrics`. |
| `POST /api/v1/analytics/sync` | `authMiddleware`, `requireRole(['owner','admin','editor','analyst'])` | `analyticsAggregator.syncWorkspaceMetrics()` | Queries mocked connectors (`getAnalytics` static fixtures) into `db.analyticsMetrics`. |

### G. Media, Social OAuth, Comments, Notifications & Chat (`v1Router.ts`)
| Module | Mounted Paths | Backing & Critical Findings |
| :--- | :--- | :--- |
| **Media** (`mediaRoutes.ts`) | `GET /api/v1/media`, `POST /upload-url`, `POST /confirm` | Blocks `..` and `\` path traversal, enforces workspace prefix (`workspaces/${workspaceId}/`), validates MIME/size, calls `supabaseStorage.createPresignedUploadUrl`. **Gap:** `confirmUpload` saves metadata ONLY into `db.media` array, not Postgres `media_assets`. |
| **Social Auth** (`socialAuthRoutes.ts`) | `GET /auth/social/:platform/connect`, `GET /callback`, `GET /social/accounts`, `DELETE /social/accounts/:id`, `POST /social/accounts/:id/refresh` | Uses `OAuthManager` (HMAC state) & `TokenManager` (AES-256-GCM + conditional Supabase `encrypted_social_tokens` upsert). **CRITICAL IDOR:** `POST /social/accounts/:id/refresh` calls `socialAccountService.refreshAccountToken(id)` with **no `workspaceId` check**, and `rbacGuard` ignores `:id` for `/social/accounts`. |
| **Comments** (`commentRoutes.ts`) | `GET/POST /posts/:postId/comments`, `DELETE /posts/:postId/comments/:commentId` | Uses `:postId` so `rbacGuard` falls back to `X-Workspace-ID` header instead of resolving post's owning workspace (`commentService` later filters `db.posts` by `postId && workspaceId`). |
| **Notifications** (`notificationRoutes.ts`) | `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/read-all` | Operates on in-memory `db.notifications`. |
| **Chat** (`chatRoutes.ts`) | `GET/POST /chat/channels`, `GET/POST /chat/channels/:channelId/messages` | Operates on in-memory `db.chatChannels`/`db.chatMessages`. **Security Flaw:** `chatService` never checks `isPrivate` membership, exposing private channels to all workspace members. |

---

## 3. Summary of Missing Backend Endpoints vs Schema/Frontend

- No endpoints exist for `tasks`, `media_folders`, `activity_logs`, `workspace_settings` (`GET`/`PATCH`), `post_versions`, or `PATCH /workspaces/:id/members/:memberId` (even though `workspaceService.updateMemberRole` exists).
- On Netlify serverless functions, `InMemoryDatabase` state resets on every cold container instance, making mutations non-durable in production.
