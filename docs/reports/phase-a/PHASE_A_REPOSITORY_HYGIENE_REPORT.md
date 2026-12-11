# REXORA — Phase A Repository & Build Hygiene Report

**Audit Date:** 2026-12-06  
**Repository:** `C:\Users\Yuvraj\Desktop\Project\Rexora` (`4,378.13 MB`, `main`, HEAD `b12c4f8`)

---

## 1. Git Working Tree, Tracking & Build Packaging Findings

| Category | Observed Footprint / Count | Tracked in Git (`git ls-files`)? | Included in Next.js API Trace (`.nft.json`)? | Remediation Applied in Phase A7 |
| :--- | :---: | :---: | :---: | :--- |
| **`reference-downloads/`** (30 cloned repos) | `72,529` files / `2,411.74 MB` | **0 files** | **0 leaks** (`NEXT_API_TRACE_FILES: 90, ref_repo_leaks=0`) | Added `reference-downloads/` to `.gitignore` (preserved intact on disk) |
| **Root Ref Clones** (`mixpost`, `postiz-app`, `trypost`, `Socioboard-5.0`, `hyperframes`, `motion-canvas`, `Gravitas`, `evidence`, `_api_trees`) | ~`1,370` files / ~`15 MB` | **0 files** (`bang-motion` has `52` tracked, `bang_motion` `1`) | **0 leaks** | Added untracked ref directories to `.gitignore` without deleting or untracking existing work |
| **Build Outputs** (`.next/`, `server/dist/`, `server/coverage/`) | `.next/`: `608.79 MB` | Untracked caches | `.next` IS build output (`publish = ".next"`) | Added `.next/`, `server/dist/`, `server/coverage/` to `.gitignore` |
| **Generated Static Media & WASM** (`public/ffmpeg/`, `public/rexora-promo.mp4`) | `ffmpeg/`: `32.3 MB`; `rexora-promo.mp4`: `15.0 MB` (`rexora-motion.webm`: `10.3 MB` tracked) | `0` files tracked for `ffmpeg/` & `rexora-promo.mp4` | Served publicly by Netlify static publish | Left untracked/documented cleanly; evaluate CDN/object-storage offloading before scaling |

---

## 2. Clean Target Structure & Preservation Summary

- **Zero Files Deleted or Reset:** Preserved `reference-downloads/`, generated screenshots (`design/screenshots/playwright/*`), motion renders (`public/rexora-promo.mp4`), audit reports, and uncommitted app code (`src/`, `server/`, `supabase/migrations/005..006`).
- **Recommended Research Workspace Layout Going Forward:** Keep source code strictly in `C:\Users\Yuvraj\Desktop\Project\Rexora` and store large external reference clones outside the app root (e.g., `C:\Users\Yuvraj\Desktop\Project\Rexora-Research\`) pointed to via relative/junction symlinks (`~/.agents/`) so `.git` status operations stay instantaneous and Netlify build sandboxes never walk `2.4+ GB` of reference trees.
- **Note on Pre-Existing Uncommitted State:** Branch `main` remains at `b12c4f8` (`2026-11-10`). Existing staged changes (`121` staged additions incl. Nov 11 status reports and `bang-motion/`) and modified files remain untouched as required; commit organization should occur in dedicated clean PR batches cleanly split by concern after Phase B authorization.
