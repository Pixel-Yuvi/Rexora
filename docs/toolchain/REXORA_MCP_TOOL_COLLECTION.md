# REXORA — Top 20 MCP Tool Collection & Product MCP Server

**Last Verified:** 2026-12-08

---

## 1. Active Development & AI Council MCP Servers

- **Global Antigravity Config (`C:\Users\Yuvraj\.gemini\antigravity\mcp_config.json`):** `gsd`, `ai-council`.
- **Host Built-in / Connected MCP Servers:** `supabase_mcp`, `netlify_netlify`, `figma_figma`, `firebase-mcp-server`, `context7_context7`, `ai-council`, `gsd`, `gemini-api_gemini-api-docs`.
- **Rexora Product MCP Endpoint (`POST /api/v1/mcp`):** Newly implemented JSON-RPC 2.0 HTTP MCP server protected by `authMiddleware` + `requireRole(...)` (`server/src/mcp/rexoraMcpHandler.ts`).

---

## 2. Curated Top 20 MCP Tools for Rexora Engineering & Product Operations

| # | MCP Server | Tool Name | Purpose in Rexora |
| :---: | :--- | :--- | :--- |
| 1 | `rexora-product-mcp` (`/api/v1/mcp`) | `list_posts` | Workspace-scoped post listing (JWT + RBAC enforced) |
| 2 | `rexora-product-mcp` (`/api/v1/mcp`) | `create_draft_post` | RBAC-gated draft creation (`owner`/`admin`/`editor`) |
| 3 | `rexora-product-mcp` (`/api/v1/mcp`) | `list_channels` | List connected YouTube/Instagram/Facebook accounts |
| 4 | `rexora-product-mcp` (`/api/v1/mcp`) | `get_analytics_summary` | Real Postgres-backed analytics & provenance check |
| 5 | `rexora-product-mcp` (`/api/v1/mcp`) | `list_media` | List workspace Media Vault assets |
| 6 | `ai-council` | `ofm_list_models` | Query live free models from OFM gateway (`18900`) |
| 7 | `ai-council` | `ofm_subagent` | Run single free-model coding/review sub-query |
| 8 | `ai-council` | `ai_council_parallel` | Multi-model consensus across free OFM panelists |
| 9 | `ai-council` | `opencode_subagent` | Delegate headless OpenCode task over OFM |
| 10 | `gsd` | `gsd_invoke_command` | Execute GSD milestone & phase orchestration commands |
| 11 | `gsd` | `gsd_read_state` | Read `.planning/STATE.md` & phase metadata |
| 12 | `gsd` | `gsd_write_state` | Persist verified milestone state transitions |
| 13 | `supabase_mcp` | `list_tables` | Inspect PostgreSQL table structure |
| 14 | `supabase_mcp` | `list_migrations` | Verify applied SQL migrations |
| 15 | `supabase_mcp` | `apply_migration` | Controlled Postgres schema migration deployment |
| 16 | `supabase_mcp` | `execute_sql` | Inspect RLS policies and table indexes |
| 17 | `supabase_mcp` | `get_advisors` | Run Supabase security & performance advisors |
| 18 | `netlify_netlify` | `netlify-project-services-reader` | Inspect Netlify build/project settings (read-only) |
| 19 | `figma_figma` | `get_design_context` | Extract spacing, typography & design tokens |
| 20 | `figma_figma` | `get_variable_defs` | Map Figma CSS variables into Dark Bento tokens |
