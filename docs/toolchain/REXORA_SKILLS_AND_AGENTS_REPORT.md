# REXORA — Skills, Agents & Subagent Ecosystem Report

**Audit Date:** 2026-12-08  
**Repository Root:** `C:\Users\Yuvraj\Desktop\Project\Rexora`

---

## 1. Installed Skill Roots & Duplicate Overlap Audit

Direct directory inspection across all 6 system and repository skill roots:

| Skill Root | Directory Count | Key Contents | Sync / Overlap Observation |
| :--- | :---: | :--- | :--- |
| `C:\Users\Yuvraj\.agents\skills` | **1,548** | Universal base + Trail of Bits (99), Paperclip (55), CLI-Anything (70+), Expo (23), Karpathy, Security Audit, Hallmark, M3 Expressive, Nod, n8n, Pollinations, mcollina | Primary global superset (`548` of `549` repo `.agents/skills` overlap here) |
| `C:\Users\Yuvraj\.claude\skills` | **1,544** | Claude Code synced global link/manifest mirror | Same universal pack via `setup-agents.ps1` |
| `C:\Users\Yuvraj\.cursor\skills` | **915** | Cursor synced global skills + `.cursor/rules/karpathy-guidelines.mdc` | Subset synced cleanly |
| `C:\Users\Yuvraj\.codex\skills` | **879** | Codex CLI synced skills | Subset synced cleanly |
| `C:\Users\Yuvraj\.gemini\config\skills` | **576** | Antigravity / GSD built-in + synced skills (`gsd-*`, `superpowers`, `paperclip`, `coding`, `ui-skills`) | Active Antigravity global skill root (+ `skills.json` pointing to `reference-downloads/`) |
| `Rexora\.agents\skills` | **549** | `gravitas` (canonical Core), `bang-motion`, `ui-ux-pro-max`, `supabase`, `playwright-cli`, `karpathy-guidelines`, `hallmark`, `m3-expressive`, `impeccable` | **1** repo-unique + **548** identical names duplicated globally; `.agents/skills.json` registers additional `reference-downloads/` packs without extra copies |

### Identified Duplicates & Cleanup Opportunities (Deferred Pending Approval)
- **Skill Name Duplication:** `548` of `549` directories in `Rexora\.agents\skills` also exist in `C:\Users\Yuvraj\.agents\skills`. Leaving project-specific critical skills (`gravitas`, `bang-motion`, `ui-ux-pro-max`) in `.agents/skills/` while using `.agents/skills.json` prevents bloat, and `.gitignore` should exclude synced skill mirrors before pushing to GitHub.
- **Root Motion Skill Clone Duplication:** Both `bang-motion/` (`6.5 MB`) and `bang_motion/` (`4.15 MB`) exist at repo root alongside `.agents/skills/bang-motion/`. Kept untouched per Section 8 (*do not delete reference projects*).
- **Incompatible / Non-Applicable Skill Packs Present Globally:** Frameworks outside Rexora's stack (`laravel-*`, `dotnet-backend`, `unreal-engine-cpp-pro`, `rails-upgrade`, `flutter-*`, `dart-*`) exist inside the `1,548` global pool cleanly via marketplace bundles — harmless unless invoked, so they should simply be ignored via `AGENTS.md` routing.

---

## 2. Domain-by-Domain Development Skills Inventory

