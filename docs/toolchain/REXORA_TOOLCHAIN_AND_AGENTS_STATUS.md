# REXORA — Toolchain, Skills, Agents, Plugins & MCP Audit

**Audit Date:** 2026-12-06  
**System Host Note:** Antigravity workspace prompt config references `c:\Users\Yuvraj\Desktop\Rexora` (**does not exist on disk**), causing built-in `run_command` to fail at launch; actual Git repository resides at `C:\Users\Yuvraj\Desktop\Project\Rexora`.

---

## 1. Installed AI Skill Roots Summary

Global skill distribution verified cleanly across all 6 system skill roots:

| Skill Root Path | Total Skill Directories | Key Packs Synced |
| :--- | :---: | :--- |
| `C:\Users\Yuvraj\.agents\skills` | **1,548** | Base platform skills + Karpathy, Security Audit, Hallmark, M3 Expressive, Fast Anything, Pollinations, Nod/n8n, Trail of Bits, Paperclip, Superpowers, Impeccable, OpenMontage, Expo, Vercel, Anthropics, Marketing, Web Quality, Cloudflare, Collina, DSH Free Model |
| `C:\Users\Yuvraj\.claude\skills` | **1,544** | Same universal sync |
| `C:\Users\Yuvraj\.cursor\skills` | **915** | Same synced curated skills + `.cursor/rules/karpathy-guidelines.mdc` |
| `C:\Users\Yuvraj\.codex\skills` | **879** | Same synced curated skills |
| `C:\Users\Yuvraj\.gemini\config\skills` | **576** | Built-in/GSD + synced curated skills |
| `C:\Users\Yuvraj\Desktop\Project\Rexora\.agents\skills` | **549** | Gravitas, Bang Motion, UI/UX Pro Max, Karpathy, Security Audit, Hallmark, M3 Expressive, Trail of Bits (99), Nod, DSH Free Model, etc., registered via [`.agents/skills.json`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/.agents/skills.json) |

---

## 2. Core Engineering & Governance Runtimes

### A. Gravitas (`udaysharmadev/Gravitas`, MIT)
- **Installation:** Installed in **both** [`Gravitas/`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/Gravitas) (full Git clone, 622 files) and [`.agents/skills/gravitas/`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/.agents/skills/gravitas/SKILL.md).
- **Mandatory Codification:** [`AGENTS.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/AGENTS.md#L11-L24) Section 0 enforces Gravitas Golden Rules, chained by [`CLAUDE.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/CLAUDE.md) and [`GEMINI.md`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/GEMINI.md).
- **Diagnostic Output (`python .agents\skills\gravitas\scripts\doctor.py`, run `2026-12-06`):** `EXIT=0`, `gravitas_core_detected: true`, `canonical_skill_sha256: 093c91dd...74553`; `gravitas_native_detected: false`, `antigravity_cli_detected: false`, `native_hooks_available: false`. (Core skill guidelines **followed** manually in engineering turns; automatic native runtime hooks not active.)

