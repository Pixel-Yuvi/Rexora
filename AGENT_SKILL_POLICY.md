# REXORA — Agent Skill Policy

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

## 2. ECC collection — mandatory first stop

The ECC skill collection (`affaan-m/ECC`, MIT) is installed in the same canonical store.
Entrypoints: `ecc-guide` (routing and questions), `configure-ecc` (setup), `ecc-recipes` (workflows).

Every agent MUST:

1. Consult `ecc-guide` before choosing skills for any engineering task.
2. Load the matching ECC `SKILL.md` (and any local specialist skill) before editing code.
3. Name the ECC skill(s) consulted in the handoff.
4. Report `BLOCKED — <skill> missing` instead of improvising when a required skill is absent.

A handoff that does not name the ECC skills consulted is incomplete and must be rejected by the reviewer/factory gate. This is policy enforcement; there is no runtime hook that blocks an edit.

## 3. Task routing

- **UI design:** `ui-ux-pro-max` via `.agents/skills/ui-ux-pro-max/scripts/search.py`.
- **UI review:** `web-design-guidelines` and `accessibility`.
- **Motion:** `review-animations`.
- **Database & RLS:** `supabase-postgres-best-practices` and `postgresql-table-design`.
- **API:** `api-and-interface-design` and `security-and-hardening`.
- **Testing:** `agent-browser` (MCP mode `cmd /c agent-browser mcp`).
- **ECC routing:** `ecc-guide`; **ECC setup:** `configure-ecc`.

## 4. Verification

- `npm run skills:consolidate` — store and junction audit.
- `npm run mcp:probe` — all configured MCP servers.
- `npm run rag:verify` — retrieval and agent config audit.
- `npm run ai-os:verify` — workforce, model routing and RAG checks.
