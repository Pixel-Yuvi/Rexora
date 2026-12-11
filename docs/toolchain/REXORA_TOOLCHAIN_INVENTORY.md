# REXORA — Complete Toolchain, Governance & Environment Inventory

**Audit Date:** 2026-12-08  
**Repository Root:** `C:\Users\<user>\Desktop\Project\Rexora` (`main` @ `b12c4f8`)  
**Host Environment:** Windows (Node `node.EXE`, Git `git.EXE`, Python `3.15` `python.EXE`, Chrome, WSL available)

---

## 1. Host Path & Environment Realities

1. **Workspace Path Mismatch:** Antigravity's default conversation working directory metadata points to `c:\Users\the owner\Desktop\Rexora` (**does not exist on disk**), causing direct `run_command` tool calls to fail (`no such directory`). Every valid CLI, build, Git, and test check runs inside `C:\Users\<user>\Desktop\Project\Rexora` via `run_workflow` (`Cwd` explicitly set).
2. **No Local `.env` Files Committed or Active:** `.env`, `.env.local`, and `server/.env` are absent from the repository root/server (`NOT PRESENT`), while [`server/.env.example`](./server/.env.example) cleanly documents all required secrets. As a result, Next `/api/ready` intentionally fails closed with HTTP `503` locally when Supabase credentials are omitted.
3. **Docker Absent on Windows Host:** `docker` CLI is `NOT FOUND`, blocking local containerized `supabase start` / live multi-session PostgreSQL RLS execution unless routed to an authorized disposable cloud branching/staging Supabase database.

---

## 2. Mandatory Engineering Governance Inspection

