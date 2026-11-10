# REXORA — Plugin Registry & Inventory
## Antigravity Plugins, Bundle Architecture, and Activation Matrix

**Date:** 2026-11-10  
**Verification Tool:** `agy.exe plugin list` (Google Antigravity CLI v1.4.3)  

---

## 1. Project Plugins

### `rexora-engineering` (Version 1.0.0)
- **Status:** **INSTALLED, VALIDATED & ENABLED**
- **Location:** `.agents/plugins/rexora-engineering/` and `~/.gemini/config/plugins/rexora-engineering/`
- **Validation:** `agy plugin validate .agents/plugins/rexora-engineering --strict` passed with **0 errors, 0 warnings**.
- **Manifest:**
  - **Skills (5):** `coderabbit-review`, `ralph-iteration`, `milestone-verification`, `visual-quality-review`, `secure-mcp-usage`
  - **Agents (5):** `code-reviewer`, `frontend-reviewer`, `security-reviewer`, `qa-reviewer`, `architecture-reviewer`
  - **Rules (1):** `rules/AGENTS.md` (20 permanent engineering rules)
  - **Hooks (1):** `SessionStart` environment verification hook
  - **MCP Servers (2):** `gsd`, `github-readonly`

---

## 2. Global Antigravity Ecosystem Plugins (Active in Environment)

| Plugin Name | Version | Source | Components Included | Role in Rexora Development |
|:---|:---:|:---:|:---|:---|
| **`rexora-engineering`** | `1.0.0` | Local Project | 5 skills, 5 agents, 1 rule, 2 MCPs, 1 hook | Master engineering quality system, CodeRabbit review, Ralph loop |
| **`netlify`** | `1.8.0` | Partner | 15 skills, 1 MCP server | Production deployment, caching, edge CDN (Prompt 15) |
| **`firebase`** | `1.0.3` | Official | 13 skills, 1 agent | Security rules reference & Firebase logic |
| **`figma`** | `2.2.174` | Partner | 16 skills, 1 MCP server | Design-to-code translation & visual token inspection |
| **`modern-web-guidance-plugin`** | `0.0.197` | Official | 2 skills | Modern web UX, accessibility & performance guidance |
| **`gemini-api`** | `2.4.0` | Official | 3 skills, 1 MCP server | AI assistance, prompt design, and multimodal logic |
| **`google-antigravity-sdk`** | `0.0.9` | Official | 1 skill | Multi-agent coordination and Antigravity SDK usage |
| **`gcalendar` / `gdocs` / `gdrive` / `gsheets` / `gslides`** | Official | Google Workspace integration suite | Project asset storage, external documentation |
| **`flutter` / `android-cli-plugin`** | Official | Mobile development plugins | Mobile device simulation reference |

---

## 3. Plugin Maintenance Guardrails

1. **Validation Prerequisite:** Every plugin modification must pass strict validation before activation:
   ```powershell
   & "C:\Users\Yuvraj\.gemini\bin\agy.exe" plugin validate .agents/plugins/rexora-engineering --strict
   ```
2. **Namespace Collision Prevention:** Plugin names reside in a shared namespace; names must remain strictly prefixed or unique.
3. **No Credential Bundling:** Secret keys or tokens must never be embedded in plugin manifests.
