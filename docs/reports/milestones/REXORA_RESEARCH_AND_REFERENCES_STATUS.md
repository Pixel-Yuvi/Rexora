# REXORA — Research Repositories, Licensing & Commercial Benchmarks Status

**Audit Date:** 2026-12-08  
**Governance Basis:** [`OPEN_SOURCE_LICENSE_AUDIT.md`](./OPEN_SOURCE_LICENSE_AUDIT.md) & [`FFMPEG_LICENSE_AND_DISTRIBUTION_DECISION.md`](./FFMPEG_LICENSE_AND_DISTRIBUTION_DECISION.md)  
**Compliance Rule:** Never copy AGPL-3.0, GPL-2.0/3.0, or proprietary-restricted source code into proprietary Rexora; keep reference downloads isolated and un-redistributed.

---

## 1. Lifecycle Matrix: Social Management & Governance Projects

Legend (Stages `1`–`9`): `1. Discovered` | `2. Researched` | `3. Downloaded` | `4. Cloned (git)` | `5. Installed/Deps` | `6. Run Locally` | `7. Source Inspected` | `8. Tested` | `9. Integrated (Concept vs Code)`

| Project | License | 1 Disc. | 2 Res. | 3 DL | 4 Cloned | 5 Inst. | 6 Run | 7 Insp. | 8 Test | 9 Integration & Evidence | Current Status (Sec 5) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **Postiz** (`postiz-app/`) | **AGPL-3.0** | Yes | Yes | Partial (2 dir) | No (`.git` absent) | No | No | Yes | No | **Concept Only** (2-phase publish, refresh lock, MCP schemas; **0** AGPL code copied) | **VERIFIED AND WORKING** *(Audit/Pattern)* |
| **Mixpost (Lite)** (`mixpost/`) | **MIT** | Yes | Yes | Yes | Yes (`git`) | No | No | Yes | No | **Clean-Room UI Adapted** (`PostVersionsTab` per-platform overrides, timezone calendar; `SOURCE_ATTRIBUTION.md`) | **VERIFIED AND WORKING** *(Adapted Pattern)* |
| **TryPost / Pendpost** (`trypost/`) | **AGPL-3.0** | Yes | Yes | Partial | No (`.git` absent) | No | No | Yes | No | **Concept Only** (`pending_approval` gate & RBAC rules; Rexora MCP server still **MISSING**) | **PARTIALLY IMPLEMENTED** *(Concept applied; MCP absent)* |
| **Socioboard 5.0** (`Socioboard-5.0/`) | **GPL-3.0** | Yes | Yes | Partial (`_api_trees/`) | No | No | No | Yes | No | **REJECTED** due to GPL-3.0 copyleft & legacy Mongo/MySQL/PHP stack | **NOT APPLICABLE** *(Rejected)* |
| **Buffer** (`evidence/buffer-*.png`) | Commercial | Yes | Yes | Public HTML/PNG | No | No | N/A | DOM capture | No | **UI Pattern Adopted** (`ContentStudioPage` override tabs & queue clarity) | **VERIFIED AND WORKING** |
| **Sprout Social** (`evidence/sproutsocial-*.png`) | Commercial | Yes | Yes | Public HTML/PNG | No | No | N/A | DOM capture | No | **UI Pattern Adopted** (`ContextualDrawer`, multi-tier approvals) | **VERIFIED AND WORKING** |
| **FeedHive** (`evidence/feedhive-*.png`) | Commercial | Yes | Yes | Public HTML/PNG | No | No | N/A | DOM capture | No | **UI Pattern Adopted** (Composer + AI Copilot side-by-side) | **VERIFIED AND WORKING** |
| **Ocoya** (`evidence/ocoya-*.png`) | Commercial | Yes | Yes | Public HTML/PNG | No | No | N/A | DOM capture | No | **UI Pattern Adopted** (OLED near-black palette & typography) | **VERIFIED AND WORKING** |
| **Metricool** | Commercial | Yes | Docs Only | Timed out (`15s`) | No | No | N/A | No | No | Conceptual metrics tabs noted in `COMPETITOR_UI_RESEARCH.md`; live capture timed out | **PARTIALLY IMPLEMENTED** |
| **Later** | Commercial | Yes | Docs Only | Timed out (`30s`) | No | No | N/A | No | No | Media-to-calendar visual flow adapted in `MediaPickerModal` & `CreativeStudio -> Studio` | **PARTIALLY IMPLEMENTED** |
| **Hootsuite** | Commercial | Yes | Docs Only | Timed out (`15s`) | No | No | N/A | No | No | Channel health indicator badges inspired cleanly; clutter avoided | **PARTIALLY IMPLEMENTED** |

---

## 2. Lifecycle Matrix: Motion Graphics & Video Projects

