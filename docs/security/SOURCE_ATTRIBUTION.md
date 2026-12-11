# REXORA — Source Attribution & Third-Party Notices

**Updated:** 2026-11-29  
**Governance:** Part 4 & Part 10 Compliance Log

---

## 1. Directly Reused / Integrated MIT & Apache-2.0 Software

| Component | Upstream Project | Author / Copyright | License | Where Used / Referenced |
| :--- | :--- | :--- | :--- | :--- |
| **Gravitas Core Skill** | `udaysharmadev/Gravitas` | Gravitas Contributors | MIT | `.agents/skills/gravitas/` (diagnostic & engineering reliability runtime) |
| **Bang Motion Skill & Motion Stage Architecture** | `bangtutorial/bang-motion` | Bang Tutorial (`https://youtube.com/bangtutorial`) | MIT | `.agents/skills/bang-motion/`, `public/rexora-motion.html`, Creative Studio HTML/GSAP promo templates |
| **HyperFrames Seek Protocol Pattern (`window.__hf`)** | `heygen-com/hyperframes` | HeyGen / HyperFrames Contributors | Apache-2.0 | Inspiration & deterministic frame-seek interface pattern for Creative Studio templates (if `@hyperframes/*` packages are added in Milestone 6+, preserve Apache-2.0 LICENSE & NOTICE). |

## 2. Independently Implemented Design & Engineering Patterns (No Copied Source)

* **Per-Account Post Version Tabs & Dynamic Month Grid Math:** Inspired conceptually by MIT-licensed **Mixpost** (`inovector/mixpost`, Copyright © 2022–present Dima Botezatu, Inovector) and independently authored in React 19 + TypeScript for Rexora.
* **Concurrent OAuth Refresh Locking & Two-Phase Container Publish Concepts:** Architectural study of **Postiz** (`gitroomhq/postiz-app`, AGPL-3.0). Zero AGPL source code copied; implemented independently using Express + Supabase.
* **MCP Permission Inheritance & Approval Gate Invariants:** Architectural study of **TryPost** (`trypostit/trypost`, AGPL-3.0). Zero AGPL source code copied.
* **Commercial UX Benchmarks (Buffer, FeedHive, Sprout Social, Metricool, Later, Ocoya, Jitter, Creatomate, Rive):** General UX/workflow principles extracted via public pages; zero proprietary branding, assets, or source copied.

## 3. Core Frontend & Backend Packages (Permissive Licenses)

React 19, Vite, TypeScript, Tailwind CSS, Radix UI, TanStack Query, Lucide React, Motion, Recharts, Express, Zod, `@supabase/supabase-js`, Helmet, CORS, bcryptjs, jsonwebtoken — governed by their respective MIT / ISC / Apache-2.0 licenses in `package-lock.json` and `server/package-lock.json`.
