# Rexora cleanup manifest

**Date:** 2026-12-13
**Rule:** nothing is deleted in this pass. Each item is marked **safe to delete**, **recommended**, or **keep**. Ponytail's principle applies: remove complexity only where it is not carrying weight.

---

## 1. Repository size, measured

| Thing | Size | Tracked files |
|---|---|---|
| Tracked files in `HEAD` | 1,820 | — |
| `.git` | 104 MB | — |
| `node_modules` | 554 MB | 0 (ignored) |
| `server` directory | 98 MB | — |
| `public` | 33 MB | 35 |
| `design` | 19 MB | 8 |
| `docs` | 4 MB | 226 |

## 2. Local-only folders that are not in the repository

All of these are untracked, so they do not appear on GitHub. They still make the working folder confusing and slow every `git status`.

| Folder | Size | What it is | Recommendation |
|---|---|---|---|
| `reference-downloads/` | 2.5 GB | Cloned reference apps and skills for agents | **Recommended:** add to `.gitignore`, keep on disk |
| `mixpost/` | 7.6 MB | Reference app (study copy) | **Recommended:** add to `.gitignore` |
| `Gravitas/` | 4.6 MB | Reference repo named in `AGENTS.md` | **Recommended:** add to `.gitignore` |
| `evidence/` | 2.2 MB | Screenshot helper `capture.cjs` and captures | **Recommended:** add to `.gitignore` |
| `_api_trees/` | 1.6 MB | API dumps from research | **Recommended:** add to `.gitignore` |
| `postiz-app/`, `trypost/`, `hyperframes/`, `motion-canvas/`, `Socioboard-5.0/`, `research/` | under 400 KB each | Reference copies | **Recommended:** add to `.gitignore` |
| `test-results/` | 1 KB | Playwright output, already ignored | keep ignored |
| `Images se download kro/` | 12.8 MB | Personal Instagram screenshots from October | **Recommended:** keep out of Git. Add to `.gitignore` or move out of the project |

Adding them to `.gitignore` is the whole fix. Deleting them is your call, and it would lose the reference material.

## 3. Tracked items worth a look

| Item | Why | Recommendation |
|---|---|---|
| `public/rexora-promo.mp4` (15.0 MB) and `public/rexora-motion.webm` (10.3 MB) | Largest files in the repository. Every clone pays for them | **Keep** if the demo site links them. Otherwise move to a release asset |
| `design/` (19 MB on disk, 8 tracked files) | Design references. Only 8 files are tracked, so the weight is untracked scratch | **Keep tracked files**, ignore the rest |
| `design-system/` (22 tracked files) | Token and component docs | **Keep.** Referenced by the theme work |
| `.agents/` (vendored skills, GSD core) | Large but load-bearing: the agent skills described in `AGENTS.md` | **Keep.** It is documentation and tooling for agents, not product code |
| `docs/reports/milestones/` | Old status reports, several now out of date | **Keep as history**, or move to `docs/archive/`. Do not delete: they are the honest record |
| `Logo.png` at the root | Brand asset next to 40 markdown files | **Recommended:** move to `docs/assets/branding/` after checking that nothing references it |
| `.planning/` (6 tracked files) and `planning/` (21 files) | Two planning folders, different content | **Recommended:** merge `.planning/` into `planning/` after reading both. Not safe to delete blind |
| Root markdown count (40 files) | README, policies, audit reports, agent entry points | **Keep.** They are linked from `README.md` and `docs/INDEX.md` |
| `tsconfig.tsbuildinfo` | Build cache | Already ignored (`*.tsbuildinfo`). Confirm it is not tracked |
| `.wakatime-project` | Pins the Hackatime project name | **Keep.** Tracked deliberately in `1d1201b` |

## 4. Confirmed safe deletions

**None yet.** Nothing in this pass was checked against imports, tests and build references at the same time, and the honest answer is that every candidate above either has a player or needs your decision.

## 5. Suggested order of work

1. Add the local-only folders to `.gitignore` (one small commit, no file loss).
2. Decide on `Logo.png` and the `.planning/` merge.
3. Decide on the two promo videos.
4. Leave the vendored skills and the old reports alone until someone has time to read them.

## 6. What I did not check

- Whether any of the 8 tracked `design/` files are still referenced.
- Whether `Logo.png` is used by the site or only by old documents.
- The contents of `.planning/` against `planning/`.
