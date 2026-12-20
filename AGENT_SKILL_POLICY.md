# REXORA Agent Skill Policy

**Status:** canonical for skill activation. `AGENTS.md` is the technical rulebook; this file is the skill-specific source of truth.
**Updated:** 2026-12-19

## 1. One store, every agent

Every skill lives once in `~/.agents/skills`. Each agent location is one directory junction to it:
`~/.claude/skills`, `~/.config/opencode/skills`, `~/.gemini/skills`, `~/.kiro/skills`,
`~/.codex/skills`, `~/.cursor/skills`, `~/.copilot/skills`, `~/.freebuff/skills`,
`~/.kilo/skills`, and `<repo>/.agents/skills`.

- Do not install a skill into one agent's folder.
- Do not copy a skill into the repository.
- Run `npm run skills:consolidate` to audit and `npm run skills:consolidate:apply` to repair the junctions.
- Confirm a skill exists by reading `<store>/<skill>/SKILL.md`; otherwise report `UNVERIFIED`.

## 2. Kept agents

Only OpenCode, Google Antigravity and Freebuff are kept agents. MCP server configs for the other
agents (Claude Code, Cursor, Copilot, Kilo, Windsurf, Codex, VS Code, Kiro) were removed.

## 3. ECC collection — mandatory first stop

The ECC skill collection (`affaan-m/ECC`, MIT) is installed in the same canonical store.
Entrypoints: `ecc-guide` (routing and questions), `configure-ecc` (setup), `ecc-recipes` (workflows).

Every agent MUST:

1. Consult `ecc-guide` before choosing skills for any engineering task.
2. Load the matching ECC `SKILL.md` (and any local specialist skill) before editing code.
3. Name the ECC skill(s) consulted in the handoff.
4. Report `BLOCKED — <skill> missing` instead of improvising when a required skill is absent.

A handoff that does not name the ECC skill(s) consulted is incomplete and must be rejected by the reviewer/factory gate. This is policy enforcement; there is no runtime hook that blocks an edit.

## 4. Task routing

Routing uses the skills that exist in the canonical store:

- **UI design:** `design-md`, `impeccable`, `openui`.
- **UI review:** `web-design-guidelines` and `accessibility`.
- **Motion:** `motion-designer`, `motion-foundations`, `motion-patterns`.
- **Database & RLS:** `postgres-patterns`, `database-migrations`.
- **API:** `api-design`, `fastapi-patterns`.
- **Security:** `security-review`, `agent-security-hardening`.
- **Testing:** `agent-browser` (MCP mode `cmd /c agent-browser mcp`), `test-driven-development`.
- **ECC routing:** `ecc-guide`; **ECC setup:** `configure-ecc`; **ECC workflows:** `ecc-recipes`.

Skills that the policy previously routed to but that are not installed (`ui-ux-pro-max`,
`review-animations`, `supabase-postgres-best-practices`, `postgresql-table-design`,
`api-and-interface-design`, `security-and-hardening`) are removed from the routing.

## 5. Verification

- `npm run skills:consolidate` — store and junction audit.
- `npm run mcp:probe` — all configured MCP servers.
- `npm run ai-os:verify` — workforce and model routing checks.
- `npm run agents:sync:check` — kept-agent MCP config audit.
- `node scripts/agents-sync.mjs --compact` — compact the local agent session stores into `planning/AGENT_CONTEXT_COMPACT.md`.
