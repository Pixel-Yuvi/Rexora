# REXORA — Agent Operational Guidelines & System Instructions

**Target Audience:** OpenCode, Google Antigravity, and Freebuff agents  
**Project:** REXORA  
**Reliability Runtime:** GRAVITAS (`https://github.com/udaysharmadev/Gravitas`) — Mandatory Golden Rule  
**Operating System:** Windows
**Shared engineering standard:** [SOUL.md](../SOUL.md) — identity, anti-hallucination rules, evidence words and the preflight / completion contract. Read it with this file; it applies to every agent.

---

## 0. GRAVITAS — Mandatory Golden Rule

**GRAVITAS IS THE MANDATORY GOLDEN RULE FOR EVERY REXORA DEVELOPMENT TASK.**  
Before modifying files or claiming completion in any Rexora task:

1. **Ground Before Mutating:** Read the target file, its tests, and its callers first. Never act on assumed state.
2. **Stay in Declared Scope:** Keep writes strictly inside the authorized write scope.
3. **Completion Needs Fresh Evidence:** A criterion is only complete when real validators (`tsc`, `eslint`, tests, Playwright, `doctor.py`, live HTTP checks) pass _after_ the final relevant edit and the exact output was observed in the current session.
4. **Never Exact-Retry a Failure:** Change diagnosis, context, or strategy before retrying a failed command.
5. **Preserve Constraints & Attribution:** Inspect open-source licenses ([docs/security/OPEN_SOURCE_LICENSE_AUDIT.md](./security/OPEN_SOURCE_LICENSE_AUDIT.md)) before reusing code; preserve attribution notices.
6. **Transparent Verification Reporting:** Explicitly mark anything unverified or blocked rather than extrapolating or repeating stale reports.

Core skill location: `.agents/skills/gravitas/SKILL.md` (diagnostic script: `.agents/skills/gravitas/scripts/doctor.py`).

---

## 1. Permanent Engineering Rules & Quality Standards

The following 20 rules govern all Rexora engineering conversations, subagents, and development phases. They are permanently active across the entire project lifecycle:

1. **Spec-Driven Workflow:** Every task follows the mandatory lifecycle: PLAN → EXECUTE → VERIFY → SHIP, recorded in `planning/`.
2. **Skill Intelligence (ECC Mandatory):** Always load and consult relevant specialist skills before beginning domain-specific engineering. The ECC collection in `~/.agents/skills` is the mandatory first stop: consult `ecc-guide`, then load the matching ECC `SKILL.md` before editing. Never improvise architectural patterns when an established skill exists. See [AGENT_SKILL_POLICY.md](../AGENT_SKILL_POLICY.md).
3. **Independent Code Review:** Use a fresh reviewer session, static analyzers, or a second kept agent for independent code reviews on meaningful changes.
4. **Bounded Iterative Loops:** Use bounded iterative loops for testable bug fixes and refinements. Never exceed 4–5 iterations, and enforce explicit stopping criteria.
5. **Fresh-Context Review:** Review deliverables in a fresh session without context bias when possible.
6. **Strict Static Analysis:** Run TypeScript typechecking (`tsc --noEmit` / `tsc -b`) and ESLint (`--max-warnings 0`) after every code modification. Zero compiler warnings or errors permitted in production trees.
7. **Comprehensive Unit Testing:** Maintain automated unit tests for all business logic, data transformers, date-time calculations (`Asia/Kolkata`), state machines, and permission checkers.
8. **Integration & API Testing:** Validate end-to-end API flows, database queries, and storage adapters with reproducible integration tests before promoting features.
9. **Automated Browser Regression:** Use Playwright for repeatable browser regression, visual snapshots, and responsive viewport validation across desktop, tablet, and mobile.
10. **Real Visual Verification:** Verify actual rendered layouts against official design references (`01-primary-dark-dashboard.png` and `02-aniq-dashboard-composite.png`).
11. **Diff Inspection:** Always inspect `git status` and `git diff` before staging and committing. Never commit untracked debug artifacts, temporary scripts, or extraneous files.
12. **Atomic Git Checkpoints:** Create structured, conventional Git commits after verified milestones (e.g. `feat(scope): ...`, `fix(scope): ...`, `docs(scope): ...`).
13. **Living Documentation:** Update `planning/EXECUTION_TRACKER.md`, `planning/DECISION_LOG.md`, and relevant architecture documents immediately after milestone completion.
14. **Architectural Decision Logging:** Record all non-trivial technical, architectural, and security decisions in `planning/DECISION_LOG.md` using ADR formatting.
15. **Dependency Integrity:** Inspect, audit, and verify external dependencies, licenses, and security vulnerability advisories before introducing new packages.
16. **Credential & Secret Protection:** Never commit API keys, service role tokens, client secrets, or private environment variables to Git. Use `.env.example` templates and local environment files.
17. **Tested Integration Principle:** Never claim a third-party service (YouTube, Instagram, Facebook, Supabase, Netlify) or internal API works until it has been tested and verified with reproducible evidence.
18. **Uncompromised Acceptance Criteria:** Never skip, waive, or superficially mark acceptance criteria as passed without concrete test logs or visual proof.
19. **Defect Transparency:** Never hide, suppress, or misrepresent critical or high-severity bugs. Document all known limitations and technical debt explicitly.
20. **Production Readiness Standard:** Never treat a successful build or compilation as proof of production readiness. Code must satisfy performance, accessibility (WCAG 2.2 AA), security, and edge-case handling standards.

