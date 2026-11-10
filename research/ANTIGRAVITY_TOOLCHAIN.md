# REXORA — Antigravity Toolchain & Environment Matrix
## Verified Status of Skills, Plugins, MCP Servers, CLIs, and Test Harnesses

**Date:** 2026-11-10  
**Environment:** Windows 11 | Google Antigravity 2.0 | GSD Core v1.20.1  
**Workspace:** `C:\Users\Yuvraj\Desktop\Rexora-GroundUp`  

---

## 1. Toolchain Taxonomy & Component Differentiation

To prevent conflation between different Antigravity extensibility mechanisms, the Rexora toolchain distinguishes four distinct categories:

| Category | Definition | Discovery Path | Lifecycle Scope |
|:---|:---|:---|:---|
| **SKILLS** | Markdown instruction sets (`SKILL.md`) providing task-specific domain knowledge and workflows. | `.agents/skills/`, `~/.gemini/config/skills/`, builtin | Activated on demand per task domain |
| **PLUGINS** | Namespaced bundles uniting skills, agents, rules, MCP servers, and hooks that install and enable as a single unit. | `.agents/plugins/`, `~/.gemini/config/plugins/` | Toggled on/off as an integrated unit |
| **MCP SERVERS** | Model Context Protocol servers exposing external tools, database inspection, and third-party APIs. | `mcp_config.json` (workspace/plugin scoped) | Managed connections with least-privilege scoping |
| **CLIs & RUNTIMES** | Native executables executing locally in PowerShell (`node`, `git`, `coderabbit`, `playwright`, `agy`). | Local machine PATH / `%LOCALAPPDATA%` | Subprocess execution |

---

## 2. Command-Line Tools Status

| Tool | Version | Executable Location | Verification Status | Operational Role |
|:---|:---:|:---|:---:|:---|
| **Node.js** | `v22.14.0` | Global PATH | **ACTIVE & VERIFIED** | JavaScript / TypeScript execution engine |
| **npm** | `v10.9.2` | Global PATH | **ACTIVE & VERIFIED** | Package dependency manager |
| **Git** | `2.47.1` | Global PATH | **ACTIVE & VERIFIED** | Version control & atomic commit checkpoints |
| **Google Antigravity CLI (`agy`)** | `1.4.3` | `C:\Users\Yuvraj\.gemini\bin\agy.exe` | **ACTIVE & VERIFIED** | Plugin validation (`agy plugin validate --strict`), management |
| **CodeRabbit CLI** | `0.9.4` | `%LOCALAPPDATA%\Programs\coderabbit\coderabbit.exe` | **INSTALLED & VERIFIED** | Independent AI code reviews, local `doctor` check passing |
| **Playwright Test** | `1.65.0` | Local `node_modules/.bin/playwright` | **INSTALLED & VERIFIED** | Automated E2E testing, responsive QA, visual captures |
| **GSD Core Engine** | `1.20.1` | Project local `.agents/gsd-core` | **ACTIVE & VERIFIED** | Milestone planning, subagent orchestration |

---

## 3. Verified Specialist Skills

### Project-Scoped Skills (`.agents/skills/`):
- `ui-ux-pro-max`: Design intelligence, color token formulation, bento layout design.
- `web-design-guidelines`: UI review checklist, UX heuristics, state validation.
- `review-animations`: Framer motion and CSS animation standards (Emil Kowalski philosophy).
- `react-best-practices`: React 19 performance patterns, hook memoization, bundle hygiene.
- `security-and-hardening`: OWASP controls, input sanitization, token security.
- `supabase` & `supabase-postgres-best-practices`: Database schema, PostgreSQL RLS policies.
- `postgresql-table-design`: Relational DDL design, indexing strategies, foreign keys.
- `playwright-cli`: Browser automation and assertion recipes.

### Engineering Plugin Skills (`.agents/plugins/rexora-engineering/skills/`):
- `coderabbit-review`: CodeRabbit CLI invocation, triage, and fallback protocols.
- `ralph-iteration`: Bounded Ralph Wiggum test-driven repair cycles (max 4-5 iterations).
- `milestone-verification`: 7-stage quality gate verification checklist.
- `visual-quality-review`: Headless browser visual reference comparison.
- `secure-mcp-usage`: Least-privilege MCP server governance.
