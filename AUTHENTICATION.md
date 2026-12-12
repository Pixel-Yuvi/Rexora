# Authentication

## How a session works

I use **Supabase Auth** as the identity provider. The browser holds a session cookie, and the API checks a JWT on every protected request. Rexora keeps no password store of its own.

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant X as Express API
  participant S as Supabase Auth
  B->>N: POST /api/v1/auth/sign-in
  N->>X: forward
  X->>S: signInWithPassword
  S-->>X: access + refresh token
  X-->>B: Set-Cookie (HttpOnly, SameSite=Lax, Secure)
  B->>N: GET /app/:workspace/*
  N->>X: GET /auth/session with cookie
  X->>X: jwt.verify(HS256, SUPABASE_JWT_SECRET)
  X-->>N: user + membership + accessStatus
```

## The tokens

| Item | Detail |
|---|---|
| Transport | HTTP-only cookie `rexora_sb_access_token`, or `Authorization: Bearer` for API clients |
| Refresh | HTTP-only cookie `rexora_sb_refresh_token`, rotated each time it is used |
| Algorithm | HS256, signed with `SUPABASE_JWT_SECRET` |
| Claims checked | `sub` present, `aud` includes `authenticated`, signature valid, not expired |
| Issuer | Checked when it is present |
| Browser storage | Never in `localStorage` |

The old demo value `demo-token-active-session` is rejected by the middleware and cleared by the client on load.

## The page gate

`src/app/app/[workspaceSlug]/layout.tsx` runs on the server. When `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set, a request with no session cookie goes to `/login`. With no credentials, the app opens the labelled demo workspace instead.

## Ways to sign in

| Provider | Flow | Notes |
|---|---|---|
| Email and password | Supabase Auth | Password reset by email |
| Magic link | Supabase Auth | Optional |
| Google | Supabase OAuth, or direct OAuth for YouTube scopes | Direct mode is needed for YouTube upload |
| GitHub | Supabase OAuth | Sign-in only |
| Six-digit code | TOTP on the server | Only after you turn two-factor on in the app |

Two-factor detail: `POST /api/v1/auth/2fa/setup` returns a secret, an `otpauth://` URI and ten recovery codes. `POST /api/v1/auth/2fa/verify` turns it on with a valid code. From then on, a password sign-in returns `twoFactorRequired`, and `POST /api/v1/auth/2fa/challenge` completes the login with a code or a recovery code. `POST /api/v1/auth/2fa/disable` turns it off and needs a code unless the server has no Supabase project.

The records live in memory today. A restart clears them, and a second instance would not see them. Moving them to Postgres is on the [roadmap](ROADMAP.md).

## Connecting a social account is a different flow

Signing in with Google does not give Rexora the right to upload to YouTube. Connecting a channel is separate:

1. Rexora creates a `state` value and a PKCE challenge.
2. You approve the scopes at the provider.
3. The provider returns a code to `/api/v1/auth/social/:platform/callback`.
4. Rexora checks `state`, exchanges the code, and encrypts the token with AES-256-GCM.
5. The encrypted token is written to `encrypted_social_tokens`, which the browser cannot read.

Access rules are in [`RBAC_AND_PERMISSIONS.md`](RBAC_AND_PERMISSIONS.md). Provider detail is in [`docs/official/PLATFORM_API_DOCUMENTATION.md`](docs/official/PLATFORM_API_DOCUMENTATION.md).

## The production guard

`server/src/config/env.ts` refuses to start when `NODE_ENV=production` and either of these is true:

- `SUPABASE_JWT_SECRET` is missing, is the sample value, or is shorter than 32 characters.
- `TOKEN_ENCRYPTION_KEY` is missing or is still the sample value.

A silent misconfiguration becomes a failed deploy, which is what I want.

## Rate limits

| Route group | Limit |
|---|---|
| Authentication | 15 requests per minute per IP |
| Everything else | 100 requests per minute per IP |

The counter lives in the process. A multi-instance deployment needs a shared store.

## What is still missing

- Device management and "sign out everywhere".
- A list of your active sessions.
- A data export endpoint.
- A worker that completes an account deletion at the date it was scheduled for. The request and the cancel step exist, and both are kept in memory.

## What a failure looks like

| Situation | Result |
|---|---|
| No token | `401` with a problem response |
| Bad signature | `401` |
| Wrong audience | `401` |
| Expired token | `401`; the client tries the refresh cookie |
| Valid token, no membership | `403` from `rbacGuard` |
| Valid token, membership still pending | Only the pending-approval screen renders |
| Valid token, two-factor on, no code yet | `200` with `twoFactorRequired: true`, and no session cookie |
