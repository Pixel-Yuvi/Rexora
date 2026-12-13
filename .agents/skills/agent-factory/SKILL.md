---
name: agent-factory
description: Submit work to the shared factory gate and verify another agent claim. Use when you finish a change in Rexora, or when another agent asks you to check their claim.
---

# Agent Factory

Rexora has one verify loop for every agent. You change files, then open a claim.
A different agent re-runs the checks. The gate approves only when two distinct
agents approve.

Full guide: `docs/toolchain/AGENT_FACTORY.md`
Rules: `AGENTS.md` section 10

## Steps

1. Search first, so you edit the right file:

   ```bash
   npm run rag:search -- "words from the task" 5
   ```

   The index refreshes itself. Over MCP use `search_codebase`.

2. Make the small change. Run `npm run typecheck` and `npm run lint` yourself.

3. Open a claim:

   ```bash
   npm run factory:submit -- --agent <your-name> --task "short task" --summary "what changed, what you did not check"
   ```

   Pass `--files a.ts,b.ts` to be exact. Without it the claim takes every path in
   `git status`.

4. Ask a different agent to verify. The claim prints the exact command:

   ```bash
   npm run factory:verify -- <id> --by <other-agent>
   ```

   As the verifier: read the claim, then run the command. Add `--full` to include
   the production build. Read the failing tail before you call anything broken.

5. Check the state:

   ```bash
   npm run factory:status
   ```

## Rules

- Never verify your own claim. The program refuses it.
- Never hand-edit `.factory/`.
- A claim is bound to file hashes. If you edit a claimed file after the submit,
  open a new claim.
- The gate runs checks. It does not review design. Say what you did not see.
- The history is `planning/FACTORY_LEDGER.md`. Do not rewrite old rows.
