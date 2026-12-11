# Authentication

## 1. Overview

Rexora uses **Supabase Auth** as the identity provider. The browser holds a session cookie; the API verifies a JWT on every protected request. There is no separate password store in Rexora itself.

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant X as Express API
  participant S as Supabase Auth
  B->>N: POST /api/v1/auth/signin
  N->>X: forward
  X->>S: signInWithPassword
  S-->>X: access + refresh token
  X-->>B: Set-Cookie (HttpOnly, SameSite=Lax, Secure)
  B->>N: GET /app/:workspace/*
  N->>X: GET /auth/session with cookie
  X->>X: jwt.verify(HS256, SUPABASE_JWT_SECRET)
  X-->>N: user + membership + accessStatus
```

## 2. Tokens

| Item | Detail |
|---|---|
| Transport | HTTP-only cookie `rexora_sb_access_token`, or `Authorization: Bearer` for API clients |
| Refresh | HTTP-only cookie `rexora_sb_refresh_token`, rotated on use |
| Algorithm | HS256, signed with `SUPABASE_JWT_SECRET` |
| Claims checked | `sub` present, `aud` includes `authenticated`, signature valid, not expired |
| Issuer | Checked when present |
| Storage in browser | Never in `localStorage` |

The legacy value `demo-token-active-session` is rejected by the middleware and purged by the client on load.

## 3. Server-side page gate

`src/app/app/[workspaceSlug]/layout.tsx` runs on the server. When `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set, a request without a session cookie is redirected to `/login`. Without credentials the app is the labelled demo workspace.

## 4. Providers

| Provider | Flow | Notes |
|---|---|---|
| Email and password | Supabase Auth | Password reset by email |
| Magic link | Supabase Auth | Optional |
| Google | Supabase OAuth, or direct OAuth for YouTube scopes | Direct mode is needed for YouTube upload |
| GitHub | Supabase OAuth | Sign-in only |

## 5. Social account OAuth (separate from sign-in)

Connecting YouTube, Instagram or Facebook is a different flow from signing in.

1. Rexora creates a `state` value and a PKCE challenge.
2. The user approves scopes at the provider.
3. The provider returns a code to `/api/v1/auth/social/:platform/callback`.
4. Rexora verifies `state`, exchanges the code, and encrypts the token with AES-256-GCM.
5. The encrypted token is written to `encrypted_social_tokens`, which the client cannot read.

Access rules: [`RBAC_AND_PERMISSIONS.md`](RBAC_AND_PERMISSIONS.md). Provider detail: [`docs/official/PLATFORM_API_DOCUMENTATION.md`](docs/official/PLATFORM_API_DOCUMENTATION.md).

## 6. Production guard

`server/src/config/env.ts` refuses to start when `NODE_ENV=production` and:

- `SUPABASE_JWT_SECRET` is missing, is the sample value, or is shorter than 32 characters, or
- `TOKEN_ENCRYPTION_KEY` is missing or still the sample value.

This turns a silent misconfiguration into a failed deploy.

## 7. Rate limits

| Route group | Limit |
|---|---|
| Authentication | 15 requests per minute per IP |
| Everything else | 100 requests per minute per IP |

The counter is in-process. A multi-instance deployment needs a shared store.

## 8. What is not implemented

- Multi-factor authentication in Rexora's own UI. Supabase supports it; Rexora does not surface it yet.
- Device management and "sign out everywhere".
- Self-service account deletion.
- Session listing for the user.

## 9. Failure behaviour

| Situation | Result |
|---|---|
| No token | `401` with a problem response |
| Bad signature | `401` |
| Wrong audience | `401` |
| Expired token | `401`; the client tries the refresh cookie |
| Valid token, no membership | `403` from `rbacGuard` |
| Valid token, pending membership | Only the pending-approval screen renders |
