# REXORA — Open-Source License & Code Reuse Governance Audit

**Audit Date:** 2026-11-29  
**Policy Basis:** Part 4 — Rexora intends to remain independently owned and proprietary unless explicitly decided otherwise. Every license below was verified directly from each repository's root `LICENSE` / `LICENSE.md` and `package.json` / `composer.json`.

---

## 1. License & Reuse Governance Matrix

| Project | Actual License (Verified File) | Code Reuse Permitted in Proprietary Rexora? | Important Restrictions & Obligations | Proposed Use & Classification |
| :--- | :--- | :--- | :--- | :--- |
| **Gravitas** (`udaysharmadev/Gravitas`) | **MIT** (`README.md` / repo metadata) | Yes (dev/agent tooling) | Preserve MIT copyright/permission notice. | **DIRECT REUSE** — Agent reliability skill & `doctor.py` diagnostic runtime. |
| **Postiz** (`gitroomhq/postiz-app`) | **AGPL-3.0** (`LICENSE`, `package.json`) | **NO** | Strong network copyleft (AGPLv3 §13): modified/derived network services must disclose complete Corresponding Source under AGPL-3.0. | **ADAPTABLE PATTERN / DESIGN INSPIRATION** — Never copy code or link packages. Independently engineer inspired patterns (OAuth refresh locking, two-phase async publishing, MCP schemas). |
| **Mixpost (Lite)** (`inovector/mixpost`) | **MIT** (`LICENSE.md`, `composer.json`) | **YES** (MIT portions with notice) | Must retain copyright notice (`Copyright (c) 2022-present, Dima Botezatu, Inovector`) and MIT license text. Mixpost Pro functionality is **not** included and remains commercial. | **ADAPTABLE PATTERN / DIRECT REUSE (Adapted)** — React/TS reimplementation of per-account `PostVersionsTab` & timezone-safe `CalendarMonth` slot logic with attribution in `SOURCE_ATTRIBUTION.md`. |
| **TryPost** (`trypostit/trypost`) | **AGPL-3.0** (`LICENSE.md`) | **NO** | Strong network copyleft (AGPLv3). Do not copy PHP/TS files or bundle TryPost MCP runtime directly. | **ADAPTABLE PATTERN** — Study permission-inherited MCP architecture, `pending_approval` safety gate, and queue reflow invariants; implement independently in Rexora TS. |
| **Socioboard 5.0** (`Socioboard-developers/Socioboard-5.0`) | **GPL-3.0** (`LICENSE`) | **NO** | Strong copyleft (GPLv3). Derivative works must be licensed under GPL-3.0. | **REJECTED** — Do not reuse code. |
| **Bang Motion** (`bangtutorial/bang-motion`) | **MIT** (`bang-motion/LICENSE`, `SKILL.md`) | **YES** (with notice) | Preserve Bang Tutorial MIT copyright notice; note bundled `references/` and CDN script dependencies (GSAP Standard License covers free web usage; verify Club/commercial SaaS export terms if selling SaaS video rendering). | **DIRECT REUSE** — Agent skill for HTML5 motion scenes & templates in Creative Studio. |
| **HyperFrames** (`heygen-com/hyperframes`) | **Apache-2.0** (`LICENSE`) | **YES** (with NOTICE & license copy) | Apache-2.0 §§4(a)–(d): retain copyright/patent notices, include Apache-2.0 license copy, state changes in modified files, preserve `NOTICE` if present. Check `ffmpeg` (LGPL/GPL depending on build) & Chrome runtime licensing for cloud rendering. | **DIRECT REUSE / ADAPTABLE PATTERN** — Preferred deterministic HTML-to-video runtime (`window.__hf` protocol + optional server/CLI FFmpeg rendering). |
| **Motion Canvas** (`motion-canvas/motion-canvas`) | **MIT** (`LICENSE`) | **YES** (with notice) | Preserve MIT copyright/permission notice. | **ADAPTABLE PATTERN** — Optional future programmatic 2D chart/explainer plugin; deferred for Milestone 6+ modularity. |
| **Motionity** (`alyssaxuu/motionity`) | **MIT** (`LICENSE`, Copyright 2022 Alyssa X) | Technically YES, **PRACTICALLY NO** | Preserve MIT notice. Unmaintained since `2022-09-12`; vanilla JS DOM mutator + older WebM writer dependencies. | **DESIGN INSPIRATION ONLY** — Do not import legacy JS codebase. |
| **Remotion** (`remotion-dev/remotion`) | **Remotion License** (`LICENSE.md`) | **NO** (without paid Company License + forbidden SaaS derivation) | Free only for individuals, non-profits, evaluation, or companies with <= 3 employees. Explicitly disallows copying/modifying Remotion to sell/license/sublicense a derivative tool. | **REJECTED** — Incompatible with Rexora's Creative Studio roadmap without paid commercial agreement. |