### B. GSD Core (`@opengsd/gsd-core` v1.20.1)
- **Installation:** `62` `gsd-*` skills verified under `C:\Users\Yuvraj\.gemini\config\skills\`; MCP definitions (`gsd`, `rexora-engineering_gsd`) present on disk.
- **Planning State Reality:** `.planning/` holds `PROJECT.md`, `REQUIREMENTS.md`, `config.json`, and `PHASE_FFMPEG_CLIPPER_V2_PLAN.md`, while `planning/` holds 16 Ground State Prompts and extensive specs.
- **CRITICAL DRIFT:** `.planning/REQUIREMENTS.md` still has **`0/40` requirements checked off (`- [ ]`)** despite 6+ weeks of implementation, `PROJECT.md` still labels `Prompt 00 [ACTIVE]`, and `.planning/ROADMAP.md` & `.planning/STATE.md` do **not** exist cleanly at expected paths (`ROADMAP.md` missing).

### C. Key Applied vs. Installed-Only Skills Audit

| Skill Domain / Name | Installed? | Read / Enforced During Work? | Concrete Tasks Used On |
| :--- | :---: | :--- | :--- |
| **Karpathy Guidelines** (`karpathy-guidelines`) | Yes (`.cursor/rules/` + 6 roots) | **Yes** | Surgical backend/frontend edits & scoping (`free-agent`, CORS guard) |
| **Impeccable** (`impeccable`) | Yes | **Yes** | `impeccable.cmd detect --json src` (`[]` zero tells) & Obsidian Slate palette cleanup |
| **Hallmark & Unslop** (`hallmark`, `unslop-skill`) | Yes | **Yes** (README/gates) | Guided anti-slop promo HTML design & `deslop score -a` (`0/100`) |
| **Security Audit** (`security-audit`, Trail of Bits 99 skills) | Yes | **Yes** (`SKILL.md` read) | CORS `*` prod fix, static XSS/`eval`/secret scan, header drift audit |
| **OpenMontage FFmpeg & HyperFrames / Bang Motion** | Yes | **Yes** | `Clipper v2`, `public/rexora-motion.html` & `public/rexora-promo.mp4` (`window.__hf` seek) |
| **M3 Expressive** (`material-3-expressive`) | Yes | **Yes** (`motion.md` read) | Promo transition & UI easing curve calibration (`cubic-bezier(0.16, 1, 0.3, 1)`) |
| **Pollinations & DSH Free Model** (`pollinations-api`, `dsh-free-model`) | Yes | **Yes** | Tested keyless `kilo-auto/free` / `nvidia/nemotron-3.5-lightning:free`, powering `/api/v1/ai/free-agent` |
| **Paperclip / Expo / Puck / Assistant-UI / Saasfly / Next-Forge** | Yes | **Partially Used (Patterns)** | `StudioAssistantPanel`, Settings Puck blocks & metering, `MOBILE_ARCHITECTURE.md`, Next.js API isolation |
| **Nod & n8n-skills / mcollina-skills / Marketing / Web Quality** | Yes (synced today) | Installed only (not yet applied to new app features in strict audit mode) | Ready for upcoming phases |

---

## 3. Agent Invocations During Conversation (`11` Subagents Logged)

Verified from session metadata (`Subagents (11 total)`):
- **`code-reviewer` (`ab590ff5`, `b94a6ef1`, `39a2c3eb`):** 3 independent & CodeRabbit code-review subagent runs completed (`running: false`).
- **`browser` (`ee109d92`, `2a058695`, `f8dc2bf7`, `8e680de5`, `421d38da`, `e2883f40`, `252a7b73`, `7f639858`):** 8 live browser subagents verified deployed Netlify routes, console errors, OAuth redirects, 3D UI, OpenGame minimal login, and FFmpeg WASM E2E (`running: false`). Browser screenshots saved cleanly under `<appDataDir>/brain/<id>/browser_evidence/`.
- **Failures / Abandonments:** None left running (`0` orphaned running subagents); earlier background workflow timeouts (`task-7880`, `task-7975`, `task-8018`, `task-8028`, `task-8117`) were each diagnosed and superseded by clean completions (`task-7895`, `task-7988`, `task-8032`, `task-8052`, `task-8129`).

---

## 4. MCP Servers, CLIs & External Plugins Status

| Tool / MCP / Plugin | Available on Disk? | Connected / Authenticated? | Actually Used on Rexora? | Purpose & Verified Capability | Current Limitation |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Playwright (`@playwright/test@1.65.0`) + Local Chrome** | Yes | N/A (local binary) | **Yes** | E2E regression (`40/42`), visual screenshots (`19` PNGs), promo MP4 capture, live browser checks | Requires `{ channel: 'chrome' }` on Windows (bundled Chromium not relied upon) |
| **Netlify CLI (`npx netlify`)** | Yes | **Yes** (`Yuvraj Verma`, `uvrajgaming237@gmail.com`) | **Yes** | Production deploys (`6b150e10...`), `status`, `listSiteDeploys` | Plaintext auth token in `%APPDATA%\netlify\Config\config.json` |
| **Netlify MCP (`netlify_netlify`)** | Yes (schemas on disk) | Configured | Available (CLI used instead) | Site deploy & observability tools | Not primary workflow driver |
| **Supabase MCP (`supabase_mcp`)** | Yes (schemas on disk) | Available in MCP registry | **Indirect / Unverified remote SQL run via MCP** | Postgres migrations (`001`–`006`), SQL RPCs, RLS inspection | Schema alignment of remote live DB tables (`005` & `006`) not directly audited via SQL query in this turn |
| **CodeRabbit Plugin (`coderabbit`)** | Yes | Installed plugin | **Yes** (via subagent `39a2c3eb`) | Automated PR/code review checks | CLI/GitHub PR hooks not enforced in CI workflow yet |
| **GitHub Readonly MCP (`rexora-engineering_github-readonly`)** | Yes | **Disconnected / Auth Failed** (historical `Bad credentials` reported Nov 11) | No | Read-only repo checks | Local `git` CLI worked cleanly via `run_workflow` instead |
| **Figma (`figma_figma`) / Vercel (`vercel-plugin`)** | Yes | `vercel-plugin` unauthenticated (needs sign-in); Figma available | No | Design-to-code & Vercel ops | Rexora is deployed on Netlify, not Vercel |
| **Context7 / GSD (`gsd`, `rexora-engineering_gsd`) / Firebase / Flutter / Dart / Google Workspace (`gcalendar`, `gdocs`, `gdrive`, `gsheets`, `gslides`)** | Yes | Google Workspace plugins **not connected** (`list_plugin_accounts`) | Partial (`gsd` skills) | Docs, planning & external workspace adapters | Google Workspace & Firebase unused in Rexora |
