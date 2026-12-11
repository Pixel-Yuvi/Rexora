# Security Policy

**Project:** Rexora · **Owner:** Rexora · **Last reviewed:** 2026-12-11

Rexora holds social-media access tokens and team content, so security is a design constraint, not a feature. This page explains what protects your data, how to report a problem, and what is **not** yet verified.

The full technical audit is in [`docs/audits/REXORA_COMPLETE_SECURITY_AUDIT.md`](docs/audits/REXORA_COMPLETE_SECURITY_AUDIT.md). Open items are listed in [`docs/audits/REXORA_REMEDIATION_TRACKER.md`](docs/audits/REXORA_REMEDIATION_TRACKER.md).

---

## Reporting a vulnerability

- **Do not** open a public issue for a security problem.
- Use GitHub's [private vulnerability reporting](https://github.com/Pixel-Yuvi/Rexora/security/advisories/new) on this repository.
- Include: what you did, what happened, what you expected, and the smallest steps to repeat it.
- **Never** include a real token, a customer record or another person's data.

**What to expect:** an acknowledgement when the report is read, an assessment of severity, and a fix or a written decision to accept the risk. There is no bug bounty. This is a small project, so no response time is promised.

## Supported versions

| Version | Supported |
|---|---|
| `main` | Yes |
| Older commits | No |

---

## How Rexora protects data

### Sign-in and sessions

| Control | Implementation |
|---|---|
| Identity provider | Supabase Auth |
| Session transport | HTTP-only, `SameSite=Lax`, `Secure` cookie, or a Bearer token for API clients |
| Token check | HS256 signature, expiry, and `aud = authenticated` |
| Legacy demo token | Rejected by middleware and purged from the browser on load |
| Server-side page gate | Workspace routes redirect to `/login` when Supabase is configured |
| Production guard | The server refuses to start in production with a sample JWT secret or sample encryption key |

### Permissions

Five roles: **owner**, **admin**, **editor**, **analyst**, **viewer**. A role is enforced twice:

1. In Express, by `rbacGuard`, against `workspace_members`.
2. In PostgreSQL, by row-level security policies.

The second check is what stops a leaked client token from crossing workspaces. See [`RBAC_AND_PERMISSIONS.md`](RBAC_AND_PERMISSIONS.md).

### Social tokens

- Stored in `encrypted_social_tokens` with AES-256-GCM.
- The encryption key lives only in the server environment (`TOKEN_ENCRYPTION_KEY`).
- The table is reachable only with the service role. `anon` and `authenticated` have no access.
- Tokens are never sent to the browser.

### Database

- 24 tables, all with row-level security enabled.
- Helper functions run as `SECURITY DEFINER` with `search_path = ''` to block search-path injection.
- `auth.uid()` is wrapped in a subquery so the planner can cache the policy plan.

### API

- Zod validation on body, query and parameters.
- RFC 7807 problem responses, so internal stack traces do not leak.
- CORS restricted to known origins; `*` is not allowed.
- Rate limits: 100 requests per minute in general, 15 for authentication.
- 10 MB JSON body cap.
- File uploads use short-lived signed storage URLs.

### Media stays local

The Video Clipper and Voice Studio run in the browser. Your original video and microphone audio are read with the WebCodecs and Web Audio APIs and are not uploaded. Only a file you choose to save to the Media Library leaves the device. See [`DATA_FLOW.md`](DATA_FLOW.md).

### HTTP headers

`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and a `Permissions-Policy` that allows the microphone only for Rexora's own origin.

---

## What is not verified

Honesty matters more than a security badge:

- **Live database policies** were reviewed as SQL, not tested against the deployed database. Two-user cross-tenant tests are not done.
- **OAuth flows** for YouTube, Instagram and Facebook are implemented but were not executed here, because no provider app credentials exist in this repository.
- **Cloudflare** is not in front of any Rexora hostname yet.
- One dependency advisory is open: `zod < 4.6.6` (GHSA-mrhx-c7xc-m3w5). The fix is a breaking major upgrade.

No statement here says Rexora is "100% secure". That claim cannot be made about any system.

---

## Secrets in this repository

- No live credential is committed. This was checked with gitleaks over all 27 commits and every ref, and with detect-secrets over the source tree.
- `.env` files are ignored. Only `.env.example` templates with placeholders are published.
- If you fork this project, use your own credentials and never commit them.

If a credential is ever exposed: rotate it at the provider first, then remove it from the code. Removing it from the latest commit does not revoke it.

---

## Privacy

What Rexora collects and where it goes: [`PRIVACY.md`](PRIVACY.md) and [`DATA_FLOW.md`](DATA_FLOW.md).
