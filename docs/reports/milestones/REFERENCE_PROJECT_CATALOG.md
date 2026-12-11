# REXORA — Reference Project Catalog & Research Classification

**Research Workspace:** `C:\Users\Yuvraj\Desktop\Project\Rexora-Research`  
**Date:** 2026-11-29  
**Governance:** Gravitas + GSD Core v1.20.1 (`AGENTS.md`, Part 2–4)

---

## 1. Open-Source Social Media & Governance References

| Project | Repository | Local Research Path | Observed Stack | Classification | Rationale |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Gravitas** | `udaysharmadev/Gravitas` | `Rexora-Research/Gravitas` + `Rexora/.agents/skills/gravitas` | Python / Agent Skills / Hooks | **DIRECT REUSE** (MIT) | Installed as mandatory engineering reliability runtime and verified via `doctor.py`. |
| **Postiz** | `gitroomhq/postiz-app` | `Rexora-Research/postiz-app` | Next.js, NestJS, Prisma/Postgres, Temporal, Mastra MCP | **ADAPTABLE PATTERN** (AGPL-3.0) | Copyleft AGPL prohibits code copying into proprietary Rexora; studied for 2-phase publishing (`postPending`/`checkPostStatus`/`finalizePost`), concurrent OAuth refresh locking (`RefreshIntegrationService`), typed analytics breakdowns, and MCP tool schema patterns. |
| **Mixpost (Lite)** | `inovector/mixpost` | `Rexora-Research/mixpost` | PHP 8.2 / Laravel / Inertia + Vue 3 / Tailwind v4 | **DIRECT REUSE / ADAPTABLE PATTERN** (MIT) | Permissive MIT license; studied for clean `PostVersionsTab` per-account override UX, timezone-aware `CalendarMonth` cell generation, and `SocialProvider` config builder. Pro features excluded from public MIT repo. |
| **TryPost / Pendpost** | `trypostit/trypost` | `Rexora-Research/trypost` | PHP / Laravel MCP + React/TS REST API | **ADAPTABLE PATTERN** (AGPL-3.0) | Copyleft AGPL prohibits code copying; studied for `TryPostServer` MCP tool granularity (~70 workspace-scoped tools), `AuthorizesMcpTool` fail-closed permission inheritance, `ApprovePost` approval-gate invariant (`pending_approval` when required), and `ReflowChannelQueue` channel-sorted mutex locks. |
| **Socioboard 5.0** | `Socioboard-developers/Socioboard-5.0` | `Rexora-Research/_api_trees/Socioboard-5.0` | Node.js / Express + MongoDB/MySQL + PHP | **REJECTED** (GPL-3.0) | Copyleft GPLv3, fragmented multi-DB legacy stack (`Mongo` + `MySQL` + PHP frontend). Only general concepts (RSS feeds, task/team separation) noted as high-level product background. |

---

## 2. Open-Source Motion Graphics & Programmatic Video References

| Project | Repository | Local Research Path | Observed Stack | Classification | Rationale |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Bang Motion** | `bangtutorial/bang-motion` | `Rexora/.agents/skills/bang-motion` & `Rexora/bang-motion` | HTML5, GSAP 3.12, SVG filters, CSS stages | **DIRECT REUSE** (MIT) | Already installed and verified (`rexora-motion.html`, 0 errors); ideal for agent-authored animated social templates & kinetic typography. |
| **HyperFrames** | `heygen-com/hyperframes` | `Rexora-Research/hyperframes` (key files + `DESIGN.md`) | TypeScript, HTML/CSS/GSAP, CDP headless capture, FFmpeg | **DIRECT REUSE / ADAPTABLE PATTERN** (Apache-2.0) | Permissive Apache-2.0 license with clean `window.__hf` seek protocol, lightweight `@hyperframes/player` preview, and modular optional CLI/cloud rendering. |
| **Motion Canvas** | `motion-canvas/motion-canvas` | `Rexora-Research/motion-canvas` | TypeScript, Canvas2D, Signal Engine, Vite plugin | **ADAPTABLE PATTERN** (MIT) | Permissive MIT; suited for technical/chart programmatic animations if specialized canvas explainers are added later. |
| **Motionity** | `alyssaxuu/motionity` | `Rexora-Research/motionity` (`src/js` + `LICENSE`) | Vanilla JS, Canvas, `webm-writer2.js`, Lottie | **DESIGN INSPIRATION / REJECTED FOR CODE** (MIT, unmaintained) | Last pushed `2022-09-12`; vanilla JS DOM editor is unsuitable for Rexora's React 19 + TS architecture. UI layer/keyframe UX used for inspiration only. |
| **Remotion** | `remotion-dev/remotion` | `Rexora-Research/_api_trees/remotion` | React, TypeScript, Rust compositor | **REJECTED** (Proprietary Remotion License) | Company License required for >3 employees, and copying/sublicensing derivatives for video-creation SaaS is explicitly disallowed without commercial agreement. |

---

## 3. Commercial Benchmarks Cataloged

* **Social SaaS:** Buffer, Sprout Social, Metricool, Later, FeedHive, Hootsuite, Ocoya (see `COMPETITOR_UI_RESEARCH.md` & `Rexora-Research/evidence/`).
* **Motion Tools:** Jitter (`jitter.video`), Creatomate (`creatomate.com`), Rive (`rive.app`) (see `MOTION_VIDEO_ENGINE_RESEARCH.md` & `Rexora-Research/evidence/`).