---

## 2. Directory Layout & File Roles

- `src/`: Next.js 15 App Router frontend (React 19 + TypeScript + Tailwind CSS).
- `server/`: REST API server (Node.js + Express + TypeScript).
- `supabase/`: Database definitions, RLS policies, and migration scripts.
- `public/`: Static branding assets and marketing media.
- `planning/`: Spec memory, roadmaps, and execution records.
- `.agents/skills/`: a directory junction to the single universal skill store (`~/.agents/skills`) shared by all kept agents. Skills are not tracked inside this repository.
- `.agents/rules/`: workspace rule files.

---

## 3. Skill Activation Protocol

When executing tasks, activate skills progressively as defined in [AGENT_SKILL_POLICY.md](../AGENT_SKILL_POLICY.md):

- **Every Task (ECC Mandatory):** Consult `ecc-guide`, load the matching ECC `SKILL.md`, and name the ECC skill(s) used in every handoff. A handoff without them is incomplete. See [AGENT_SKILL_POLICY.md](../AGENT_SKILL_POLICY.md).
- **UI Design Tasks:** `design-md`, `impeccable`, `openui`.
- **UI Review Tasks:** `web-design-guidelines` and `accessibility`.
- **Motion Tasks:** `motion-designer`, `motion-foundations`, `motion-patterns`.
- **Database & RLS Tasks:** `postgres-patterns`, `database-migrations`.
- **API Endpoints:** `api-design`, `fastapi-patterns`.
- **Security:** `security-review`, `agent-security-hardening`.
- **Testing:** Playwright (`npx playwright test`), `test-driven-development`.

### 3.1 One skill store, every agent

Every skill lives once, in `~/.agents/skills`. Each kept-agent location is one directory junction to it:
`~/.config/opencode/skills`, `~/.gemini/skills`, `~/.freebuff/skills`, and `<repo>/.agents/skills`.
Do not install a skill into one agent's folder, and do not copy a skill into the repository.

1. Run `npm run skills:consolidate` to see the plan and `npm run skills:consolidate:apply` to merge
   a new store and refresh the junctions. Both are safe to re-run.
2. `npm run skills:consolidate:apply` writes a full backup of every store it replaces, and prints
   the backup path. Keep that path until each agent has been opened once.
3. If a store loses content, rebuild it with `node scripts/skills-repair-store.mjs <backupRoot> --apply`.
4. Before you claim a skill exists, confirm its `SKILL.md` at the store path. `UNVERIFIED` otherwise.

---

## 4. Subagent Dispatch Rules

1. GSD subagents were removed. Work uses only the kept agents (OpenCode, Google Antigravity, Freebuff) with the shared skills.
2. When creating Cloud Firestore security rules (if any), handle them with a fresh reviewer session.
3. Never use `send_message` to communicate with the human user; output visible text directly.
4. Maintain clean workspace isolation when branching work.

---

## 5. Cross-Agent Entrypoints

Only **OpenCode**, **Google Antigravity**, and **Freebuff** are kept agents on this machine:

1. **Shared core rules:** `C:\Users\Yuvraj\.agent-shared\AGENT_CORE.md` (single source for global rules, budget, checkpoints, and quota stops).
2. **Root Agent Entrypoints:** [AGENTS.md](../AGENTS.md) and [GEMINI.md](../GEMINI.md) chain into `AGENT_CORE.md` and [SOUL.md](../SOUL.md).
3. **Config verification:** `npm run agents:sync:check` validates the 5 kept-agent MCP configs (`~/.agents/mcp.json`, `~/.config/opencode/opencode.json`, `~/.gemini/config/mcp_config.json`, `~/.gemini/antigravity/mcp_config.json`, `~/.freebuff/mcp.json`). Each must keep an empty server block.

