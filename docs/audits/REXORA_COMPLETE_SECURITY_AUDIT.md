# REXORA — Complete Security Audit

**Date:** 2026-12-11
**Repository state audited:** `main` after the public-exposure cleanup
**Method:** static source inspection, database migration review, live HTTP checks, dependency audit, secret scanning. No production data was read or changed.

This audit is reproducible. Every claim below names the file or command that supports it. Nothing here says Rexora is "100% secure". Section 6 lists what could not be checked.

---

## 1. Scope and tools

| Area | Inspected |
|---|---|
| Client | `src/` — 148 files: App Router routes, providers, features, hooks, services, workers |
| Server | `server/src/` — 93 files: routes, controllers, middlewares, services, integrations, tests |
| Database | `supabase/migrations/` — 10 migrations, 24 tables, RLS policies, RPCs |
| CI/CD | `.github/workflows/` — 3 workflows |
| Hosting | `netlify.toml`, `public/_headers`, `public/_redirects`, live response headers |
| Secrets | gitleaks 8.30.1 (working tree + all refs), detect-secrets 1.5.0, `npm audit` |

Not available on this machine: CodeQL, Semgrep, Docker, TruffleHog. Playwright was available but this audit used static review and HTTP checks only.

---

## 2. Findings matrix

Severity: Critical / High / Medium / Low / Informational.

| ID | Finding | Severity | Location | Evidence | Remediation | Verification |
|---|---|---|---|---|---|---|
| SEC-101 | Personal screenshots, name, email and local paths published in a public repository | High | 114 files | [`BASELINE_EXPOSURE_REPORT.md`](./BASELINE_EXPOSURE_REPORT.md) | Sanitised; images untracked | Re-scan shows 0 personal identifiers |
| SEC-102 | Private workspace dashboard was reachable without a server-side session check | High | `src/app/app/[workspaceSlug]/layout.tsx` | Cookie value was read and the result ignored | Server now redirects to `/login` when Supabase credentials are configured | Code review; build passes |
| SEC-103 | No `robots.txt`, no `sitemap.xml`, private routes indexable | Medium | `src/app/` | Live site returned `404` for both | `robots.ts` and `sitemap.ts` added; `noindex` on workspace and login routes | Route files present; verified in build |
| SEC-104 | Separate `_headers` file advertises `microphone=()` while `netlify.toml` and `next.config.mjs` allow `microphone=(self)` | Low | `public/_headers` | Conflicting directives; the narrower one can win and break Voice Studio | Align on `microphone=(self)` | Header text compared after fix |
| SEC-105 | `public/_redirects` sends every unknown path to `/index.html`, which does not exist in a Next.js App Router build | Medium | `public/_redirects` | `/*  /index.html 200` | Removed the SPA fallback; Next handles routing | Build + route check |
| SEC-106 | No Content-Security-Policy on redirect responses | Low | Live site 307 response | `curl -I` showed HSTS and `nosniff` but no CSP | Netlify `[[headers]]` applies to served files, not every redirect | Documented; see §5 |
| SEC-107 | `zod < 4.6.6` memory exhaustion | High | `server/package.json` | `npm audit`: GHSA-mrhx-c7xc-m3w5 | Upgrade to zod 4 (breaking) or bound collection sizes | **Not fixed** — needs approval |
| SEC-108 | Hardcoded Supabase project reference as a build fallback | Medium | `next.config.mjs` | Fallback string in `env` block | Removed; values come only from the environment | Build with no env succeeds |
| SEC-109 | 1,115 vendored third-party agent files inside the application repository | Low | `.agents/` | `git ls-files .agents` | Untracked from the publishable tree | See `ASSET_LICENSES.md` |
| SEC-110 | Demo sandbox publishes sample data with no visible label | Low | `AppShellLayout.tsx` | No badge in the UI | "Demo workspace · sample data" badge added | Rendered on every shell render |

---

## 3. Authentication and authorization

| Control | Implementation | Status |
|---|---|---|
| Token verification | `jwt.verify` with HS256 and the Supabase JWT secret, in `server/src/middlewares/authMiddleware.ts` | Present |
| Session transport | HTTP-only cookie `rexora_sb_access_token`, or `Authorization: Bearer` | Present |
| Legacy demo token | `demo-token-active-session` rejected by middleware and purged on boot | Present |
| Audience check | `aud` must include `authenticated` when present | Present |
| RBAC | `rbacGuard` maps workspace membership to `owner`/`admin`/`editor`/`analyst`/`viewer` | Present |
| Server-side page gate | Added in `src/app/app/[workspaceSlug]/layout.tsx` | Added this session |
| Production secret guard | `server/src/config/env.ts` refuses to boot with the sample JWT secret or sample encryption key when `NODE_ENV=production` | Present |

### Open authorization question

`rbacGuard` reads the workspace from `req.params` and falls back to the `X-Workspace-ID` header for some routes. A route whose `:id` is an account or invitation ID can therefore be checked against a different workspace than the object it touches. The prior findings log (`docs/security/SECURITY_FINDINGS.md`, SEC-04 and SEC-07) records that the services filter by workspace as a second line of defence. I could not run a two-tenant test without credentials, so this is **reviewed but not proven**.

## 4. Database and Row Level Security

- 24 tables across 10 migrations, each with `ENABLE ROW LEVEL SECURITY`.
- Helper functions `is_workspace_member` and `has_workspace_role` use `SECURITY DEFINER` with `SET search_path = ''`.
- `encrypted_social_tokens` revokes all access from `anon` and `authenticated`.
- Policies wrap `auth.uid()` in a subquery for plan caching.
- Migrations `008` to `011` are **on disk only**. They are not confirmed applied to the remote database.

**Not verified:** live policy state, cross-workspace isolation with two real users, Storage object policies, Realtime channel authorization. This needs credentials and a staging project. It was not attempted.

## 5. Hosting and live surface

Checked against the deployed site with HTTP requests:

| Item | Observed |
|---|---|
| `https://rexora-app.netlify.app/` | `307` to `/app/summit-agency/overview` |
| Response headers | `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Powered-By: Next.js` |
| Missing on the redirect | `Content-Security-Policy`, `X-Frame-Options`, `Referrer-Policy` |
| `robots.txt`, `sitemap.xml` | `404` before this change |
| `rexora.io` | Served by A2 Hosting, not Netlify, not Cloudflare |
| `app.rexora.io` | Does not resolve |

`X-Powered-By: Next.js` discloses the framework. Low risk, easy to remove.

## 6. What this audit could not check

- Live OAuth flows for YouTube, Instagram, Facebook: no app credentials, no authorised account.
- Publishing, scheduling execution, token refresh against real providers.
- Live database state, RLS behaviour, Storage signed URLs.
- Cloudflare: not in the DNS path.
- CodeQL, Semgrep, TruffleHog: not installed.

These are recorded as blocked, not as passed.
