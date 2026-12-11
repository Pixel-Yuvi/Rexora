# REXORA — Open-Source & Commercial Research Progress Audit

**Audit Date:** 2026-12-06  
**Expected Separate Research Workspace:** `C:\Users\<user>\Desktop\Project\Rexora-Research` — **MISSING** (contents were consolidated directly inside `C:\Users\<user>\Desktop\Project\Rexora\` under `reference-downloads/`, `research/`, `evidence/`, and top-level folders, bringing the active repo folder to `4,378.13 MB`).

---

## 1. Open-Source Social Management Repositories Audit

| Project & URL | Found / Cloned? | Local Path & Size | Inspected Commit & License | Findings & Architectural Study | State in Rexora Today | Remaining Investigation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Postiz**<br>`https://github.com/gitroomhq/postiz-app` | Partial extract (18 key files, no `.git`) | `postiz-app/` (`0.36 MB`) + legacy extract | **AGPL-3.0** (verified in `OPEN_SOURCE_LICENSE_AUDIT.md`) | Studied 2-phase container publishing (`postPending`/`checkPostStatus`/`finalizePost`), concurrent OAuth refresh locking (`RefreshIntegrationService`), typed analytics, and `start.mcp.ts` schema patterns. | **ARCHITECTURE CONCEPT ONLY.** Zero AGPL code copied. Real Meta/YouTube HTTP calls & Postgres token-refresh locks remain unimplemented in connectors. | Study real YouTube resumable upload error recovery & Meta webhook signature verification before connector implementation. |
| **Mixpost (Lite)**<br>`https://github.com/inovector/mixpost` | Full Git clone | `mixpost/` (`631 files`, `6.37 MB`) | **MIT** | Studied `PostVersionsTab.vue` per-account override tabs, `CalendarMonth` timezone-safe slot generation, and `SocialProvider` config builder. | **ADAPTED CONCEPT IN UI.** Per-account content override tabs (`ContentStudioPage.tsx`) & dynamic `CalendarPage.tsx` math implemented cleanly in React 19/TS with attribution in `SOURCE_ATTRIBUTION.md`. | Add Mixpost-style saved hashtag groups & media-folder taxonomy persistence in Supabase. |
| **TryPost / Pendpost**<br>`https://github.com/trypostit/trypost` | Partial extract (28 key files, no `.git`) | `trypost/` (`0.06 MB`) | **AGPL-3.0** (verified in `OPEN_SOURCE_LICENSE_AUDIT.md`) | Studied `AuthorizesMcpTool.php` fail-closed RBAC inheritance, approval-gate invariant (`PENDING_APPROVAL`), and `ReflowChannelQueue`. | **CONCEPT / RBAC PATTERN ONLY.** Zero AGPL code copied. Approval gate enforced in `postController.ts` / `rbacGuard.ts` (`PENDING_APPROVAL`), tested in Jest (`security.hardening.test.ts`); **MCP server itself not implemented in Rexora**. | Implement an original TypeScript Rexora MCP server (`stdio`/HTTP) reusing `rbacGuard` capability inheritance. |
| **Socioboard 5.0**<br>`https://github.com/Socioboard-developers/Socioboard-5.0` | `README.md` only (`_api_trees/` partial) | `Socioboard-5.0/` (`0.01 MB`) + `_api_trees/` | **GPL-3.0** | Examined high-level multi-DB legacy layout (`MongoDB` + `MySQL` + PHP). Rejected for GPLv3 copyleft & fragmented stack. | **REJECTED / ARCHIVED.** Zero code used. | None needed. |

---

## 2. Open-Source Motion & Video Repositories Audit

| Project & URL | Cloned / Installed? | Local Path & Size | License | Technical Evaluation | Integration State in Rexora | Remaining Investigation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Bang Motion**<br>`https://github.com/bangtutorial/bang-motion` | **Cloned & Installed Twice** (`bang_motion` git + `.agents/skills/bang-motion` + root copy) | `bang_motion/` (`4.15 MB`), `bang-motion/` (`6.5 MB`), `.agents/skills/bang-motion/` | **MIT** (`bang-motion/LICENSE`) | Vanilla HTML5 + GSAP 3.12 + SVG filters + Playwright `?debug=1` / `export-frames.mjs` stages. | **INSTALLED & USED FOR HTML PROMOS.** `public/rexora-motion.html` & `rexora-motion.webm` (`10.3 MB`) authored with this workflow; React Creative Studio uses **Anime.js v4** + SVG/Canvas/FFmpeg WASM instead of iframe GSAP templates. | Deduplicate redundant `bang-motion/` & `bang_motion/` copies from root. |
| **HyperFrames**<br>`https://github.com/heygen-com/hyperframes` & `OpenMontage` | `hyperframes/` partial (5 files) + `OpenMontage` git clone (`156.87 MB`, 92 skills synced) | `hyperframes/`, `reference-downloads/OpenMontage/` | HyperFrames spec: **Apache-2.0**; OpenMontage wrapper repo: **GNU AGPL** (`LICENSE`) | Studied `window.__hf = { duration, seek(t) }` deterministic frame capture, Chromium CDP screenshot loop, and FFmpeg encoding workflow. | **SEEK PROTOCOL ADAPTED.** `public/rexora-promo.html` implements `window.__hf.seek(t)` natively without copying OpenMontage AGPL code, rendered via Playwright Chromium + `@ffmpeg/core` WASM to `public/rexora-promo.mp4` (`15.0 MB`). Not yet wired inside interactive React `CreativeStudioPage` export button. | Expose `rexora-promo`-style multi-scene HTML composition export inside `CreativeStudioPage` using LGPL/Apache-safe rendering. |
| **Motion Canvas**<br>`https://github.com/motion-canvas/motion-canvas` | Partial metadata (2 `package.json` files) | `motion-canvas/` | **MIT** | Evaluated TypeScript generator coroutine Canvas2D engine. Deferred due to compiler/Vite build overhead inside main SaaS bundle. | **EVALUATED / DEFERRED.** Zero runtime integration. | Optional post-MVP technical data-story plugin. |
| **Motionity**<br>`https://github.com/alyssaxuu/motionity` | Examined metadata/source externally (referenced in `REFERENCE_PROJECT_CATALOG.md`) | Documented in `MOTION_VIDEO_ENGINE_RESEARCH.md` | **MIT** (unmaintained since `2022-09-12`) | Vanilla JS DOM mutator incompatible with React 19/TS. Layer/timeline sidebar inspected only as UX pattern. | **REJECTED FOR CODE.** Scrubber UX concepts inspired `MotionGeneratorPanel.tsx`. | None. |
| **Remotion**<br>`https://github.com/remotion-dev/remotion` | Partial metadata (`_api_trees/`) | Documented in `OPEN_SOURCE_LICENSE_AUDIT.md` | **Proprietary Remotion License** | Requires paid Company License (>3 employees) & bars derivative video SaaS tools. | **REJECTED (License Conflict).** Zero dependencies or code included in `package.json`. | Keep permanently excluded unless licensing terms change. |

---

## 3. Additional Downloaded Skill & Architecture Ecosystem (`reference-downloads/`, `2,411.74 MB`)

30 subdirectories sit in `reference-downloads/` (verified via `git remote get-url origin` and `git log -1`). Key groupings:
- **React Native / Mobile / SaaS Blueprints:** `expo-skills` (MIT, `1223b9b`), `obytes-react-native` (MIT, `fd9b358`), `react-native-reusables` (MIT, `7df9e76`), `saasfly` (MIT, `49f7e28`), `next-forge` (MIT, `f189de7`), `nhost` (partial README/LICENSE only, `11 files`), `supabase-agent-skills` (MIT, `c9be0e9`). Blueprint synthesized in `MOBILE_ARCHITECTURE.md`; actual React Native / Expo apps not yet built.
- **UI & Billing UX Patterns:** `assistant-ui` (MIT, `b0c21a2`, inspired `StudioAssistantPanel.tsx`), `puck` (MIT, `2d509ec`, inspired declarative JSON campaign blocks in `SettingsPage.tsx`), `lago` (**AGPL-3.0**, concept-only idempotent billing metering table in `SettingsPage.tsx` with zero source copied), `impeccable` (Apache-2.0, `63469aa`), `hallmark` (MIT, `04977e1`), `google-m3-expressive-design-skill` (`63db553`, `538.27 MB`), `unslop-skill` (MIT, `12a35cc`).
- **Engineering, Security, AI & Automation Skills:** `andrej-karpathy-skills` (`2c60614`), `superpowers` (MIT, `22f0b46`), `paperclip` (MIT, `4db307d5`, `309.34 MB`), `cloudflare/security-audit-skill` (MIT, `c1c8a8c`), `cloudflare-skills` (MIT, `47dfc2c`), `trailofbits-skills` (`149d7b2`, 99 skills), `anthropics-skills` (`c82f95b`), `vercel-agent-skills` (`5a37a63`), `marketing-skills` (MIT, `7f27586`), `mcollina-skills` (MIT, `c75d70d`), `web-quality-skills` (MIT, `afa8da9`), `n8n-skills` (Apache-2.0, `626f50f`), `nod` (`00e4727`), `farmage-opencode-skills` (MIT, `2ec1473`), `fast-anything` (MIT/Apache-2.0, `029942b`), `pollinations` (MIT, `827865d`), `dsh-wb-free-model` (MIT, `3ab09c9`), `dsh-opencode-free-model` (MIT, `abb9548`), `awesome-agent-skills` (MIT, `e299ea5`). *(Also empty leftover placeholder `product-launch-motion` `3 files` / `alirezarezvani-claude-skills` removed earlier; `product-launch-motion` partial metadata dir remains.)*

---

## 4. Commercial Product Browser Research (`evidence/`)

Inspection conducted on `2026-11-18` via Chromium capture script (`evidence/capture.cjs`) producing `evidence/ux-audit.json` and 14 screenshots (`*-desktop.png`, `*-mobile.png`):

| Commercial Product | Website Visited? | Live Auth Demo Explored? | Pages Inspected & Captured | Design & Workflow Takeaways Incorporated | Unresearched Areas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Buffer** | **Yes** (HTTP 200) | No | Public homepage (`buffer-desktop.png`, `buffer-mobile.png`) | Distraction-free composer, per-channel caption customization, clean navigation | Authenticated queue/analytics UX |
| **FeedHive** | **Yes** (HTTP 200) | No | Public homepage (`feedhive-desktop.png`, `feedhive-mobile.png`) | AI assistant placement in composer, automation triggers & Plus Jakarta Sans/Inter pairing | Live post recycling rules UI |
| **Sprout Social** | **Yes** (HTTP 200) | No | Public homepage (`sproutsocial-desktop.png`, `sproutsocial-mobile.png`) | Approval gate rigor & unified contextual drawer inspection | Enterprise CRM inbox flows |
| **Ocoya** | **Yes** (HTTP 200) | No | Public homepage (`ocoya-desktop.png`, `ocoya-mobile.png`) | Near-black `rgb(9, 9, 11)` SaaS dark surface contrast | Interactive template studio |
| **Jitter** | **Yes** (HTTP 200) | No | Public homepage (`jitter-desktop.png`, `jitter-mobile.png`) | Crisp kinetic counter presets & web motion simplicity | Authenticated timeline keyframing |
| **Creatomate** | **Yes** (HTTP 200) | No | Public homepage (`creatomate-desktop.png`, `creatomate-mobile.png`) | Parametric JSON template schema (`headline`, `accent`, `aspectRatio`) | Bulk spreadsheet render API |
| **Rive** | **Yes** (HTTP 202 / `rive.app` 200) | No | Public homepage (`rive-desktop.png`, `rive-mobile.png`) | 4-step iterative prompt → preview → notes → shape UX | Live `.riv` state-machine runtime |
| **Metricool** | **Attempted — Timed Out** | No | `metricool.com` timed out (`15000ms` exceeded in `ux-audit.json`) | Documented statically from `COMPETITOR_RESEARCH.md` (analytics depth, competitor tabs) | Live DOM/mobile inspection |
| **Later** | **Attempted — Timed Out** | No | `later.com` screenshot timed out (`30000ms` exceeded in `ux-audit.json`) | Visual grid calendar & media drag-drop patterns modeled conceptually | Authenticated visual planner UI |
| **Hootsuite** | **Attempted — Timed Out** | No | `hootsuite.com` timed out (`15000ms` exceeded in `ux-audit.json`) | Documented statically as legacy multi-stream anti-pattern benchmark | Live modern Hootsuite UI |

**Audit Conclusion on Commercial Research:** All 7 successful commercial inspections captured **public marketing homepages and typography/DOM tokens only** — zero authenticated commercial product dashboards were inspected directly.