---

## 6. AI Council & Optional Local Endpoints

- All AI tools and MCP servers except the kept agents were removed: `agent-browser`, `gsd`, `context-mode`, `engram`, `ai-council`, `headroom`, `github-readonly`, `rag`, `rtk`, `context7`, and `serena`. None are configured.
- `server/src/services/aiAssistantService.ts` runs `/api/v1/ai/free-agent` with deterministic offline fallback (`free_agent_fallback`) unless opt-in local endpoints are explicitly configured in `server/.env`. Unconfigured production builds never call `127.0.0.1`.

---

## 7. Parallel Agent Work Rule (many agents, one version)

Rexora has one production version: `main`. Many agents may work at the same time, but each agent must own its own copy of the files. Two agents must never edit the same working tree.

1. **One task, one worktree, one branch.** Create the worktree from `main`:
   ```bash
   git fetch origin
   git worktree add ../rexora-<slug> -b task/<slug> origin/main
   ```
2. **Work only inside your worktree.** Do not start a task in the main folder if another agent uses it.
3. **Verify before you merge.** Inside the worktree run `npm run typecheck`, `npm run lint`, `npm --prefix server test`, and `npm run build`. All four must pass.
4. **Merge to `main` as one atomic commit or one pull request.** Rebase on `origin/main` first. Resolve conflicts in your own worktree, never in `main`.
5. **Remove the worktree when done:** `git worktree remove ../rexora-<slug>` after the merge. Stale worktrees are copies of an old version. They cause the "many versions" drift.
6. **Never commit another agent's uncommitted files.** Check `git status` and `git diff` of the files you edited only (rule 11).
7. **Report what you did not verify.** A green build is not proof of a working screen.

Check the current copies at any time:

```bash
git worktree list
git branch -vv
git log --oneline origin/main..HEAD   # nothing means you are in sync
```

---

## 8. Shared MCP Servers

No MCP servers are configured for the kept agents. All former AI MCP servers (`agent-browser`, `gsd`, `context-mode`, `engram`, `headroom`, `ai-council`, `github-readonly`, `rag`) were removed from this PC and project.

Kept-agent MCP configs checked by `npm run agents:sync:check` (each must keep an empty server block):

- Machine: `~/.agents/mcp.json`, `~/.config/opencode/opencode.json`, `~/.gemini/config/mcp_config.json`, `~/.gemini/antigravity/mcp_config.json`, `~/.freebuff/mcp.json`

**Check:** `npm run mcp:probe` reports that no MCP servers are configured. **Repair:** `node scripts/mcp-config-fix.mjs` (dry run) and `--apply` drops any non-kept server entry and backs up each changed file. Full toolchain notes live in [docs/PROJECT_MEMORY_GUIDE.md](./PROJECT_MEMORY_GUIDE.md).

---

## 9. Fast Search Before You Edit (every agent, every task)

Use fast file search before you read or change code you do not know. Prefer editor search or `code_search` (`rg` when installed) over a separate index. Open the files found by a search before editing, and list the files you read in the handoff.

Use Playwright (`npx playwright test`) for browser checks.

---

## 10. Factory Verification (agents check each other)

Every agent runs the same gate: one agent does the work, a different agent re-runs the checks, and the gate approves the work only when two distinct agents agree. This is the "factory" loop. It is a program, not a promise: `scripts/factory-core.mjs` runs the checks and writes the verdict.

This is a CLI-only tool with `npm run factory:*`. It has no MCP server and no RAG index.

1. **Do the work.** Write the small change first, then submit it.

   ```bash
   npm run factory:submit -- --agent <your-name> --task "short task" --summary "what you changed and what you did not check"
   ```

   The claim stores every changed path with a SHA-256 hash, the base commit, and the checks to run (`typecheck`, `lint`, `tests`; add `build` with `--full`, or pick with `--checks`). Run it from the CLI only; there is no MCP form.

2. **Get a second agent to verify.**

   ```bash
   npm run factory:verify -- <claim-id> --by <other-agent>
   ```

   The verifier re-runs the checks on the current tree, compares the file hashes, and records a verdict. Run it from the CLI only; there is no MCP form.

3. **The gate decides by itself.**
   - Two different agents approve, with no failure: `approved`.
   - Any check fails, a file changed after the claim, or a file is gone: `rejected`.
   - One approval only: `verified`, and the claim waits for a second agent.

