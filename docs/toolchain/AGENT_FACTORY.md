# Agent Factory — agents check each other

This page explains the shared verify loop for every AI agent on this machine.
The loop is a program in this repository. It is not a rule that people must remember.

- Code: `scripts/factory-core.mjs` (logic), `scripts/factory.mjs` (command line),
  `scripts/rag-mcp.mjs` (the same tools over MCP).
- State: `.factory/` (raw claims, Git ignores it) and
  `planning/FACTORY_LEDGER.md` (readable history, tracked by Git).

## 1. The roles

| Role | Who | What it does |
| :-- | :-- | :-- |
| Worker | any agent | Changes files, then opens a claim. |
| Verifier | a different agent | Re-runs the checks on the tree, records a verdict. |
| Gate | the program | Approves only when two distinct agents approve. |

The gate is a script, so "auto approve" does not mean "no check". It means no
person has to repeat the checks by hand.

## 2. One loop

```bash
# 1. worker: change files, then open a claim
npm run factory:submit -- --agent kilo --task "fix theme toggle label" --summary "changed the aria labels; did not test in the browser"

# 2. verifier: a different agent re-runs the checks
npm run factory:verify -- f-20261213-101500-ab12 --by claude

# 3. the gate decides, and the ledger shows why
npm run factory:status
```

The claim prints the next command, so a worker does not have to build it.

## 3. What a claim holds

- The task and an optional summary.
- Every changed path with a SHA-256 hash.
- The checks the verifier must run (`typecheck`, `lint`, `tests`; `build` with `--full`).
- The base commit, so two workers on two bases are visible.

If a file changes after the submit, its hash no longer matches. The verifier
sees `drift` and the gate rejects the claim even when every check passes. This
stops a stale approval from shipping an edit nobody checked.

## 4. The gate rules

| Situation | State |
| :-- | :-- |
| Two different agents approved, no failure | `approved` |
| Any check failed, or a file changed, or a file is gone | `rejected` |
| One approval only | `verified` (waits for a second agent) |
| No verdict yet | `open` |

Extra rules:

- An agent cannot verify its own claim. The program refuses it.
- The quorum is two distinct agents by default. `FACTORY_QUORUM=3` raises it.
- A rejection is final for that claim. The worker fixes the code and opens a new claim.

## 5. Over MCP

The `rag` MCP server holds the tools, so every agent that already reads this
repository also reads the gate. No new config file is needed.

| Tool | Use |
| :-- | :-- |
| `search_codebase` | Find where a thing lives. Refreshes the index by itself. |
| `repo_overview` | Index size and build time. |
| `rag_refresh` | Force a rebuild. |
| `factory_submit` | Open a claim after an edit. |
| `factory_verify` | Verify a claim from another agent. |
| `factory_status` | List claims, or show one in full. |

## 6. Checks you can pick

```bash
npm run factory -- checks
```

- `typecheck` — `npm run typecheck`
- `lint` — `npm run lint`
- `tests` — `npm run test:server`
- `build` — `npm run build`
- `rag` — rebuild the index (fast smoke check of the search path)
- `scripts` — `node --check` on every `scripts/*.mjs`

Use `--checks rag,scripts` for a quick check of the tooling itself. Use the
default set, plus `--full`, before you merge.

## 7. Limits

- The gate runs checks. It does not read the diff and it does not judge design.
  A green claim is evidence, not a review.
- The quorum counts names. One agent can use two names. The check output is the
  real evidence, so read the failing tail in `factory_status`.
- The ledger is append only. Rows are never rewritten.
- A claim covers the files it lists. Other changed files in the tree are not
  covered and are not verified.
