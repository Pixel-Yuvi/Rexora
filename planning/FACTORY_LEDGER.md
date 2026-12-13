# Factory Ledger

Each line is one event in the shared verify loop. `submit` comes from the agent
that changed files. `verdict` comes from a different agent that re-ran the checks.
The gate approves a claim only when enough distinct agents approve it.

| Time (UTC) | Claim | Event | Agent | Evidence | State |
| :-- | :-- | :-- | :-- | :-- | :-- |
| 2026-12-13 04:32:32 | f-20261213043232-fc48 | submit | kilo | 13 file(s), checks: typecheck, lint, tests | open |
| 2026-12-13 04:32:33 | f-20261213043232-fc48 | gate | factory | 1 of 2 approvals. Ask another agent to verify f-20261213043232-fc48 | verified |
| 2026-12-13 04:32:33 | f-20261213043232-fc48 | verdict | claude | scripts=pass rag=pass | approved-by-1 |
| 2026-12-13 04:32:34 | f-20261213043232-fc48 | gate | factory | approved by claude, codex | approved |
| 2026-12-13 04:32:34 | f-20261213043232-fc48 | verdict | codex | scripts=pass rag=pass | approved-by-1 |
| 2026-12-13 04:35:00 | f-20261213043500-7613 | submit | kilo | 1 file(s), checks: typecheck, lint, tests | open |
| 2026-12-13 04:35:22 | f-20261213043500-7613 | gate | factory | 1 of 2 approvals. Ask another agent to verify f-20261213043500-7613 | verified |
| 2026-12-13 04:35:22 | f-20261213043500-7613 | verdict | claude | typecheck=pass lint=pass tests=pass | approved-by-1 |
| 2026-12-13 04:35:53 | f-20261213043500-7613 | gate | factory | approved by claude, codex | approved |
| 2026-12-13 04:35:53 | f-20261213043500-7613 | verdict | codex | typecheck=pass lint=pass tests=pass | approved-by-1 |
