# REXORA — AI Operating System Verification

**Date:** 2026-12-13
**Commit under test:** `ccd2c3a` (after the pilot merge)
**Rule:** a line is "PASS" only when the command was run in this session and its output was seen. Everything else is in section 6.

---

## 1. Commands and results

| Command | Result |
| :-- | :-- |
| `npm run ai-os:verify` | **26 pass, 0 fail**, exit 0 |
| `npm run rag:verify` | **18 pass, 0 fail, 0 skip**, exit 0 |
| `npm run typecheck` (`tsc --noEmit`) | exit 0 |
| `npm run lint` (ESLint, `--max-warnings 0`) | exit 0 |
| `npm run models -- doctor` | 4 PASS lines, exit 0 |
| `node --check scripts/*.mjs` | all parse |
| `npm --prefix server test` | **not run in this pass** (no server code changed); the baseline on `1d1201b` was 17 suites and 114 tests, exit 0 |
| `npm run build` | **not run in this pass** (no application code changed) |

---

## 2. The 26 behaviour checks

Run by `scripts/ai-os-selftest.mjs`. Each one asserts behaviour, not a report.

| # | Check | Result |
| :-- | :-- | :-- |
| 1 | index builds with source metadata (commit, file hash, chunk hash, category, index date) | PASS — 1093 files, 5897 chunks, commit at build time |
| 2 | search returns path, lines, category, commit and hash | PASS |
| 3 | category filter returns only that category | PASS — 5 test chunks |
| 4 | skills are indexed as their own category | PASS — `.agents/skills/gsd-ns-review/SKILL.md` |
| 5 | `get_source_context` returns the real current lines | PASS — `AGENTS.md:1-3 of 223` |
| 6 | `get_source_context` refuses a path outside the repository | PASS |
| 7 | a `.env` file never enters the index | PASS — refused by name, read refused too |
| 8 | a file with secret-shaped content never enters the index | PASS — `sk-` probe skipped |
| 9 | an unchanged tree reuses its chunks | PASS — 1091 of 1093 reused, 711 ms |
| 10 | one touched file is read again, the rest reused | PASS |
| 11 | a deleted file leaves the index | PASS |
| 12 | a task carries the full delegation record | PASS |
| 13 | a second agent cannot take an overlapping write scope | PASS — `SCOPE_CONFLICT` |
| 14 | the same agent may take an overlapping scope | PASS |
| 15 | a worker can ask another specialist for help | PASS — child task created |
| 16 | a handoff outside the write scope is refused | PASS — `OUT_OF_SCOPE` |
| 17 | a handoff with no investigation is refused | PASS — `THIN_HANDOFF` |
| 18 | a worker cannot review its own handoff | PASS — `SELF_REVIEW` |
| 19 | a rejection needs notes and sends the task back | PASS — `THIN_REVIEW`, then `rejected` |
| 20 | an approved review lets the CEO integrate | PASS |
| 21 | the dashboard reports the queue and the index | PASS — ledger with delegate and review rows |
| 22 | a free provider is the default | PASS — `ofm/kilo-auto/free` |
| 23 | a paid provider is refused without an opt-in | PASS — `PAID_PROVIDER_BLOCKED` |
| 24 | a paid provider runs with an explicit opt-in | PASS — `beichen/deepseek-v4.1-flash` |
| 25 | an unverified capability is refused | PASS |
| 26 | the MCP server answers every knowledge and workforce tool | PASS — 24 tools live, source read and routing verified |

The organisation checks run against a temporary store (`REXORA_ORG_DIR` in the system temp folder), so a test never touches the real queue.

---

## 3. The 18 configuration checks

`scripts/rag-verify.mjs` rebuilt the index, read 15 agent configs, started a fresh MCP process and cross-checked the CLI against it.

| Group | Result |
| :-- | :-- |
| Project configs (`.mcp.json`, `.cursor`, `.vscode`, `.kiro`, `.kilo`) | 5 PASS |
| Machine configs (Copilot, Kilo, OpenCode, `~/.agents`, Freebuff, Gemini, Cursor, Claude Code, Codex, Windsurf) | 10 PASS |
| Fresh MCP process | PASS — 24 tools listed |
| Factory tools over MCP | PASS |
| CLI vs MCP top hit | PASS — both `scripts/rag-verify.mjs` |

Freebuff was a real fix: `~/.freebuff/mcp.json` held `{"servers":{}}`, and the audit read the wrong key. Both are corrected, and a backup is in `~/.mcp-backups/2026-12-13/`.

---

## 4. Pilot

`REXORA_ORCHESTRATION_PILOT_REPORT.md`: task `t-20261213092445-7ca7` ran from retrieval to merge. QA rejected the first handoff, the worker fixed the cause, QA approved, the gate approved under two names, the merge commit is `ccd2c3a`, and the worktree and branch are gone.

---

## 5. Cost and privacy

| Check | Result |
| :-- | :-- |
| Paid provider called | 0 |
| Model called | 0 — the free gateway was offline (`http=000`) and no API key was in the shell |
| Secret in the index | 0 (two probes refused) |
| Project text sent to an external embedding service | 0 — the index is local BM25 |

---

## 6. Not verified in this pass

1. **A model reviewed a handoff.** No gateway and no key. The gate's two "agents" were two command runs.
2. **Every desktop app shows the 24 tools.** They read config at start, so an app that was open during this change needs a restart. The configs themselves are checked.
3. **`npm --prefix server test` and `npm run build` on `ccd2c3a`.** Neither the pilot nor this pass changed application code, so they were not re-run. The last full run was on `1d1201b` (17 suites, 114 tests, 24 routes, exit 0) and the root typecheck and lint pass on the current tree.
4. **Live OAuth, publishing, RLS and the deployed Netlify commit.** Unchanged from `REXORA_STABLE_BASELINE_REPORT.md`.
5. **`playwright` for the current tree.** Not run.
6. **`.org/` in `.gitignore`.** It is ignored through `.git/info/exclude`, because another agent had uncommitted `.gitignore` changes that this pass may not commit.
7. **The factory ledger rows for the pilot claim.** They were written inside the removed worktree. See the pilot report, section 4.3.

---

## 7. Verdict

The system works on this machine for what was tested: retrieval with source metadata, secret exclusion, incremental rebuild, the task queue with its refusals, the paid-model gate, and 24 MCP tools over a live server. What was not tested is a second model's judgement, which the environment could not provide today, and the checks that belong to application code, which this pass did not touch.
