# Testing

## What I ran, and what it printed

These are the outputs from this repository on 2026-12-12. If you change the code, run the commands again. Do not copy these figures forward.

| Check | Command | Result |
|---|---|---|
| Backend unit and integration | `npm --prefix server test -- --runInBand` | 17 suites, 112 tests, 0 failed, exit 0 |
| TypeScript, client | `npm run typecheck` | exit 0 |
| TypeScript, server | `npm --prefix server run typecheck` | exit 0 |
| ESLint, client | `npm run lint` | exit 0, zero warnings at `--max-warnings 0` |
| Production build | `npm run build` | exit 0, API plus 23 routes, `/robots.txt` and `/sitemap.xml` static |
| Browser suite | `npx playwright test` | Not re-run in this pass. It needs a browser install and a fresh build. |

## The layers

| Layer | Tool | Location | Covers |
|---|---|---|---|
| Unit and integration | Jest | `server/src/__tests__` | Auth, RBAC, posts, scheduler, media, analytics, chat, connectors, MCP, RLS persistence, two-factor, account deletion |
| Browser | Playwright | `e2e/` | Flows, responsive layout, security headers, visual quality |
| Accessibility | Playwright | `e2e/accessibility.spec.ts` | Landmarks, labels, focus |
| Documentation | Playwright | `e2e/docs-screenshots.spec.ts` | Real screenshots for the guides |

## Backend tests

```bash
npm --prefix server test
npm --prefix server test -- --runInBand      # serial, as CI runs it
```

| Suite | Focus |
|---|---|
| `auth.test.ts` | Sign-in, session, refresh, OAuth exchange |
| `auth.two-factor.test.ts` | Setup, verify, disable, challenge, recovery codes |
| `auth.account-deletion.test.ts` | Deletion request, duplicate request, cancel |
| `rbac.test.ts` | Role hierarchy and denial paths |
| `posts.test.ts` | Drafts, scheduling, versioning |
| `scheduler.test.ts` | Queue claim, retry, stuck-job recovery |
| `media.test.ts` | Signed URLs, path traversal guard |
| `analytics.test.ts` | Metric aggregation |
| `collaboration.test.ts` | Comments, tasks, notifications |
| `connectors.test.ts` | Provider adapters against a mock |
| `mcp.test.ts` | Agent tool calls |
| `security.hardening.test.ts` | Headers, validation, rate limits |
| `health.test.ts` | Liveness and readiness responses |
| `totp.util.test.ts` | The TOTP helper on its own |
| `phaseB` / `phaseC` / `phaseE` | Persistence and studio behaviour |

The connector suite uses `mockSocialConnector`. It proves the adapter logic, not the provider.

## Browser tests

```bash
npm run build
npx playwright test
```

| Spec | What it proves |
|---|---|
| `phase-b-vertical-slice.spec.ts` | Sign-in to publish path with the demo adapter |
| `phase-c-modules.spec.ts` | Media, chat, approvals, notifications |
| `creative-studio-phase-e.spec.ts` | Clipper and voice studio controls |
| `responsive.spec.ts` | Desktop, tablet and mobile layout |
| `security-headers.spec.ts` | CSP, HSTS, frame and sniff headers |
| `accessibility.spec.ts` | Labels, roles, keyboard reachability |
| `visual-quality.spec.ts` | Screens render without layout breakage |
| `upgrades.spec.ts` | Theme and preference behaviour |

Two tests are skipped on the mobile project: a physical keyboard shortcut, and a WebCodecs path that needs a desktop codec.

## What these tests do not cover

| Gap | Consequence |
|---|---|
| No live provider test | Publishing is unproven |
| No two-tenant RLS test | Cross-tenant isolation is asserted, not proven |
| No real file through the clipper in CI | Encoding is tested by control state, not by output bytes |
| No empty-state test | Covered as B-12 in the bug tracker |
| No performance budget | Bundle size is not enforced |
| No visual diff baseline | Screenshots are captured, not compared |

I keep this list so a green run is not mistaken for full coverage.

## Running the browser suite locally

```bash
npm run build
npx playwright install chrome     # once
npx playwright test --project="Desktop Chrome"
```

The suite starts `next start` on port 4173 by itself. After a failure, open the report in `playwright-report/`.

## Writing a test

1. Put backend tests in `server/src/__tests__`, named `*.test.ts`.
2. Use the existing mock adapters. Never call a real provider.
3. Assert the denial path as well as the success path.
4. For a UI test, drive the interface the way a person would, then assert something a person can see.
5. Keep the runtime short. The whole backend suite should stay under a minute.

## Reading a failure

| Failure | First thing to check |
|---|---|
| `401` in a backend test | The token fixture, or the JWT secret in the test environment |
| `403` where you expected `200` | The role used by the test fixture |
| Timeout in a browser test | The server is not on 4173, or the build is stale |
| Flaky chart assertion | The animation has not settled. Wait for the element, not for a fixed sleep. |
