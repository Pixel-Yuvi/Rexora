# Rexora stable baseline report

**Date:** 2026-12-13
**Decision:** the stable baseline is `main` at **`1d1201b`**.
**Branch checkpoint:** `release/stable-2026-12-13` (same tree, docs only on top).

---

## 1. Candidates I looked at

| Candidate | Commit | Date | Why it was or was not chosen |
|---|---|---|---|
| Current `main` | `1d1201b` | 2026-12-13 | All four checks pass on this exact tree. Chosen. |
| Tag `rexora-v1.0.0` | `49900da` | 2026-11-10 | Only tag in the repository. It predates Phase B to E, the browser clipper, the voice studio, the security hardening and the theme work. Not a stable product state today. |
| Earlier hardening commit | `2e0e1e8`-era work (11–12 Dec) | 2026-12-11/12 | Produced the current README and the publish guard, but later commits fixed the theme regression and added tests. `1d1201b` contains all of it. |

There is one branch (`main`) and one worktree. No other copy of the code exists on this machine.

## 2. Checks, run on `1d1201b` in this session

All four ran against the same working tree, after the previous commit. Full log: `%TEMP%/rexora-baseline.log`.

| Check | Command | Exit | Output I saw |
|---|---|---|---|
| TypeScript | `npx tsc --noEmit` | 0 | no errors |
| Lint | `npx eslint src --ext ts,tsx --report-unused-disable-directives --max-warnings 0` | 0 | no warnings |
| Server tests | `npm --prefix server test` | 0 | `Test Suites: 17 passed, 17 total` / `Tests: 114 passed, 114 total` |
| Production build | `npm run build` | 0 | Next compiled; 24 routes listed; `/api/[[...slug]]` and 18 workspace routes built |
| Root dependencies | `npm audit --omit=dev` | 0 | `found 0 vulnerabilities` |
| Server dependencies | `npm --prefix server audit --omit=dev` | 0 | `found 0 vulnerabilities` |

The build and the tests passed on this tree. That is not proof that every screen works. See section 5.

## 3. Deployment state

| Item | Observed |
|---|---|
| Demo URL | <https://rexora-app.netlify.app> answered **307** and redirected to `/app/summit-agency/overview`, which answered **200** |
| Which commit is live | unknown. Netlify does not expose the deployed commit without a login, and the deploy workflow needs `NETLIFY_*` secrets that this machine does not have |
| Workflows present | `.github/workflows/ci.yml`, `deploy-preview.yml`, `deploy-production.yml` |

So the hosted demo works, but I cannot say it runs `1d1201b`.

## 4. Why this is the stable choice

- It is the only tree where all four checks were run today and passed.
- It carries the safety fix that matters most: publishing to YouTube, Instagram or Facebook throws `501 PROVIDER_TRANSPORT_NOT_IMPLEMENTED` instead of returning a false success.
- It carries the session gate on workspace routes, the `noindex` rules and the demo-data badge.
- It is the tree the README describes. The README status table matches it.

## 5. Known limits of this baseline

| Limit | State |
|---|---|
| Provider OAuth and publishing | Written, never run. No provider app credentials on this machine |
| Live Postgres, row-level security, cross-tenant isolation | Not tested against a live database |
| Two-factor and account deletion | Records live in memory, not in Postgres |
| Playwright suite | 9 specs exist. **Not run in this session** |
| Screen-reader and Core Web Vitals | Not measured |
| Deployed site version | Unknown, see section 3 |

## 6. Checkpoint

```
release/stable-2026-12-13   -> main at the report commit (tree == 1d1201b plus docs)
```

Nothing was deleted, no history was rewritten and no branch was moved. To return to the baseline:

```bash
git checkout release/stable-2026-12-13
```

## 7. What I did not verify

- The Playwright specs, because a browser run takes minutes and no UI changed in this work.
- That the hosted demo is this commit.
- That the production build behaves the same on Netlify's Node version.
