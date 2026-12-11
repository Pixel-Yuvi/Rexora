# Bug Fix Tracker

Every entry was reproduced or found by direct code reading. Status values: `FIXED`, `OPEN`, `BLOCKED`, `WONTFIX`.

## Fixed in this pass

| ID | Bug | Severity | Reproduction | Fix | Verification |
|---|---|---|---|---|---|
| B-01 | Workspace pages had no server-side session gate | High | Request `/app/<slug>/overview` with no cookie. The server read the cookie, ignored the result, and rendered the shell. | `src/app/app/[workspaceSlug]/layout.tsx` now redirects to `/login` when Supabase credentials are configured | `npm run typecheck` exit 0; file re-read after the edit |
| B-02 | `public/_redirects` sent every unknown path to `/index.html`, which does not exist in an App Router build | High | Any non-file path on Netlify could fall into the catch-all | File deleted; Next.js handles routing | `npm run build` exit 0 |
| B-03 | `public/_headers` set `microphone=()`, while the app and `netlify.toml` allow `microphone=(self)` | Medium | Voice Studio could be denied microphone access on a host that prefers `_headers` | Aligned to `microphone=(self)` | Header text compared across the three places |
| B-04 | `robots.txt` and `sitemap.xml` returned 404, so private routes were indexable | Medium | `curl -o /dev/null -w '%{http_code}' https://rexora-app.netlify.app/robots.txt` returned 404 | Added `src/app/robots.ts` and `src/app/sitemap.ts` | Build output lists `/robots.txt` and `/sitemap.xml` as static routes |
| B-05 | Workspace and login pages had no `noindex` | Medium | No `robots` metadata anywhere | Added `robots: { index: false }` to the workspace layout and the login route | File re-read; build passes |
| B-06 | The build baked a Supabase project URL into the bundle | Medium | `next.config.mjs` had a hardcoded fallback | Fallback removed; empty value keeps demo mode | `npm run build` exit 0 with no `.env` |
| B-07 | Demo mode was not visibly marked inside the app shell | Low | Screens open on sample data with no on-screen notice | Added the "Demo workspace · sample data" badge in `AppShellLayout` | Visible in all 34 captured screenshots |
| B-08 | Two real personal email addresses were in demo data | Medium | `src/mocks/team.ts` | Replaced with `teammate.*@example.com` | `git grep` returns no match |
| B-20 | **Publishing reported success without contacting the platform.** `publishPost()` returned `success: true` with a generated id such as `yt_vid_...` and no HTTP call | **Critical** | `youtubeConnector.ts`, `instagramConnector.ts`, `facebookConnector.ts` | Added `assertProviderTransport()`; publish now throws `501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED` unless `REXORA_ALLOW_SIMULATED_PROVIDER=true` | New guard test passes; suite is 14 suites / 94 tests, exit 0 |

## Open

| ID | Bug | Severity | Detail | Suggested fix |
|---|---|---|---|---|
| B-09 | Accounts cards read "Connected" inside a simulation | Low | The page is labelled DEMO, but the card text is not | Change to "Simulated" in demo mode |
| B-10 | Version label `v1.3` does not match `package.json` `1.0.0` | Low | Shown on the login screen | Read the version from `package.json` |
| B-11 | Analytics reach chart draws a flat block | Low | Sample series is constant per day | Use a varied sample series |
| B-12 | No empty-state coverage in tests | Medium | Demo data is never empty | Add a spec that clears the dataset and asserts the empty state |
| B-13 | `zod < 4.6.6` advisory | High | `npm --prefix server audit` | Upgrade to zod 4 with a full test run |
| B-14 | Rate limiting is in-process | Medium | A multi-instance deployment would allow more requests than configured | Move the counter to a shared store |
| B-15 | `rbacGuard` can fall back to the `X-Workspace-ID` header on some routes | Medium | `server/src/middlewares/rbacGuard.ts` | Derive the workspace from the object, never from a header |
| B-16 | No account-deletion endpoint | Medium | Policy documents describe deletion, code does not implement the full flow | Add delete-account with cancellation of scheduled posts |

## Blocked

| ID | Bug | Why blocked |
|---|---|---|
| B-17 | Publishing failures are not observable end to end | No provider credentials |
| B-18 | Token refresh after expiry is unproven | No provider credentials |
| B-19 | Cross-tenant isolation is unproven at runtime | No live database |

## How a fix is verified here

1. Reproduce it first, and write down the exact steps.
2. Make the smallest change that removes the cause.
3. Run `npm run typecheck`, `npm run lint`, `npm --prefix server test`, and `npm run build`.
4. If a screen changed, capture it again with `CAPTURE_DOCS=1 npx playwright test e2e/docs-screenshots.spec.ts`.
5. Record the command output. A fix without observed output is not a fix.
