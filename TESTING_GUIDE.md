# Testing Guide

## 1. What runs, and what was observed

Measured on 2026-12-11 in this repository, after the documentation changes:

| Check | Command | Result |
|---|---|---|
| Backend unit and integration | `npm --prefix server test -- --runInBand` | **14 suites, 93 tests, 0 failed**, exit 0 |
| TypeScript, client | `npm run typecheck` | exit 0 |
| ESLint, client | `npm run lint` | exit 0, zero warnings at `--max-warnings 0` |
| Production build | `npm run build` | exit 0, API plus 23 routes, `/robots.txt` and `/sitemap.xml` static |
| Browser suite | `npx playwright test` | see section 6; requires a browser and a build |
| Documentation capture | `CAPTURE_DOCS=1 npx playwright test e2e/docs-screenshots.spec.ts` | 2 tests passed, 34 screenshots written |

Numbers above are the exact output of this session. If you change the code, run the commands again — do not copy these figures forward.

## 2. Layers

| Layer | Tool | Location | Covers |
|---|---|---|---|
| Unit and integration | Jest | `server/src/__tests__` | Auth, RBAC, posts, scheduler, media, analytics, chat, connectors, MCP, RLS persistence |
| Browser | Playwright | `e2e/` | Flows, responsive layout, security headers, visual quality |
| Accessibility | Playwright | `e2e/accessibility.spec.ts` | Landmarks, labels, focus |
| Documentation | Playwright | `e2e/docs-screenshots.spec.ts` | Real screenshots for the guides |

## 3. Backend tests

```bash
npm --prefix server test
npm --prefix server test -- --runInBand      # serial, used in CI
```

| Suite | Focus |
|---|---|
| `auth.test.ts` | Sign-in, session, refresh, OAuth exchange |
| `rbac.test.ts` | Role hierarchy and denial paths |
| `posts.test.ts` | Drafts, scheduling, versioning |
| `scheduler.test.ts` | Queue claim, retry, stuck-job recovery |
| `media.test.ts` | Signed URLs, path traversal guard |
| `analytics.test.ts` | Metric aggregation |
| `collaboration.test.ts` | Comments, tasks, notifications |
| `connectors.test.ts` | Provider adapters against a mock |
| `mcp.test.ts` | Agent tool calls |
| `security.hardening.test.ts` | Headers, validation, rate limits |
| `phaseB/phaseC/phaseE` | Persistence and studio behaviour |

The connector suite uses `mockSocialConnector`. It proves the adapter logic, not the provider.

## 4. Browser tests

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

Two tests are skipped on the mobile project: a physical keyboard shortcut and a WebCodecs path that needs a desktop codec.

## 5. What is not covered

| Gap | Consequence |
|---|---|
| No live provider test | Publishing is unproven |
| No two-tenant RLS test | Cross-tenant isolation is asserted, not proven |
| No real file through the clipper in CI | Encoding is tested by control state, not by output bytes |
| No empty-state test | Covered as B-12 in the bug tracker |
| No performance budget | Bundle size is not enforced |
| No visual diff baseline | Screenshots are captured, not compared |

These are stated so nobody mistakes a green run for complete coverage.

## 6. Running the browser suite locally

```bash
npm run build
npx playwright install chrome     # once
npx playwright test --project="Desktop Chrome"
```

The suite starts `next start` on port 4173 by itself. If a run fails, the report opens from `playwright-report/`.

## 7. Writing a test

1. Put backend tests in `server/src/__tests__`, named `*.test.ts`.
2. Use the existing mock adapters; never call a real provider.
3. Assert the denial path as well as the success path.
4. For a UI test, drive the interface as a user would, then assert something a user can see.
5. Keep the runtime short. The whole backend suite should stay under a minute.

## 8. Reading a failure

| Failure | First thing to check |
|---|---|
| `401` in a backend test | Token fixture, or the JWT secret in the test env |
| `403` where you expected `200` | The role used by the test fixture |
| Timeout in a browser test | The dev server is not on 4173, or the build is stale |
| Flaky chart assertion | Animation not settled; wait for the element, not a fixed sleep |
