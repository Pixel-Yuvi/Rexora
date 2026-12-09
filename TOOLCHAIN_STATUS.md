# REXORA — Toolchain, Gravitas, GSD & MCP Status

**Audit Date:** 2026-11-11  
**Active Repository:** `C:\Users\Yuvraj\Desktop\Project\Rexora`

---

## 1. GRAVITAS Golden Rule Status — **NOT INSTALLED**

| Check Item | Status | Observed Evidence |
| :--- | :---: | :--- |
| Official Repo | Reference Only | `https://github.com/udaysharmadev/Gravitas` |
| `.agents/skills/gravitas/SKILL.md` | **MISSING** | `read_file` returned `file does not exist` |
| `.agents/plugins/gravitas/plugin.json` | **MISSING** | `read_file` returned `file does not exist` |
| Gravitas Doctor Script Execution | **NOT EXECUTED** | Not installed locally + local CLI execution blocked by CWD mismatch |
| Native Antigravity Plugin / Hooks | **NOT INSTALLED** | Only `.agents/plugins/rexora-engineering/` exists on disk |
| Integration into `AGENTS.md` | **NOT INTEGRATED** | `AGENTS.md` L1–65 contains only the 20 Rexora rules (no Gravitas mandate yet) |
| Enforcement in This Audit Session | **Manual Methodological Adherence Only** | Followed strict read-only evidence & zero-fabrication rules while tool execution was limited |

---

## 2. GSD Core & Planning Files Status

| Artifact / Runtime | Status | Observed Evidence |
| :--- | :---: | :--- |
| `gsd` MCP Server | **ACTIVE & WORKING** | `gsd_read_state` successfully returned `.planning/config.json` |
| `.planning/PROJECT.md` | Exists | Found at repo `.planning/PROJECT.md` |
| `.planning/REQUIREMENTS.md` | Exists (Out of Date) | 40 v1 requirements listed, **all `[ ]` unchecked / `Pending`** (`ARCH-01` cites monorepo) |
| `.planning/ROADMAP.md` | **MISSING** | `read_file` returned `file does not exist` |
| `.planning/STATE.md` | **MISSING** | `read_file` returned `file does not exist` |
| `.agents/gsd-core/package.json` | **MISSING** | `read_file` returned `file does not exist` |
| `.agents/GEMINI.md` | **MISSING** | `read_file` returned `file does not exist` |

---

## 3. Skills, Plugins, CodeRabbit & Ralph Inventory

- **Local Skills (`.agents/skills/`):** Observed `SKILL.md` files for `ui-ux-pro-max`, `supabase`, `playwright-cli`, `web-design-guidelines`, `review-animations`, `react-best-practices`, `security-and-hardening`, `supabase-postgres-best-practices`, and `postgresql-table-design`.
- **Project Plugin (`.agents/plugins/rexora-engineering/`):** Contains `plugin.json`, `mcp_config.json`, `hooks.json`, `rules/AGENTS.md`, `skills/coderabbit-review`, `milestone-verification`, `ralph-iteration`, `secure-mcp-usage`, `visual-quality-review`, and specialist subagents (`code-reviewer`, `frontend-reviewer`, `qa-reviewer`, `security-reviewer`, `architecture-reviewer`).
- **CodeRabbit CLI & `agy` CLI:** Codified in `CODE_REVIEW_POLICY.md` (`%LOCALAPPDATA%\Programs\coderabbit\coderabbit.exe`). **Runtime availability, `coderabbit doctor`, auth status, and `agy plugin validate` could not be executed in this session due to the CWD shell blocker.**
- **Ralph Loop Policy:** Documented in `RALPH_LOOP_POLICY.md` (max 4–5 iterations with strict stop rules).

---

## 4. MCP Servers & Connected Accounts Audit

| Integration / MCP Server | Status | Direct Evidence |
| :--- | :---: | :--- |
| **`netlify_netlify`** | **CONNECTED & ACTIVE** | Queried site `8cc8c297-711a-410d-b752-12116d664c81`, deploy `6af3078cd88e67582773bba7`, and live edge/cron logs |
| **`gsd`** | **CONNECTED & ACTIVE** | `gsd_read_state` executed cleanly |
| **`rexora-engineering_github-readonly`** | **AUTH FAILED** | Returned `Authentication Failed: Bad credentials` |
| **Supabase MCP** | **NOT CONFIGURED** | Not listed in `.agents/mcp_config.json` or active MCP tools; live remote Postgres DB uninspected |
| **Google Workspace (`gcalendar`, `gdocs`, `gdrive`, `gsheets`, `gslides`)** | **NOT CONNECTED** | Reported `not connected` by `list_plugin_accounts` |
| **`vercel-plugin_vercel`** | **NOT CONNECTED** | Waiting on sign-in per `list_plugin_accounts` |
