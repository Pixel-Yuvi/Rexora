# REXORA — Obsolete Duplicate Cleanup Manifest

**Last Verified:** 2026-12-08  
**Safety Invariant:** Zero active application source files, migrations, tests, or reference research clones (`mixpost`, `postiz-app`, `trypost`, `Socioboard-5.0`, `hyperframes`, `motion-canvas`, `Gravitas`, `reference-downloads`) removed.

---

## 1. Safely Deleted Obsolete Duplicates & Disposable Artifacts

| Item Removed | Size / Scope | Exact Verification Basis |
| :--- | :--- | :--- |
| `rexora-motion.html` (repo root) | Exact duplicate | Identical SHA-256 (`d1f25b77b3bed755...`) to active `public/rexora-motion.html` |
| `watch.html` (repo root) | Disposable / obsolete copy | Active copy maintained at `public/watch.html` (broken root download link fixed by moving `rexora-motion.webm` -> `public/rexora-motion.webm`) |
| `bang-motion/` (repo root) | Exact duplicate skill dir | Identical `SKILL.md` SHA-256 (`197edbc9e4350f84...`) to `.agents/skills/bang-motion/`; unstaged via `git rm -r --cached` |
| `bang_motion/` (repo root) | Exact duplicate skill dir | Identical duplicate of `.agents/skills/bang-motion/` |
| `reference-downloads/product-launch-motion/` | Duplicate template copy | Consolidated cleanly under `.agents/skills/bang-motion/` |
| `test-results/`, `playwright-report/` | Disposable test runner outputs | Ignored/regenerated cleanly on test runs |
| Temporary scratch directories | Disposable test dirs | Cleaned after OpenCode/OFM smoke runs |

---

## 2. Preserved & Relocated Files

- Moved `rexora-motion.webm` (`10,345,927` bytes) from repository root -> `public/rexora-motion.webm` so `public/watch.html` serves it directly without broken 404 download links.
- Updated `.gitignore` to exclude `server/.env*`, `bang-motion/`, `bang_motion/`, and duplicated nested `.agents/skills/*` directories (retaining curated `gravitas/`, `bang-motion/`, `ui-ux-pro-max/`).
- Reset accidental 123 staged files cleanly via `git reset HEAD` without disturbing uncommitted working-tree source changes.

---

## 3. GPL-2.0 Dependency Removal Plan (Executed in Milestone 6)

- `public/ffmpeg/` (`ffmpeg-core.js` + `ffmpeg-core.wasm`, ~32.3 MB) and npm packages `@ffmpeg/core` (`GPL-2.0-or-later`), `@ffmpeg/ffmpeg`, `@ffmpeg/util` removed only **after** the pure MIT WebCodecs + Canvas2D + `mp4-muxer` pipeline passes all typecheck, lint, and Playwright verification checks cleanly.