| Project | License | 1 Disc. | 2 Res. | 3 DL | 4 Cloned | 5 Inst. | 6 Run | 7 Insp. | 8 Test | 9 Integration & Evidence | Current Status (Sec 5) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **Bang Motion** (`bang-motion/`, `bang_motion/`, `.agents/skills/bang-motion/`) | **MIT** | Yes | Yes | Yes (Dupes!) | Yes (`bang_motion`) | Yes (Skill) | Yes | Yes | Yes | Integrated as skill; produced `public/rexora-motion.html` & `rexora-motion.webm` (`10.3 MB`). **Note duplicate root folders.** | **VERIFIED AND WORKING** |
| **HyperFrames** (`hyperframes/`, `reference-downloads/OpenMontage/`) | **Apache-2.0** *(HyperFrames)* / **AGPL** *(OpenMontage)* | Yes | Yes | Partial + OpenMontage `git` | OpenMontage | Skills synced | Yes (render script) | Yes | Yes | **Seek Protocol (`window.__hf.seek(t)`) Adapted** in `public/rexora-promo.html` -> `rexora-promo.mp4` (`1280×720`, 24s) | **VERIFIED AND WORKING** |
| **Motion Canvas** (`motion-canvas/`) | **MIT** | Yes | Yes | Metadata only (`1` entry) | No | No | No | Partial | No | **Evaluated & Deferred** (Vite/generator overhead; Anime.js + Canvas2D chosen instead) | **AVAILABLE — NOT USED** |
| **Motionity** | **MIT** *(Unmaintained 2022)* | Yes | Yes | Partial (`_api_trees/`) | No | No | No | Docs/JS | No | **REJECTED FOR CODE**; scrubber/layer UI concepts inspired `MotionGeneratorPanel.tsx` | **NOT APPLICABLE** *(Design Ref Only)* |
| **Remotion** | **Proprietary Remotion License** | Yes | Yes | Partial (`_api_trees/`) | No | No | No | Docs | No | **REJECTED** (Paid Company License + bars SaaS derivatives); **0** Remotion packages installed | **NOT APPLICABLE** *(Rejected)* |
| **Jitter** (`evidence/jitter-*.png`) | Commercial | Yes | Yes | Public HTML/PNG | No | No | N/A | DOM capture | No | Preset motion timing & kinetic typography concepts applied in `MotionGeneratorPanel` | **VERIFIED AND WORKING** |
| **Creatomate** (`evidence/creatomate-*.png`) | Commercial | Yes | Yes | Public HTML/PNG | No | No | N/A | DOM capture | No | Declarative JSON parameter templates (`headline`, `accent`, `aspectRatio`) applied | **VERIFIED AND WORKING** |
| **Rive** (`evidence/rive-*.png`) | Commercial | Yes | Yes | Public HTML/PNG | No | No | N/A | DOM capture | No | 4-step iterative creative UX loop (`Prompt -> Preview -> Notes -> Shape`) adapted | **VERIFIED AND WORKING** |

---

## 3. Additional Reference Pool (`reference-downloads/`, `30+` Directories, `~2.4 GB`) & License Compliance Caveat

- **Safe Architecture/Skill Blueprints:** `superpowers` (MIT), `Understand-Anything` (MIT), `CLI-Anything` (MIT), `VoiceStudio`, `Vibe-Trading`, `coolify`, `saasfly` (MIT), `next-forge` (MIT), `expo-skills` (MIT), `obytes-react-native` (MIT), `react-native-reusables` (MIT), `assistant-ui` (MIT), `puck` (MIT), `impeccable` (Apache-2.0), `hallmark` (MIT), `google-m3-expressive-design-skill` (Apache-2.0), `andrej-karpathy-skills`, `cloudflare/security-audit-skill` (MIT), `dsh-wb-free-model` (MIT), `mcollina-skills` (MIT), `trailofbits-skills`.
- **Copyleft Isolation Enforced:** `getlago/lago` (**AGPL-3.0**) & `OpenMontage` (**GNU AGPL**) & `postiz-app` / `trypost` (**AGPL-3.0**) remain strictly design/concept benchmarks only with **zero source code imported**.
- **CRITICAL ACTIVE LICENSE RISK (`@ffmpeg/core@0.12.10`):** As documented in [`FFMPEG_LICENSE_AND_DISTRIBUTION_DECISION.md`](./FFMPEG_LICENSE_AND_DISTRIBUTION_DECISION.md), `public/ffmpeg/ffmpeg-core.wasm` (`32.2 MB`) ships upstream prebuilt **GPL-2.0-or-later** binaries inside Netlify's static root. **Action Required Before Commercial Launch:** Replace with MIT `WebCodecs` + `mp4-muxer` or custom `--disable-gpl` LGPL-2.1 FFmpeg WASM build.
