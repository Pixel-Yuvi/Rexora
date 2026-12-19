---
inclusion: always
---

# Rexora engineering standard

Read `SOUL.md` in the repository root before any edit. It holds the shared engineering
principles and the evidence rules.

Then read `AGENTS.md` for the technical rules (worktrees, MCP servers, RAG-first, factory
gate, CEO/worker queue, model routing) and `PROJECT_RULES.md` for the invariants.

The ECC skill collection (`~/.agents/skills`, entrypoint `ecc-guide`) is mandatory on every task.
Consult it before choosing skills, load the matching `SKILL.md`, and name the ECC skills in the
handoff. See `AGENT_SKILL_POLICY.md`.

Non-negotiable, in one paragraph: retrieve from the local `rag` server before you change
code; read the real file before you edit it; stay inside your declared write scope; run
`npm run typecheck`, `npm run lint`, `npm --prefix server test` and `npm run build` before you
claim a change is complete; never claim a command ran when it did not; never commit a secret;
never route a free task to a paid model without an explicit opt-in; and report what you did
not check.
