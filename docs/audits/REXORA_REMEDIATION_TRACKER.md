# REXORA — Remediation Tracker

**Last updated:** 2026-12-11
Status values: `FIXED` (change made and re-checked), `OPEN` (known, not fixed), `BLOCKED` (needs credentials, access or approval), `ACCEPTED` (risk accepted by owner).

| ID | Finding | Severity | Status | Change made | Evidence |
|---|---|---|---|---|---|
| SEC-101 | Personal data published in a public repository | High | FIXED (current tree) / OPEN (history) | 114 files sanitised, 19 images and 7 references untracked | gitleaks and `git grep` return 0 personal identifiers |
| SEC-102 | Workspace page had no server-side session gate | High | FIXED | `layout.tsx` redirects to `/login` when Supabase is configured | File re-read after edit; typecheck passes |
| SEC-103 | No `robots.txt` / `sitemap.xml`, private routes indexable | Medium | FIXED | `src/app/robots.ts`, `src/app/sitemap.ts`, `noindex` metadata | Routes present; build lists them |
| SEC-104 | `microphone=()` blocked Voice Studio in `_headers` | Low | FIXED | Set to `microphone=(self)` | Header text compared across the three files |
| SEC-105 | Broken SPA fallback in `public/_redirects` | Medium | FIXED | File deleted; Next.js routing handles all paths | Build and route check |
| SEC-106 | Missing CSP / `X-Frame-Options` on redirect responses | Low | OPEN | Netlify applies `[[headers]]` to file responses only | Documented in the audit, §5 |
| SEC-107 | `zod < 4.6.6` memory exhaustion | High | OPEN | None. The fix is a breaking major upgrade | `npm --prefix server audit` |
| SEC-108 | Hardcoded Supabase project reference in the build | Medium | FIXED | Fallback removed from `next.config.mjs` | File re-read; build succeeds without env |
| SEC-109 | 1,115 vendored agent files published | Low | OPEN | Recorded in `ASSET_LICENSES.md` | `git ls-files .agents` |
| SEC-110 | Unlabelled sample data in the demo | Low | FIXED | "Demo workspace · sample data" badge | Rendered by `AppShellLayout` |
| SEC-111 | `X-Powered-By: Next.js` header | Low | OPEN | Set `poweredByHeader: false` in `next.config.mjs` | Checked on the next deploy |
| SEC-112 | GitHub secret scanning, push protection, Dependabot and CodeQL disabled | High | BLOCKED | Needs owner approval to change repository settings | `gh api` read-back |
| SEC-113 | `main` is not protected | Medium | BLOCKED | Needs owner approval | `gh api` returns 404 |
| SEC-114 | Live database RLS and cross-tenant isolation not proven | High | BLOCKED | No credentials, no staging project | — |
| SEC-115 | Real OAuth, publishing and token refresh untested | High | BLOCKED | No provider app, no authorised account | `SOCIAL_ACCOUNT_TESTING_REPORT.md` |
| SEC-116 | Cloudflare not in front of any Rexora hostname | Informational | ACCEPTED | Assessment only, no DNS change | `CLOUDFLARE_SECURITY_AUDIT.md` |

## Owner decisions needed

1. Change GitHub repository security settings (SEC-112, SEC-113).
2. Approve the zod 4 upgrade (SEC-107).
3. Approve a Git history rewrite for the 19 screenshots (SEC-101 history part).

## Order for the next pass

1. SEC-112 and SEC-113 — cheap, free, high value.
2. SEC-114 and SEC-115 — needs credentials, then a written test session.
3. SEC-107 — plan the zod 4 upgrade as its own change with a full test run.
