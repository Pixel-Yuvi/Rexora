# Security

**Last reviewed:** 2026-12-12

Rexora holds social access tokens and team content, so I treat security as a design constraint rather than a feature. This page says what protects your data, how to report a problem, and what I have **not** verified.

The full audit is in [`docs/audits/REXORA_COMPLETE_SECURITY_AUDIT.md`](docs/audits/REXORA_COMPLETE_SECURITY_AUDIT.md). The open items are in [`docs/audits/REXORA_REMEDIATION_TRACKER.md`](docs/audits/REXORA_REMEDIATION_TRACKER.md).

## Report a problem

- Do not open a public issue for a security problem.
- Use GitHub's [private vulnerability reporting](https://github.com/Pixel-Yuvi/Rexora/security/advisories/new).
- Tell me what you did, what happened, what you expected, and the smallest steps to repeat it.
- Never include a real token, a customer record or another person's data.

What to expect: an acknowledgement when I read the report, an assessment of severity, and either a fix or a written decision to accept the risk. There is no bug bounty, and I do not promise a response time.

## Supported versions

| Version | Supported |
|---|---|
| `main` | Yes |
| Older commits | No |

## How I protect data

### Sign-in and sessions

| Control | Implementation |
|---|---|
| Identity provider | Supabase Auth |
| Session transport | HTTP-only, `SameSite=Lax`, `Secure` cookie, or a Bearer token for API clients |
| Token check | HS256 signature, expiry, and `aud = authenticated` |
| Legacy demo token | Rejected by middleware and cleared in the browser on load |
| Server-side page gate | Workspace routes redirect to `/login` when Supabase is configured |
| Production guard | The server refuses to start in production with a sample JWT secret or a sample encryption key |
| Two-factor | TOTP with recovery codes. The record is in memory today, not in Postgres |

### Permissions

Five roles: **owner**, **admin**, **editor**, **analyst**, **viewer**. Each role is checked twice:

1. In Express, by `rbacGuard`, against `workspace_members`.
2. In PostgreSQL, by row-level security policies.

The second check is what stops a leaked client token from reaching another workspace. See [`RBAC_AND_PERMISSIONS.md`](RBAC_AND_PERMISSIONS.md).

### Social tokens

- Stored in `encrypted_social_tokens` with AES-256-GCM.
- The key lives only in the server environment, as `TOKEN_ENCRYPTION_KEY`.
- The table is reachable only with the service role. `anon` and `authenticated` have no access.
- Tokens are never sent to the browser.

### Database

- 24 tables, all with row-level security enabled.
- Helper functions run as `SECURITY DEFINER` with `search_path = ''`, which blocks search-path injection.
- `auth.uid()` is wrapped in a subquery so the planner can cache the policy plan.

### API

- Zod validation on body, query and parameters.
- RFC 7807 problem responses, so internal stack traces do not leak.
- CORS restricted to known origins. `*` is not allowed.
- Rate limits of 100 requests per minute in general, and 15 for authentication.
- A 10 MB JSON body cap.
- File uploads use short-lived signed storage URLs.

### Media stays local

The Video Clipper and Voice Studio run in the browser. Your video and microphone audio are read with WebCodecs and the Web Audio API, and are not uploaded. Only a file you choose to save to the Media Library leaves the device. See [`DATA_FLOW.md`](DATA_FLOW.md).

### HTTP headers

`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and a `Permissions-Policy` that allows the microphone only for Rexora's own origin.

## What I have not verified

- **Live database policies** were reviewed as SQL, not tested against the deployed database. The two-user cross-tenant test is not done.
- **OAuth flows** for YouTube, Instagram and Facebook are written but were never run here, because this repository has no provider app credentials.
- **Cloudflare** is not in front of any Rexora hostname yet.
- **Two-factor and account-deletion records** live in memory. A restart clears them, and two instances would disagree.

No page here claims Rexora is "100% secure". Nobody can make that claim about any system.

## Secrets in this repository

- No live credential is committed. I checked this with gitleaks over the full history and every ref, and with detect-secrets over the source tree.
- `.env` files are ignored. Only `.env.example` templates with placeholders are published.
- If you fork this, use your own credentials and never commit them.

If a credential is exposed: rotate it at the provider first, then remove it from the code. Deleting the line from the latest commit does not revoke anything.

On dependency advisories: the `zod` advisory GHSA-mrhx-c7xc-m3w5 is closed by the upgrade to zod 4.6.6 in `200b0e4`, which moved `npm --prefix server audit` from 20 findings to 19. The remaining 19 are lower severity and are listed in the tracker.

## Privacy

What Rexora collects and where it goes: [`PRIVACY.md`](PRIVACY.md) and [`DATA_FLOW.md`](DATA_FLOW.md).