| Tool / Policy | Official Source / Location | Actual Runtime State Observed | Enforced Automatically or Manually? | Current Status |
| :--- | :--- | :--- | :--- | :--- |
| **Gravitas Core** | `https://github.com/udaysharmadev/Gravitas` (`Gravitas/`, `.agents/skills/gravitas/`) | `python .agents\skills\gravitas\scripts\doctor.py` exits `0` (`gravitas_core_detected: true`, SHA-256 `093c91dd...`), [`AGENTS.md`](./AGENTS.md) §0 mandates 6 invariants. | **Manual Policy Compliance Only** | **VERIFIED AND WORKING** *(Core Skill)* |
| **Gravitas Native Hooks** | `Gravitas/dist/gravitas-antigravity/` (`hooks.json`, `plugin.json`) | `doctor.py` reports `antigravity_cli_detected: false`, `gravitas_native_detected: false`, `native_hooks_available: false`. Also `hooks.json` invokes `python3` which is absent on Windows PATH and fails closed (`PreToolUse`/`Stop` block writes on missing runtime). | Not active | **BLOCKED** *(requires Linux/macOS or `agy` CLI + Windows `python3` alignment)* |
| **GSD Core** | `@opengsd/gsd-core` v1.20.1 (`.agents/gsd-core/`, `gsd` MCP) | `gsd_read_state` MCP call succeeds directly (`VERIFIED AND WORKING`); 62 `gsd-*` skills installed globally; `.agents/gsd-core/package.json` absent; `.planning/REQUIREMENTS.md` lagged at `0/40`. | Active via `gsd` MCP + updated `.planning/` state | **VERIFIED AND WORKING** |
| **CodeRabbit** | Global plugin `C:\Users\<user>\.gemini\config\plugins\coderabbit\` + `.agents/plugins/rexora-engineering/skills/coderabbit-review/` | Antigravity `coderabbit` plugin v1.2.0 installed with `code-reviewer` subagent & `autofix` skill (**used cleanly in Phase A, B, and C reviews**). Standalone `coderabbit` CLI (`coderabbit.exe`) is **NOT installed** on Windows (`NOT FOUND`). | Subagent fallback actively used (`AGENTS.md` Rule 3) | **PARTIALLY IMPLEMENTED** *(Plugin active; Windows standalone CLI absent)* |
| **Bounded Ralph Loops** | [`RALPH_LOOP_POLICY.md`](./RALPH_LOOP_POLICY.md) & `rexora-engineering/skills/ralph-iteration/` | Policy enforces max 4–5 bounded debug-test-fix loops. Followed manually during Jest/Playwright debugging. | Policy / Skill guidance | **VERIFIED AND WORKING** |
| **Specialist Agents & AI Council** | Antigravity subagents + `.agents/plugins/rexora-engineering/agents/` + `ai-council` MCP (`127.0.0.1:18900/v1`) + `opencode v2.4.2` | `code-reviewer` and `research` subagents verified working in Phase C. `ai-council` CLI (`scripts/ai-council.mjs`) and stdio MCP (`server.mjs`) **repaired & verified** returning live completions (`kilo-auto/free`, `nvidia/nemotron-3.5-lightning:free`, `openrouter/free`). | Active & verified | **VERIFIED AND WORKING** |

---

## 3. Development CLI & Testing Toolchain Matrix

| Requested item | Requested purpose | Installed/configured? | Actually used? | Evidence | Current status | Remaining action |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **Node.js / npm / npx** | Runtime, build, Jest & Playwright runner | Yes (`node.EXE`, `npm.CMD`, `npx.CMD`) | Yes | `npm --prefix server run typecheck`, `npm run build` (`rc=0`) | **VERIFIED AND WORKING** | None |
| **Git & Git Hooks** | Version control & commit hygiene | Yes (`git.EXE`); `.git/hooks/` empty (0 active hooks) | Yes | `git status --porcelain` (`857` items); no automated pre-commit hook | **PARTIALLY IMPLEMENTED** *(No local pre-commit hook configured)* | Decide if Husky / pre-commit `typecheck` hook desired before committing |
| **GitHub CLI (`gh`)** | Remote repo creation, visibility & PR ops | Binary installed (`C:\Program Files\GitHub CLI\gh.EXE`); **NOT logged in** | No | `gh auth status` exits `1`; `git remote -v` is empty | **CONFIGURED — NOT AUTHENTICATED** | Run `gh auth login` interactively with user participation |
| **TypeScript & ESLint** | Strict static analysis (`tsc --noEmit`, `--max-warnings 0`) | Yes (`typescript@5.7.3`, `eslint@9.20.0`) | Yes | Server `tsc` (`rc=0`), Root `tsc` (`rc=0`), ESLint (`rc=0`, 0 warnings) | **VERIFIED AND WORKING** | None |
| **Jest & Supertest (Server)** | Backend API, RBAC, scheduler & persistence integration tests | Yes (`jest@29.7.0`, `supertest@7.0.0`) | Yes | Post-edit run: `12/12` suites, `87/87` tests passed (`rc=0`) | **VERIFIED AND WORKING** | Add live staging Postgres RLS execution when Docker/staging authorized |
| **Playwright + Chrome** | Automated E2E, visual screenshots, console & mobile responsive verification | Yes (`@playwright/test@1.65.0`, Chrome channel) | Yes | Post-Phase-C run: `50 passed, 6 failed, 2 skipped (6.3m)` | **PARTIALLY IMPLEMENTED** *(Runner works; 6 Phase B/C E2E tests currently fail)* | Fix the 6 E2E route/selector regressions before closing Phase C |
| **Antigravity Built-in Browser** | Live visual inspection & OAuth/UI walkthrough | Available (`browser` subagent) | Yes | Used in 8 browser verification subagents (`final_step_*.png` evidence) | **VERIFIED AND WORKING** | Use on demand for live staging UI verification |
| **AI Council (`ofm` + `opencode v2.4.2`)** | Parallel 27-model free LLM + CLI coding council (`127.0.0.1:18900/v1`) | Yes (repaired `server.mjs` & `scripts/ai-council.mjs`) | Yes | Verified `COUNCIL_CLI_OK` (`1574ms`/`2229ms`/`9311ms`) & `MCP_OFM_OK` (`984ms`) | **VERIFIED AND WORKING** | Restart Antigravity MCP host to reload `server.mjs` into running desktop session |
| **Docker** | Local PostgreSQL / Supabase container execution | Missing (`NOT FOUND`) | No | `shutil.which("docker") -> None` | **MISSING** | Optional: Install Docker Desktop for Windows if local container RLS tests needed |
| **CodeRabbit Standalone CLI** | Local `coderabbit review` binary | Missing (`NOT FOUND`) | No (`coderabbit` plugin subagent used instead) | Absent from PATH and `%LOCALAPPDATA%\Programs\coderabbit` | **MISSING** *(Windows binary unsupported natively; requires WSL/Linux)* | Continue using `code-reviewer` plugin subagent or install CodeRabbit CLI inside WSL |
| **Supabase / Netlify Global CLIs** | Global CLI operations | Global CLIs `NOT FOUND` (executed via `npx` or MCP instead) | Used via `npx` & MCP | `supabase_mcp` and `netlify_netlify` MCPs are authenticated & callable | **VERIFIED AND WORKING** *(via MCP / `npx`)* | No global install needed |

---

## 4. Document Conflict & Hygiene Findings

1. **`PROJECT_RULES.md` vs Current Architecture:** [`PROJECT_RULES.md`](./PROJECT_RULES.md) still forbids Next.js and cites `C:\Users\<user>\Desktop\Rexora` cleanly, conflicting with [`AGENTS.md`](./AGENTS.md), [`package.json`](./package.json), and [`MOBILE_ARCHITECTURE.md`](./MOBILE_ARCHITECTURE.md).
2. **`AGENTS.md` Directory Note (`client/`):** [`AGENTS.md`](./AGENTS.md) §2 lists `client/`, whereas actual frontend source files live under root [`src/`](./src/).
3. **Uncommitted Working Tree:** All work since commit `b12c4f8` (`2026-11-10`) remains uncommitted (`857` dirty entries across `4.38 GB`, dominated by `reference-downloads/`, `.agents/`, `.next/`, and cloned benchmarks).
