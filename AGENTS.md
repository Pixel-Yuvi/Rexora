# AGENTS.md — REXORA (compact entrypoint)

Read these first, in order:

1. Shared global rules: `C:\Users\Yuvraj\.agent-shared\AGENT_CORE.md`
2. `SOUL.md` — evidence words and the completion contract.
3. `PROJECT_RULES.md` — permanent project rules.
4. Handoff when needed: `C:\Users\Yuvraj\.agent-shared\handoffs\Rexora\REXORA_MASTER_CONTEXT.md`
5. Full former `AGENTS.md` reference: `docs/AGENT_REFERENCE.md`

## Kept agents
Only OpenCode, Google Antigravity, and Freebuff are active on this PC.
Shared skills live once in `C:\Users\Yuvraj\.agents\skills`. Kept agents link to it.

## Non-negotiable rules
- Read the target file, callers, and tests before editing.
- Stay in scope. Never commit another agent's uncommitted work.
- Use fast file search (editor search, `rg`, or `code_search`) before a broad read.
- Use `agent-browser` for browser checks. Do not add another browser server.
- Use Context7 CLI for current library docs (`npx ctx7@latest library ...`, then `docs ...`).
- Verify after the final edit: `npm run typecheck`, `npm run lint`, `npm --prefix server test`, `npm run build` as needed.
- Report exact results and anything not checked. Use `VERIFIED FACT`, `INFERENCE`, `PROPOSAL`, `UNVERIFIED`, `BLOCKED`.
- Never commit secrets or `.env` values. Preserve attribution and the PHANTOM baseline.
- Do not push, deploy, or change production infrastructure without explicit permission.
- One task, one worktree, one branch. Two agents never edit the same tree.
- Update `planning/EXECUTION_TRACKER.md`, `EXECUTION_STATUS.md`, and `planning/DECISION_LOG.md` after verified milestones.

## Repo map
- `src/` — React 19 + Next.js App Router frontend.
- `server/` — Express + TypeScript API.
- `supabase/` — migrations and RLS policies.
- `docs/` — architecture and guides.
- `planning/` — plans and decisions.
- `.agents/` — shared skills junction, GSD agents, and Antigravity config.
- `.opencode/` — OpenCode project config.
- `.freebuff/` — Freebuff project config.

## Gates
- `npm run ai-os:verify` after changes to the agent/tool layer.
- `npm run agents:sync:check` after changes to the kept-agent MCP configs.
- `npm run factory:submit`, then a different agent runs `npm run factory:verify` for substantial changes.
- `npm run org -- dashboard` shows task owners and write scopes.

If a detail is missing here, read `docs/AGENT_REFERENCE.md`. Do not guess.
