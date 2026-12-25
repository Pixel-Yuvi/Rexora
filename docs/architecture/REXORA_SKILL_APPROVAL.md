# Rexora — Open Design & Skill Approval Matrix

**Updated:** 2026-12-25  
**Decision Owner:** Antigravity (Principal Architect)  
**Action Owner for Installs/Removals:** Freebuff  
**Canonical Skill Store:** `C:\Users\Yuvraj\.agents\skills` (**39 curated skills**, ~`3.8 MB` total)

---

## 1. Local Tool Evaluations

### Open Design (`v0.27.4`)
- **Verified Install Location:** `C:\Users\Yuvraj\AppData\Local\Programs\Open Design\Open Design.exe` (`223 MB` Electron app).
- **Config / Data:** `%APPDATA%\Open Design\namespaces\release-stable-win\data\` — currently empty (`skills/`, `design-systems/`, `projects/`, `plugins/` have zero entries).
- **Config Telemetry Note:** `resources/open-design-config.json` includes telemetry relay (`telemetry.open-design.ai`) and PostHog configuration.
- **Decision:** **DEFER (preserve local installation; do NOT wire into Rexora repo or runtime).** It is a standalone desktop canvas tool with an empty local state. Designers may use it optionally for moodboards or static layout exploration, but it is not a repository dependency, build step, or MCP integration.

### OpenMontage
- **Repository Presence:** Absent from code/dependencies; referenced only in 3 historical Phase E docs (`docs/reports/phase-e/CREATIVE_STUDIO_{EXECUTION,LICENSE,REFERENCE_INVENTORY}_REPORT.md`).
- **Decision:** **REJECT / EXCLUDED.** Per owner mandate, OpenMontage is excluded from product architecture and design workflows.

### Stale Historical Reports Notice
- `research/SKILL_SCORECARD.md` and `research/SKILL_INSTALLATION_REPORT.md` (dated `2026-11-09`) reflect an obsolete GSD Core v1.20.1 / Vite environment. Do not follow their install commands.
- `AGENT_SKILL_POLICY.md:45` references `fastapi-patterns`, which is **not** installed in the canonical store (and Rexora uses Express/TypeScript, not FastAPI).

---

## 2. Candidate Skill Evaluation Matrix

| Skill / Candidate | Source / Status | License | Footprint | Overlap | Context Cost | Security / Risk | Decision | Rationale |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Core UI / Frontend (10)** — `frontend-design`, `frontend-patterns`, `frontend-a11y`, `accessibility`, `design-md`, `impeccable`, `openui`, `web-design-guidelines`, `tailwindcss-development`, `core-web-vitals` | Installed in `~/.agents/skills` | MIT / Apache-2.0 (mixed curated) | ~`2.9 MB` (`impeccable` alone is `2.2 MB`) | Moderate between `impeccable`/`design-md`/`frontend-design` | Low when loaded selectively (1–3 skills/task) | Low (markdown instructions) | **ALREADY AVAILABLE** | Keep for selective loading. Consider reviewing `impeccable` assets if disk size matters later. |
| **React / Next.js / TS (4)** — `react-best-practices`, `react-patterns`, `nextjs-turbopack`, `typescript-patterns` | Installed | MIT | ~`271 KB` | Low | Low | Low | **ALREADY AVAILABLE** | Directly match Rexora's Next.js 15 + React 19 + TS stack. |
| **Motion & Media (4)** — `motion-foundations`, `motion-patterns`, `motion-designer`, `video-editing`, `ffmpeg`, `short-video-distribution` | Installed | MIT | ~`313 KB` | Low | Low | Low (instructions only; no GPL binary bundled) | **ALREADY AVAILABLE** | Support motion system + local WebCodecs / FFmpeg recipe workflows. |
| **Backend & DB (4)** — `backend-patterns`, `api-design`, `api-connector-builder`, `error-handling`, `postgres-patterns`, `database-migrations` | Installed | MIT | ~`63 KB` | Low | Low | Low | **ALREADY AVAILABLE** | Match Express + Supabase Postgres architecture. |
| **Security & QA (7)** — `security-review`, `agent-security-hardening`, `web-perimeter-owasp-2025-audit`, `agent-browser`, `e2e-testing`, `react-testing`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`, `milestone-verification` | Installed | MIT / Apache-2.0 | ~`290 KB` | Low | Low | Low | **ALREADY AVAILABLE** | Core security, TDD, Playwright, and `agent-browser` QA suite. |
| **ECC Governance (3)** — `ecc-guide`, `configure-ecc`, `ecc-recipes` | Installed | MIT | ~`20 KB` | Low | Minimal | Low | **ALREADY AVAILABLE** | Required by `AGENT_SKILL_POLICY.md`. |
| **UI UX Pro Max** (`nextlevelbuilder/ui-ux-pro-max-skill`) | Not installed | MIT (per prior scorecard) | ~`1–5 MB` (Python search + CSVs) | **High** — overlaps `design-md` (`74` systems) + `impeccable` + `frontend-design` + `web-design-guidelines` | Medium | Executes Python scripts locally | **DEFER** | Only revisit if existing design skills (`impeccable` + `design-md` + `frontend-design`) prove insufficient after Phase 3 redesign review. |
| **Supabase official skills** (`supabase/agent-skills`: `supabase`, `supabase-postgres-best-practices`) | Currently NOT in `~/.agents/skills` (only in Antigravity plugin cache `C:\Users\Yuvraj\.gemini\config\plugins\supabase\skills\`) | Apache-2.0 | ~`<200 KB` | Moderate overlap with `postgres-patterns` + `database-migrations` | Low | Low | **APPROVE (Optional link/verify only)** | Already accessible to Antigravity via plugin; Freebuff may add to shared store **only if** it needs Supabase-specific RLS/SSR rules beyond `postgres-patterns`. |
| **Three.js / React Three Fiber skill** | External community candidates | Varies (verify per repo) | Small | None | Low | Medium (unvetted third-party skills can push heavy deps) | **DEFER** | Rexora deliberately avoids bundling Three.js/R3F into core dashboard routes; only evaluate if a dedicated lazy-loaded 3D marketing page is approved later. |
| **GSAP / Spline skill** | External | Proprietary / commercial license caveats (GSAP plugins, Spline cloud) | Small | Overlaps `motion-foundations` + `motion-patterns` | Low | License & bundle bloat | **REJECT** | `motion@12` + `animejs@4` + CSS cover Rexora's animation needs cleanly without licensing traps or extra dependencies. |
| **FastAPI skill** (`fastapi-patterns`) | Referenced in stale `AGENT_SKILL_POLICY.md:45` | — | — | None | — | Wrong stack | **REJECT** | Rexora's backend is Express + TypeScript, not Python/FastAPI. Freebuff should remove this line from `AGENT_SKILL_POLICY.md`. |
| **Bulk 1,000+ skill packs / Superpowers / gstack / OpenMontage** | External | Mixed | Large (`300+ MB`) | Extreme | High | Supply-chain & prompt-bloat risk | **REJECT** | Violates owner's lean curated-skill mandate. |

---

## 3. Concrete Action List for Freebuff

1. **Do NOT** install any bulk skill packs, GSAP/Spline skills, OpenMontage, or FastAPI skills.
2. **Optional only:** Verify whether `supabase-postgres-best-practices` (Apache-2.0) should be synced from the official `supabase/agent-skills` repo into `~/.agents/skills` so Freebuff/OpenCode share the exact Supabase RLS guidelines Antigravity already sees via plugin.
3. **Clean up stale reference:** Remove `fastapi-patterns` from `AGENT_SKILL_POLICY.md` once DR-045 staged changes are reconciled by the owner.
4. **Leave Open Design `0.27.4` untouched** on disk (not integrated into repo).
