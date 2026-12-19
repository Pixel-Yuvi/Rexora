# Rexora rules for Kilo

`SOUL.md` (repository root) is the shared engineering standard. `AGENTS.md` holds the
technical rules. `PROJECT_RULES.md` holds the invariants. Read all three before you edit.

- Consult ECC first (`ecc-guide` in `~/.agents/skills`), load the matching ECC `SKILL.md` before
  editing, and name the ECC skills used in the handoff. See `AGENT_SKILL_POLICY.md`.
- Run `npm run rag:search -- "words" 5` before an edit you do not already understand, and list
  the sources in your report.
- Change only the paths you were given.
- Run the checks and quote their output: `npm run typecheck`, `npm run lint`,
  `npm --prefix server test`, `npm run build` (add `npm run ai-os:verify` for agent tooling).
- A claim without a command result is `UNVERIFIED`.
- Never print, commit or index a secret.
