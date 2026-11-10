# REXORA — MCP Integration Registry & Roadmap
## Model Context Protocol Server Governance, Scoping, and Phased Rollout

**Date:** 2026-11-10  
**Status:** Active Registry  
**Configuration File:** `.agents/mcp_config.json` & `.agents/plugins/rexora-engineering/mcp_config.json`  

---

## 1. Governance Principles

All MCP server connections in Rexora adhere to four mandatory guardrails:
1. **Project Scoping:** All servers are defined in local project configuration files rather than global machine configs.
2. **Read-Only Defaults:** Tools are initiated with read-only permissions; write actions require explicit user confirmation.
3. **No Committed Credentials:** Credentials are injected via environment variables (`${GITHUB_TOKEN}`, `${SUPABASE_KEY}`).
4. **Phased Activation:** Servers are connected only when the target external infrastructure is actively under development.

---

## 2. Server Registry & Phased Roadmap

| MCP Server | Integration Phase | Current Status | Permission Scope | Capabilities & Purpose |
|:---|:---:|:---:|:---|:---|
| **`gsd`** | Prompt 00 | **ACTIVE** | Local Project Execution | GSD state tracking, workflow dispatch, subagent coordination. |
| **`github-readonly`** | Prompt 07 (NOW) | **CONFIGURED & SCOPED** | Read-Only | Read repository branches, commits, PRs, issues, and workflow runs via `@modelcontextprotocol/server-github`. |
| **`supabase`** | Prompt 09 | **DEFERRED (Prompt 09)** | Read-Only Schema / Dev Branch | Remote PostgreSQL schema introspection, migration planning, DDL verification. Connected when Supabase project is created. |
| **`netlify`** | Prompt 15 | **DEFERRED (Prompt 15)** | Read-Only Build / Deploy Preview | Inspect build logs, verify deploy preview URLs, edge CDN cache headers. Connected when Netlify site is provisioned. |
| **`browser`** | Built-in | **ACTIVE** | Local Headless Session | Built-in Antigravity `/browser` agent and Chrome DevTools integration. |

---

## 3. Server Configuration Details

### A. GSD Server (Active)
```json
{
  "command": "npx",
  "args": ["-y", "-p", "@opengsd/gsd-core", "gsd-mcp-server"]
}
```

### B. GitHub MCP Server (Active Scoped)
```json
{
  "command": "npx",
  "args": ["-y", "@modelcontextprotocol/server-github"],
  "env": {
    "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}"
  }
}
```
*Note: Configured for read-only repository inspection without broad write privileges.*

### C. Supabase MCP Server (Prompt 09 Roadmap)
```json
{
  "command": "npx",
  "args": ["-y", "@supabase/mcp-server"],
  "env": {
    "SUPABASE_ACCESS_TOKEN": "${SUPABASE_ACCESS_TOKEN}"
  }
}
```
*Rules: Connect only to dev/preview database; require human approval before applying migrations.*

### D. Netlify MCP Server (Prompt 15 Roadmap)
```json
{
  "command": "npx",
  "args": ["-y", "@netlify/mcp"],
  "env": {
    "NETLIFY_AUTH_TOKEN": "${NETLIFY_AUTH_TOKEN}"
  }
}
```
*Rules: Deploy preview inspection only; production deployment requires explicit authorization.*