4. **Rules.** An agent cannot verify its own claim. A claim is bound to file hashes, so an edit after the claim breaks it even if the checks pass. Do not hand-edit `.factory/`.

5. **Read the history.** `npm run factory:status` lists open claims. `planning/FACTORY_LEDGER.md` holds every submit, verdict and gate line. `.factory/` is a local cache and Git ignores it.

See also `docs/PROJECT_MEMORY_GUIDE.md` for the wider workflow.

---

## 11. CEO / Worker Organisation (task queue)

Every task bigger than one edit goes through the queue in `.org/`, so a handoff is a record and not a memory. `scripts/org-core.mjs` enforces the rules (see [docs/PROJECT_MEMORY_GUIDE.md](./PROJECT_MEMORY_GUIDE.md)). This is a CLI-only tool with `npm run org -- ...`. It has no MCP server and no RAG index.

1. **Roles:** `ceo`, `cto`, `frontend`, `backend`, `database-security`, `creative-media`, `research-toolchain`, `qa`, `docs`.
2. **Delegate first.**

   ```bash
   npm run org -- delegate --agent backend --role backend --request "Add a 400 guard to the posts route" \
     --scope server/src/routes --accept "empty body returns 400" --verify "npm --prefix server test"
   ```

3. **Then start, hand off, review, integrate:** `npm run org -- assign`, `start`, `handoff`, `request-help`, `review --by <other-agent>`, `integrate`, `list`, `show`, `export`.
4. **Write scope is the limit.** Two active tasks from different agents may not overlap, and a handoff that names a file outside its scope is refused. A worker that needs another area asks for a child task with `npm run org -- request-help <task-id> --from <agent> --to <agent> --request "<what>"` instead of editing it.
5. **No self-approval.** A worker cannot review its own handoff, and only an approved task can be integrated.
6. **Read the dashboard** before you start: `npm run org -- dashboard`.

---

## 12. Search-first rule

Before a substantive change, search, then read, then plan. Use fast file search (editor search, `rg`, or `code_search`) and read the target files, callers and tests. List the files you read in the handoff (`knowledgeSources`). A handoff with none is a thin report, and a reviewer may reject it. Never claim a search or a file read that did not happen.

Enforcement: the policy is written here, and the factory gate runs the real commands. There is no hook that blocks an edit, so say "policy" when you mean policy.

---

## 13. Model routing and cost control

`ai/model-routing.json` is the record and `scripts/model-routing.mjs` is the gate. This is a CLI-only tool with `npm run models -- ...`. It has no MCP server and no RAG index.

1. Free providers are the default: `npm run models -- route implementation`.
2. A paid provider is refused by code: `route()` throws `PAID_PROVIDER_BLOCKED` unless the caller passes `--allow-paid` or sets `REXORA_ALLOW_PAID=1`. Never route a free task to a paid model, and say so in the report when you opt in.
3. A capability counts only when the record says `verified`. A task that needs `tool_calling`, `coding`, `reasoning`, `streaming` or `long_context` fails on a model where that capability is `unverified`.
4. Never send a `.env` value, a token or customer text to a gateway.

---

## 14. The operating system

The consolidated project, AI OS, model-routing, and MCP operating reference lives in [docs/PROJECT_MEMORY_GUIDE.md](./PROJECT_MEMORY_GUIDE.md).

Check the system with `npm run ai-os:verify`. It exits 1 on a failure.

---

## 15. One standard, every agent

`SOUL.md` is the shared standard: ten principles, the anti-hallucination list, the evidence
words (`VERIFIED FACT`, `INFERENCE`, `PROPOSAL`, `UNVERIFIED`, `BLOCKED`) and the preflight /
completion contract.

1. **Search, read, plan, implement, test, review, integrate, report.** No step is optional for a
   substantial task, and no report claims a step that did not happen.
2. **Evidence words are mandatory.** A claim without a path, a commit and a command result is
   `UNVERIFIED`. An item that needs a login or a missing credential is `BLOCKED`, with the
   missing thing named.
3. **Search results are not proof.** A search result names a path and lines. Open the file and
   check it before you claim a fact. If no file proves it, say `UNKNOWN — INSUFFICIENT EVIDENCE`.
4. **The task table is tracked.** `planning/ORCHESTRATION_TASKS.md` (`npm run org -- export`) holds
   one row per task with files, review verdict, verification and integration.
   The event history is `planning/ORCHESTRATION_LEDGER.md`. Both live in the main worktree, so a
   deleted worktree cannot take the record with it.
5. **Use the live tree.** There is no separate index to refresh; read the files and commands directly.