---

## 2. Third-Party Asset & Font Boundary Check

* **Rexora Brand Assets (`assets/branding/*`):** Proprietary to Rexora; keep Bull Horns R vector and Sovereign Dark Teal tokens unchanged.
* **Competitor Logos/UI:** Strictly excluded from Rexora (`Part 4.1` trademark boundaries). Official YouTube/Instagram/Facebook marks used solely according to respective platform brand guidelines inside OAuth & preview badges.
* **Existing Frontend Dependencies (`package.json`):** React 19, Next.js 15.5.29, Tailwind 3.4, Radix UI, TanStack Query, Lucide React, Motion (Framer Motion), Anime.js v4, Recharts — all MIT/ISC/Apache-2.0 compatible. Note GSAP CDN used in `public/rexora-motion.html` uses the standard no-charge GSAP license (not commercial Club plugins).

## Downloaded Reference Repositories (`reference-downloads/`) — April 2026 Audit

| Repository | License | Usage Policy in Rexora |
| --- | --- | --- |
| `pbakaus/impeccable` | Apache-2.0 | Installed as universal skill + design/lint rules (`impeccable detect`, typography & Obsidian Slate token refinement). |
| `saasfly/saasfly` | MIT | Reference for Next.js multi-tenant workspace SaaS settings & layout structure. |
| `expo/skills` | MIT | 23 official Expo Router, EAS build, deployment & RN UI skills installed universally (`MOBILE_ARCHITECTURE.md`). |
| `obytes/react-native-template-obytes` | MIT | Reference mobile template structure (Env/React Query/Auth/MMKV blueprint). |
| `vercel/next-forge` | MIT | Reference for Next.js App Router security/observability/env separation. |
| `founded-labs/react-native-reusables` | MIT | Cross-platform NativeWind UI primitive naming alignment. |
| `nhost/nhost` | MIT | Auth/storage integration pattern reference (`README.md` & docs only). |
| `getlago/lago` | **AGPL-3.0** | **CONCEPT / REST METERING SCHEMA ONLY** — ZERO source code copied. Clean-room idempotent `transaction_id` metering table implemented originally in `SettingsPage.tsx`. |
| `assistant-ui/assistant-ui` | MIT | Interactive Thread/Composer UX pattern implemented originally in `src/components/composer/StudioAssistantPanel.tsx`. |
| `puckeditor/puck` | MIT | Typed JSON block composer UX pattern implemented originally in `src/features/settings/SettingsPage.tsx`. |
| `supabase/agent-skills` | MIT | Postgres/Supabase best-practice skills installed universally across system agent directories. |
| `multica-ai/andrej-karpathy-skills` | Open Source Skill | Karpathy 4-principle coding guardrails installed universally (`karpathy-guidelines`) across agent folders and `.cursor/rules/`. |
| `cloudflare/security-audit-skill` | MIT | Threat-boundary and web/API security audit skill installed universally (`security-audit`). |
| `Nutlope/hallmark` | MIT | Anti-slop design craft & review skill installed universally (`hallmark`). |
| `abhixv/google-m3-expressive-design-skill` | Apache-2.0 / NOTICE | Material 3 Expressive spring physics & motion guidance (`material-3-expressive`) installed universally. |
| `EL4CTEO/fast-anything` | MIT / Apache-2.0 | Speed-focused workflow & scaffolding skill installed universally (`fast-anything`). |
| `pollinations/pollinations` | MIT | Pollinations API/SDK/video skills installed universally (`pollinations-api`, `pollinations-sdk`, `polli-video`). |
| `trexwb/dsh-wb-free-model` & `artorias-zj/dsh-opencode-free-model` | MIT | Anonymous/free-tier model routing reference (`nvidia/nemotron-3.5-lightning:free`, `kilo-auto/free` pattern with `reasoning.effort: "none"`) powering Rexora's keyless `/api/v1/ai/free-agent` endpoint cleanly. |
| `n8n-io/nod` & `n8n-io/skills` | Fair-Code / Apache-2.0 | Personal agent trust-vault patterns & official workflow/n8n node skills synced universally (`nod`, `n8n-*`). |
| `mcollina/skills` | MIT | 11 official Node.js, TypeScript, Fastify, OAuth & core skills synced universally. |
| `anthropics/skills` & `vercel-labs/agent-skills` | Open Source / MIT | Official Claude & Vercel React/Next.js/Web Design skills installed universally. |
| `coreyhaines31/marketingskills` & `addyosmani/web-quality-skills` | MIT | Verified launch marketing, SEO/CRO, Core Web Vitals, accessibility & web quality audit skills installed universally. |
| `0design/unslop-skill`, `farmage/opencode-skills`, `cloudflare/skills`, `trailofbits/skills` | MIT / Open Source | Unslop design guardrails, OpenCode workflows, Cloudflare Workers/security & Trail of Bits skills installed universally. |