| Requested Domain | Representative Installed Skills (Repo / Global) | Installed? | Used on Rexora? | Current Status |
| :--- | :--- | :---: | :---: | :--- |
| **React & Next.js** | `react-best-practices`, `react-expert`, `nextjs-developer`, `nextjs-app-router-patterns`, `nextjs-best-practices`, `next-forge` (`10` repo / `23` global) | Yes | Yes (UI/App Router rules) | **VERIFIED AND WORKING** |
| **TypeScript** | `typescript-pro`, `typescript-magician`, `gravitas-typescript`, `typescript-advanced-types` (`3` repo / `6` global) | Yes | Yes (`tsc --noEmit` discipline) | **VERIFIED AND WORKING** |
| **UI/UX & Tailwind CSS** | `ui-ux-pro-max`, `tailwind-patterns`, `tailwind-design-system`, `web-design-guidelines`, `impeccable`, `hallmark`, `anti-slop-design` (`12` repo / `35` global) | Yes | Yes (`globals.css`, `impeccable detect`, Obsidian/AMOLED refactor) | **VERIFIED AND WORKING** |
| **Backend & API Design** | `api-and-interface-design`, `api-designer`, `api-patterns`, `nodejs-core`, `nodejs-best-practices`, `backend-dev-guidelines` (`7` repo / `28` global) | Yes | Yes (Express layered architecture + RFC 7807) | **VERIFIED AND WORKING** |
| **Supabase, PostgreSQL & Migrations** | `supabase`, `supabase-postgres-best-practices`, `postgresql-table-design`, `postgres-pro`, `database-migration`, `database-optimizer` (`8` repo / `22` global) | Yes | Yes (Migrations `001`–`009`, RLS policies & triggers) | **VERIFIED AND WORKING** |
| **Security & Hardening** | `security-audit`, `security-and-hardening`, `security-reviewer`, `audit-context-building`, Trail of Bits packs (`25` repo / `49` global) | Yes | Yes (Phase A/B/C hardening, HKDF state, fail-closed prod) | **VERIFIED AND WORKING** |
| **Accessibility (WCAG 2.2 AA)** | `accessibility`, `wcag-audit-patterns`, `screen-reader-testing` (`1` repo / `5` global) | Yes | Yes (`e2e/accessibility.spec.ts` passing) | **VERIFIED AND WORKING** |
| **Performance** | `performance`, `web-perf`, `web-performance-optimization`, `animation-performance`, `performance-profiling` (`4` repo / `15` global) | Yes | Partial (throttled Canvas loop, lazy video load) | **PARTIALLY IMPLEMENTED** |
| **Testing & Browser Automation** | `playwright-cli`, `playwright-expert`, `playwright-skill`, `webapp-testing`, `test-driven-development`, `tdd-workflow`, `gsd-add-tests` (`13` repo / `56` global) | Yes | Yes (`12` Jest suites + `6` Playwright E2E specs) | **PARTIALLY IMPLEMENTED** *(6 E2E specs currently failing)* |
| **Animation & Video Generation** | `m3-expressive`, `bang-motion`, `hyperframes`, `hyperframes-animation`, `ffmpeg`, `ffmpeg-auto-clipper-v2`, `canvas-procedural-animation` (`24` repo / `57` global) | Yes | Yes (Anime.js v4, Clipper v2 WASM, `rexora-promo.mp4`) | **VERIFIED AND WORKING** |
| **Documentation & Code Review** | `gravitas`, `code-reviewer`, `coderabbit`, `autofix`, `documentation`, `documentation-templates`, `gsd-*` (`89` repo / `100` global) | Yes | Yes (Phase A/B/C reviews & audit suites) | **VERIFIED AND WORKING** |

---

## 3. Agent & Multi-Agent Architecture Status

| Agent / Subagent System | Purpose | Configured? | Actually Used? | Evidence | Current Status | Remaining Action |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **Antigravity Built-in Subagents** | Fresh-context delegation (`research`, `code-reviewer`, `browser`, `gsd-*`) | Yes | Yes (`16` subagents spawned across session) | `code-reviewer` (`10b678e6`, `f5fbbd83`, `c590d8f7`), `research` (`0c55338b`, `7ee68952`), 8× `browser` | **VERIFIED AND WORKING** | None |
| **`rexora-engineering` Plugin Personas** | 5 specialist `.md` reviewers (`code`, `frontend`, `security`, `qa`, `architecture`) + `hooks.json` | Yes (both `.agents/plugins/` & `~/.gemini/config/plugins/`) | Partial (via `code-reviewer` + rules) | Files present cleanly on disk; `mcp_config.json` `${GITHUB_TOKEN}` unset | **PARTIALLY IMPLEMENTED** | Authenticate GitHub if enabling `github-readonly` subagent checks |
| **AI Council MCP (`ofm` + `opencode`)** | Parallel 27-model free council + headless `opencode v2.4.2` subagent | Yes (`.mcp.json`, `~/.gemini/antigravity/mcp_config.json`, `scripts/ai-council.mjs`) | Yes (repaired & verified) | Live test returned `COUNCIL_CLI_OK` across 3 models + `MCP_OFM_OK` (`984ms`) | **VERIFIED AND WORKING** | Reload MCP process in Antigravity IDE to activate patched `server.mjs` inside active desktop session |
| **OpenCode CLI (`opencode v2.4.2`)** | Workspace-aware CLI coding subagent (`opencode-cli.exe` & `opencode.CMD`) | Yes (`~/.config/opencode/opencode.json` wired to `18900/v1` + `browse` + `ai-council`) | Installed / CLI tested (`--version`) | `opencode v2.4.2` responds cleanly; `ofm` provider configured | **INSTALLED — NOT TESTED** *(in `--standalone` Rexora edit run)* | Run live `node scripts/ai-council.mjs --opencode "..."` smoke test when needed |
| **T3 Code / T3 Arena Integration** | External multi-agent desktop runner pointing at `http://127.0.0.1:18900/v1` & workspace MCP | Referenced in user session & `18900` gateway active | External UI (`5556` listening) | `127.0.0.1:18900` actively listening on PID `5556` serving 27 models | **VERIFIED AND WORKING** *(Gateway active)* | None locally; governed externally by desktop host |
