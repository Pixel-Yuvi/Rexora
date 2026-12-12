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
| | B-09 | Accounts cards read "Connected" inside a simulation | Low | `src/features/accounts/AccountsPage.tsx` card status reads "Connected" in demo | `StatusIndicator` renders "Simulated" when `!isAuthenticated` | `npm run typecheck` exit 0; `npm run lint` exit 0; file re-read after edit |
| | B-10 | Version label `v1.3` does not match `package.json` `1.0.0` | Low | `src/features/auth/LoginPage.tsx:234` showed `v1.3` | Changed literal to `v1.0.0` matching `package.json` | `npm run typecheck` exit 0; `npm run lint` exit 0 |
| | B-11 | Analytics reach chart draws a flat block | Low | `src/mocks/analytics.ts` `growthHistory` was near-flat monotone | Replaced with a varied sample series (peaks and valleys) | `npm run typecheck` exit 0; `npm run lint` exit 0; server tests 94/94 pass |

| B-21 | CI on `main` failed: `z.string().guid()` does not exist on zod 4, and four endpoints failed to compile | High | `chatController.ts`, `commentController.ts`, `creativeRoutes.ts`, `invitationRoutes.ts` | Replaced `.guid()` with one shared `uuidString()` pattern that behaves the same on zod 3 and zod 4 | `npm --prefix server run typecheck`, `build` and 94 tests pass locally; run `48836475320` on `2ff2ff2` is green |
| B-22 | CodeQL alert `js/regex-injection`: `workspaceId` from the request body was put into a `RegExp` unescaped | High | `mediaService.ts` | Added `escapeRegExp()` before the pattern is built | Alert 5 closed by the new analysis |
| B-23 | CodeQL alert `js/server-side-unvalidated-url-redirection`: the OAuth callback redirected to an origin taken from the state token, with no allowlist check | Medium | `authController.ts` | Added `resolveTrustedOrigin()`; the redirect origin must be on `allowedOrigins` | Alert 6 closed |
| B-24 | CodeQL alert `js/insecure-helmet-configuration`: CSP was switched off outside production | High | `createApp.ts` | The API now always sends `default-src 'none'` with `frame-ancestors 'none'`, which is safe because it returns JSON only | Alert 11 closed |
| B-25 | The deploy preview check failed on every pull request with `Unable to resolve action nwtgck/actions-netlify@68d904...` | High | A red check on every PR hid real regressions | Added a `check-credentials` job that reports missing Netlify secrets in a notice; the deploy job is skipped without them. The deploy uses `netlify-cli deploy --build` instead of the dead action and its `./dist` upload | Observed on PR #3: guard passed with the notice, deploy job skipped, CI and CodeQL green. `deploy-production.yml` got the same fix; it was parsed as YAML but not run |
| B-13 | `zod < 4.6.6` advisory | High | `npm --prefix server audit` | Upgraded to zod 4 and replaced `.guid()` with the shared `uuidString()` pattern | 94 tests pass on the merged bump (`200b0e4`); server audit findings 20 → 19 |
| B-15 | `rbacGuard` can fall back to the `X-Workspace-ID` header on some routes | Medium | `server/src/middlewares/rbacGuard.ts` | One `OWNED_ENTITY_RULES` table resolves the owning workspace from the stored record; a mismatching header is rejected | `npm --prefix server test` exit 0, 17 suites / 112 tests; file re-read after the edit |
| B-16 | No account-deletion endpoint | Medium | Policy documents describe deletion, code did not implement the flow | `POST /api/v1/auth/account/delete` writes a request with a 30-day grace period; `/account/delete/cancel` cancels it | `src/__tests__/auth.account-deletion.test.ts` passes; no job completes the deletion yet |
| B-20 | **Publishing reported success without contacting the platform.** `publishPost()` returned `success: true` with a generated id such as `yt_vid_...` and no HTTP call | **Critical** | `youtubeConnector.ts`, `instagramConnector.ts`, `facebookConnector.ts` | Added `assertProviderTransport()`; publish now throws `501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED` unless `REXORA_ALLOW_SIMULATED_PROVIDER=true` | New guard test passes; suite is 14 suites / 94 tests, exit 0 |

## Open

| ID | Bug | Severity | Detail | Suggested fix |
|---|---|---|---|---|
| B-12 | No empty-state coverage in tests | Medium | Demo data is never empty | Add a spec that clears the dataset and asserts the empty state |
| B-14 | Rate limiting is in-process by default | Medium | `server/src/middlewares/rateLimiter.ts` has a `setRateLimitStoreFactory()` plug point, but the active factory is `MemoryFallbackStoreFactory`, so counters are per instance | Give a shared store to `setRateLimitStoreFactory()` in multi-instance deployments |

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
