# REXORA — Motion Graphics & Programmatic Video Engine Research

**Audit Date:** 2026-11-29  
**Purpose:** Architect a modular, license-safe Creative Studio for Rexora that generates animated social promos, kinetic typography, and data stories without bloating the core SaaS bundle.

---

## 1. Engine Comparison Matrix

| Engine / Tool | Verified License | Runtime Stack | Deterministic Timeline | Agent-Authored Friendly? | Deployment & Weight Impact | Recommendation for Rexora |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Bang Motion** (`bangtutorial/bang-motion`) | **MIT** | Vanilla HTML5 + GSAP 3.12 + SVG filters + Three.js | Yes (`tl.time()`, `?debug=1` scrubber) | **Excellent** — purpose-built agent skill (`SKILL.md`, `opener-konsep.md`) | **Zero SPA bundle weight** — runs inside isolated sandboxed `<iframe>` or static HTML templates (`~45 KB`) | **PRIMARY AUTHORING LAYER** — Use Bang Motion templates & parametric parameters (`headline`, `accent`, `metrics`, `brandMark`, `cta`) for kinetic promos & product announcements. |
| **HyperFrames** (`heygen-com/hyperframes`) | **Apache-2.0** | TypeScript + HTML/CSS/GSAP (`window.__hf` seek protocol) + CDP/FFmpeg | **Yes (Frame-exact)** | **Excellent** — CLI, skills & agent-first composition (`@hyperframes/player` + `@hyperframes/engine`) | **Modular**: lightweight browser player for live preview; FFmpeg/Chrome rendering runs only on-demand in CLI/worker/cloud container (NOT Netlify static bundle) | **PRIMARY RENDERING & EXPORT PROTOCOL** — Adopt the `window.__hf` deterministic seek contract (`seek(time)`) & modular export worker architecture so Rexora HTML templates preview live in browser and optionally export to WebM/MP4 cleanly. |
| **Motion Canvas** (`motion-canvas/motion-canvas`) | **MIT** | TypeScript + Canvas2D generator coroutines + Vite | Yes | Moderate (requires TS coroutine compilation) | Medium (Canvas runtime + compiler bundle) | **OPTIONAL DATA-STORY ENGINE (Future)** — Useful if Rexora adds code-compiled technical explainers; lazy-loaded only if needed. |
| **Motionity** (`alyssaxuu/motionity`) | **MIT** (unmaintained since 2022) | Vanilla JS DOM + WebM writer + Pixabay | Canvas timeline | No | Legacy global JS scripts; high maintenance risk | **REJECTED FOR CODE** — Timeline layer/keyframe UX used strictly as visual design reference. |
| **Remotion** (`remotion-dev/remotion`) | **Remotion License** (Proprietary) | React + Node Chromium + Rust compositor | Yes | High | Heavy Rust/Chrome binary + paid Company License + forbidden SaaS derivative clause | **REJECTED** — License explicitly prohibits bundling/sublicensing a derivative video creation SaaS without a commercial enterprise license. |
| **Commercial Benchmarks** (Jitter, Creatomate, Rive) | Proprietary SaaS | Cloud API / WASM runtime | Yes | Rive (`01 Prompt -> 02 Watch build -> 03 Notes -> 04 Edit`) | N/A (external) | **UX INSPIRATION** — Adopt Creatomate's declarative **Template Parameter Schema** (`brandColor`, `headline`, `subheadline`, `metricValue`, `aspectRatio: '16:9' | '9:16' | '1:1'`) and Rive's iterative prompt + manual tweak UX. |

---

## 2. Final Creative Studio Architecture Decision

Rexora **must not** embed a heavy NLE video editor or Chromium/FFmpeg binary inside the main Netlify frontend or 10-second serverless functions (`PROJECT_RULES.md` §1.5).

**Chosen Modular Architecture (`src/features/creative/` — Lazy Loaded):**
1. **Parametric HTML/GSAP Motion Engine (`Bang Motion` MIT + `HyperFrames` Apache-2.0 `window.__hf` seek contract):**
   * Pre-built **Rexora Brand Motion Templates** (Product Launch 16:9, Vertical Reel Promo 9:16, Milestone Metrics Card 1:1, Kinetic Feature Announcement).
   * Declarative JSON parameters editable via clean React sidebar controls (headline, highlight pill word, primary brand color, workspace name, metric values, duration 10s–30s, aspect ratio `16:9` / `9:16` / `1:1`).
   * Sandboxed live `<iframe>` preview with real-time timeline scrubber (`?debug=1`), Play/Pause, Restart, and deterministic frame-seeking (`postMessage` / `window.tl.seek()`).
2. **Browser-Native Export & Direct Media Library Bridge:**
   * **Client-side / Zero-Server Export:** Export standalone single-file HTML bundle OR record deterministic WebM clip directly via browser `MediaRecorder` / `canvas` capture into **Rexora Media Library**, then attach directly to **Content Studio** & **Calendar**!
   * **Server-side / Worker MP4 Export (Optional Extension):** Keep `@hyperframes/engine` / Playwright + FFmpeg rendering isolated to a dedicated background worker / CLI job (`scripts/export-video`), never inside Netlify Edge/API functions.
