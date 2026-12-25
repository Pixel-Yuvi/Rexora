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
- Use fast file search (editor search or `code_search`) before a broad read.
- Browser checks use `agent-browser` via `npx -y agent-browser` (not Chrome/Playwright channel checks). Use Playwright (`npx playwright test`) only for repeatable regression suites.
- Verify after the final edit: `npm run typecheck`, `npm run lint`, `npm --prefix server test`, `npm run build` as needed.
- Report exact results and anything not checked. Use `VERIFIED FACT`, `INFERENCE`, `PROPOSAL`, `UNVERIFIED`, `BLOCKED`.
- Never commit secrets or `.env` values. Preserve attribution and the PHANTOM baseline.
- Do not push, deploy, or change production infrastructure without explicit permission.
- One task, one worktree, one branch. Two agents never edit the same tree.
- No MCP servers are configured. Do not add or reinstall removed AI tools.
- Update `planning/EXECUTION_TRACKER.md`, `EXECUTION_STATUS.md`, and `planning/DECISION_LOG.md` after verified milestones.

## Repo map
- `src/` — React 19 + Next.js App Router frontend.
- `server/` — Express + TypeScript API.
- `supabase/` — migrations and RLS policies.
- `docs/` — architecture and guides.
- `planning/` — plans and decisions.
- `.agents/` — workspace rules and the shared skills junction.
- `.opencode/` — OpenCode project config.
- `.freebuff/` — Freebuff project config.

## Gates
- `npm run ai-os:verify` after changes to the agent/tool layer.
- `npm run agents:sync:check` after changes to the kept-agent MCP configs.
- `npm run factory:submit`, then a different agent runs `npm run factory:verify` for substantial changes.
- `npm run org -- dashboard` shows task owners and write scopes.
- Org, factory and model routing are CLI-only: `npm run org`, `npm run factory`, `npm run models`. They have no MCP server and no RAG index.

If a detail is missing here, read `docs/AGENT_REFERENCE.md`. Do not guess.
