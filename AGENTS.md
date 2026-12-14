# REXORA — Agent Operational Guidelines & System Instructions

**Target Audience:** Google Antigravity 2.0 Agents & GSD Subagents  
**Project:** REXORA  
**Engine:** GSD Core v1.20.1  
**Reliability Runtime:** GRAVITAS (`https://github.com/udaysharmadev/Gravitas`) — Mandatory Golden Rule  
**Operating System:** Windows
**Shared engineering standard:** [SOUL.md](./SOUL.md) — identity, anti-hallucination rules, evidence words and the preflight / completion contract. Read it with this file; it applies to every agent.

---

## 0. GRAVITAS — Mandatory Golden Rule

**GRAVITAS IS THE MANDATORY GOLDEN RULE FOR EVERY REXORA DEVELOPMENT TASK.**  
Before modifying files or claiming completion in any Rexora task:

1. **Ground Before Mutating:** Read the target file, its tests, and its callers first. Never act on assumed state.
2. **Stay in Declared Scope:** Keep writes strictly inside the authorized write scope.
3. **Completion Needs Fresh Evidence:** A criterion is only complete when real validators (`tsc`, `eslint`, tests, Playwright, `doctor.py`, live HTTP checks) pass _after_ the final relevant edit and the exact output was observed in the current session.
4. **Never Exact-Retry a Failure:** Change diagnosis, context, or strategy before retrying a failed command.
5. **Preserve Constraints & Attribution:** Inspect open-source licenses (`OPEN_SOURCE_LICENSE_AUDIT.md`) before reusing code; preserve attribution notices.
6. **Transparent Verification Reporting:** Explicitly mark anything unverified or blocked rather than extrapolating or repeating stale reports.

Core skill location: `.agents/skills/gravitas/SKILL.md` (diagnostic script: `.agents/skills/gravitas/scripts/doctor.py`).

---

## 1. Permanent Engineering Rules & Quality Standards

The following 20 rules govern all Rexora engineering conversations, subagents, and development phases. They are permanently active across the entire project lifecycle:

1. **GSD Core Governance:** GSD Core governs every major development milestone. Every task must follow the mandatory lifecycle: DISCUSS → PLAN → EXECUTE → VERIFY → SHIP.
2. **Skill Intelligence:** Always load and consult relevant specialist skills before beginning domain-specific engineering. Never improvise architectural patterns when an established skill exists.
3. **Independent Code Review:** Use CodeRabbit CLI for independent code reviews on all meaningful pull requests and feature milestones. When service or auth is unavailable, deploy independent reviewer subagents and static analyzers as an uncompromised fallback.
4. **Bounded Ralph Loops:** Use bounded Ralph-style iterative loops for testable bug fixes and refinements. Never exceed 4–5 iterations, and enforce explicit stopping criteria.
5. **Independent Subagent Personas:** Deploy fresh-context specialist subagents (`code-reviewer`, `frontend-reviewer`, `security-reviewer`, `qa-reviewer`, `architecture-reviewer`) to evaluate deliverables without context bias.
6. **Strict Static Analysis:** Run TypeScript typechecking (`tsc --noEmit` / `tsc -b`) and ESLint (`--max-warnings 0`) after every code modification. Zero compiler warnings or errors permitted in production trees.
7. **Comprehensive Unit Testing:** Maintain automated unit tests for all business logic, data transformers, date-time calculations (`Asia/Kolkata`), state machines, and permission checkers.
8. **Integration & API Testing:** Validate end-to-end API flows, database queries, and storage adapters with reproducible integration tests before promoting features.
9. **Automated Browser Regression:** Use Playwright for repeatable browser regression, visual snapshots, and responsive viewport validation across desktop, tablet, and mobile.
10. **Real Visual Verification:** Verify actual rendered layouts against official design references (`01-primary-dark-dashboard.png` and `02-aniq-dashboard-composite.png`).
11. **Diff Inspection:** Always inspect `git status` and `git diff` before staging and committing. Never commit untracked debug artifacts, temporary scripts, or extraneous files.
12. **Atomic Git Checkpoints:** Create structured, conventional Git commits after verified milestones (e.g. `feat(scope): ...`, `fix(scope): ...`, `docs(scope): ...`).
13. **Living Documentation:** Update `planning/EXECUTION_TRACKER.md`, `EXECUTION_STATUS.md`, and relevant architecture documents immediately after milestone completion.
14. **Architectural Decision Logging:** Record all non-trivial technical, architectural, and security decisions in `planning/DECISION_LOG.md` using ADR formatting.
15. **Dependency Integrity:** Inspect, audit, and verify external dependencies, licenses, and security vulnerability advisories before introducing new packages.
16. **Credential & Secret Protection:** Never commit API keys, service role tokens, client secrets, or private environment variables to Git. Use `.env.example` templates and local environment files.
17. **Tested Integration Principle:** Never claim a third-party service (YouTube, Instagram, Facebook, Supabase, Netlify) or internal API works until it has been tested and verified with reproducible evidence.
18. **Uncompromised Acceptance Criteria:** Never skip, waive, or superficially mark acceptance criteria as passed without concrete test logs or visual proof.
19. **Defect Transparency:** Never hide, suppress, or misrepresent critical or high-severity bugs. Document all known limitations and technical debt explicitly.
20. **Production Readiness Standard:** Never treat a successful build or compilation as proof of production readiness. Code must satisfy performance, accessibility (WCAG 2.2 AA), security, and edge-case handling standards.

---

## 2. Directory Layout & File Roles

- `client/`: Single Page Application (React 19 + TypeScript + Vite + Tailwind CSS).
- `server/`: REST API server (Node.js + Express + TypeScript).
- `supabase/`: Database definitions, RLS policies, and migration scripts.
- `assets/branding/`: Brand marks, logos (`rexora-logo-universal.png`), and marketing visuals.
- `planning/`: Spec memory, roadmaps, and the 16 Ground State Prompts.
- `.agents/skills/`: a junction to the one user-wide skill store (`~/.agents/skills`). Skills are shared tooling; the repository tracks none of them. See [REXORA_SKILL_KNOWLEDGE_CONSOLIDATION.md](./REXORA_SKILL_KNOWLEDGE_CONSOLIDATION.md).

---

## 3. Skill Activation Protocol

When executing tasks, activate skills progressively as defined in [AGENT_SKILL_POLICY.md](./AGENT_SKILL_POLICY.md):

- **UI Design Tasks:** Query `ui-ux-pro-max` via `.agents/skills/ui-ux-pro-max/scripts/search.py` for design systems and tokens.
- **UI Review Tasks:** Audit output against `web-design-guidelines` and `accessibility`.
- **Motion Tasks:** Verify spring curves and timings against `review-animations`.
- **Database & RLS Tasks:** Enforce rules from `supabase-postgres-best-practices` and `postgresql-table-design`.
- **API Endpoints:** Apply contracts from `api-and-interface-design` and security boundaries from `security-and-hardening`.
- **Testing:** Automate browser verification using `agent-browser` (native Rust CLI; MCP mode `cmd /c agent-browser mcp`).

### 3.1 One skill store, every agent

Every skill lives once, in `~/.agents/skills`. Each agent location is one directory junction to it:
`~/.claude/skills`, `~/.config/opencode/skills`, `~/.gemini/skills`, `~/.kiro/skills` and
`<repo>/.agents/skills`. Do not install a skill into one agent's folder, and do not copy a skill
into the repository.

1. Run `npm run skills:consolidate` to see the plan and `npm run skills:consolidate:apply` to merge
   a new store and refresh the junctions. Both are safe to re-run.
2. `npm run skills:consolidate:apply` writes a full backup of every store it replaces, and prints
   the backup path. Keep that path until each agent has been opened once.
3. If a store loses content, rebuild it with `node scripts/skills-repair-store.mjs <backupRoot> --apply`.
4. Before you claim a skill exists, confirm its `SKILL.md` at the store path. `UNVERIFIED` otherwise.

---

## 4. Subagent Dispatch Rules

1. Use designated GSD subagents where appropriate (`gsd-project-researcher`, `gsd-roadmapper`, `gsd-planner`, `gsd-executor`, `gsd-verifier`).
2. When creating Cloud Firestore security rules (if any), delegate strictly to `firestore-rules-author`.
3. Never use `send_message` to communicate with the human user; output visible text directly.
4. Maintain clean workspace isolation when branching subagents.

---

## 5. Cross-Agent & Cross-Device Reference Ecosystem (`reference-downloads/`)

To make downloaded skills, plugins, and reference repositories usable across **any AI coding agent** (Google Antigravity 2.0, Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf) and **across devices** (Windows, macOS, Linux):

1. **Workspace Auto-Discovery:** `.agents/skills.json` and `.agents/plugins.json` register workspace-relative skill and plugin paths inside `reference-downloads/` for Antigravity 2.0 without duplicating files.
2. **Root Agent Entrypoints:** [GEMINI.md](./GEMINI.md) and [CLAUDE.md](./CLAUDE.md) chain into this `AGENTS.md` so Gemini CLI, Antigravity 2.0, and Claude Code load the same operational rules and skill pointers automatically.
3. **Cross-Device Global Bootstrap:** On any new device, run `scripts/setup-agents.ps1` (Windows) or `scripts/setup-agents.sh` (macOS/Linux) to register these skills and plugins globally for Antigravity (`~/.gemini/config/`), Claude Code (`~/.claude/skills/`), Codex (`~/.codex/skills/`), Cursor (`~/.cursor/skills/`), and generic `.agents` (`~/.agents/skills/`).

---

## 6. AI Council, Our Free Model (OFM) & Multi-Agent Parallel Counselling

Rexora includes workspace-level MCP wiring ([.mcp.json](./.mcp.json) and [.cursor/mcp.json](./.cursor/mcp.json)) plus a CLI runner ([scripts/ai-council.mjs](./scripts/ai-council.mjs)) connecting **Our Free Model** (`http://127.0.0.1:18900/v1`, `26` models) and **OpenCode CLI** alongside Antigravity subagents:

- **MCP Tools (`ai-council`):** `ofm_list_models`, `ofm_subagent`, `ai_council_parallel`, and `opencode_subagent` (no API keys committed; reads `OFM_API_KEY` or `~/.our-free-model/settings.json` dynamically).
- **CLI Usage inside Rexora:**
  - `npm run council -- "Review Phase C media persistence architecture"`
  - `node scripts/ai-council.mjs --opencode "Inspect server/src/routes/mediaRoutes.ts"`
- **Local Dev Backend Opt-in (`server/src/services/aiAssistantService.ts`):** When `OFM_BASE_URL` and `OFM_API_KEY` are explicitly configured in local `server/.env`, `/api/v1/ai/free-agent` tries local OFM (`ofm_local_live`) before falling back to Kilo's anonymous gateway (`kilo_free_live`) and offline heuristics (`free_agent_fallback`). Unconfigured production builds never call `127.0.0.1`.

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

Every agent on this machine uses the same servers, set once in each tool's own config file. Do not add a second browser server.

| Server          | What it does                                                                                                                                                                 | Start command                                                    |
| :-------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------- |
| `agent-browser` | Native Rust browser CLI. Opens pages, reads the accessibility tree, clicks, types, takes screenshots. The browser check for every UI task.                                   | `cmd /c agent-browser mcp`                                       |
| `rag`           | Search this repository before you edit it. Keyword ranking over source, docs and planning files.                                                                             | `node scripts/rag-mcp.mjs`                                       |
| `gsd`           | GSD state and commands: `gsd_read_state`, `gsd_write_state`, `gsd_invoke_command` (14 command families). Pinned to `1.20.1`, the same version as `.agents/gsd-core/VERSION`. | `npx -y -p @opengsd/gsd-core@1.20.1 gsd-mcp-server --no-prompts` |
| `headroom`      | On-demand context compression: `headroom_compress`, `headroom_retrieve`, `headroom_stats`. Measured 2026-12-14: JSON shrinks about 23%, plain text and file lists shrink 0%. Each call took about 12 s.                  | `C:\Users\Yuvraj\.local\bin\headroom.exe mcp serve`              |

`ai-council` is **not configured** on this machine. Its program is absent: `~/.our-free-model/mcp-council/server.mjs` (Our Free Model is not installed, port `18900` closed). A dead entry makes every agent wait on a server that cannot start, so it was removed from all configs on 2026-12-14. The old entry is in `~/.mcp-backups/mcp-fix-2026-12-14T05-17-02-854Z/`.

- To bring `ai-council` back: restore the Our Free Model folder, then run `node scripts/mcp-config-fix.mjs` — it re-adds no server by itself, so copy the `ai-council` block from the backup, or add it by hand to `.mcp.json` and `~/.agents/mcp.json`.
- Headroom policy, from the measured results: call it for a large JSON payload (a package lock or a big API response). Do not call it for logs, file lists, Markdown or RAG replies — they measured 0% and each call costs about 2 s. Retrieve the original only when a specific detail is missing.
- `headroom` came back on 2026-12-14 with `uv tool install --python 3.13 "headroom-ai[mcp]"` (version 0.46.0, program at `~/.local/bin/headroom.exe`). `headroom mcp install --force` registered it for Antigravity, Claude Code, Codex, Grok and OpenCode; the block was added by hand to the project configs, `~/.agents/mcp.json`, `~/.freebuff/mcp.json` and `~/.cursor/mcp.json`. `npm run mcp:probe` reports 3 tools. Measure it with `node scripts/headroom-trial.mjs [file]`.
- `node scripts/mcp-config-fix.mjs` (dry run) and `--apply` now do three jobs: drop an entry whose program is missing, fix a `<user>` placeholder, and pin or add the `gsd` entry.

Config files that hold `agent-browser` and `rag`:

- Project: [.mcp.json](./.mcp.json), [.cursor/mcp.json](./.cursor/mcp.json), [.vscode/mcp.json](./.vscode/mcp.json), [.kiro/settings/mcp.json](./.kiro/settings/mcp.json) and [.kilo/kilo.json](./.kilo/kilo.json)
- Machine: `~/.copilot/mcp-config.json`, `~/.config/kilo/kilo.json`, `~/.config/opencode/opencode.json`, `~/.agents/mcp.json`, `~/.freebuff/mcp.json`, `~/.gemini/config/mcp_config.json`, `~/.cursor/mcp.json`, `~/.claude.json`, `~/.codex/config.toml` and `~/.codeium/windsurf/mcp_config.json`

When you change a server, change it in all of them, or the agents use two versions. Old copies live in `~/.mcp-backups/`.

**Check before you claim a server works.** `npm run mcp:probe` starts each stdio server, performs the handshake and lists its tools. `node scripts/mcp-probe.mjs gsd --schemas` prints the input schema of every tool. A config entry is not proof: on 2026-12-14 three entries pointed at programs that do not exist on this machine. Full result in [REXORA_MCP_AND_GSD_STATUS.md](./REXORA_MCP_AND_GSD_STATUS.md).

**Repair the configs:** `node scripts/mcp-config-fix.mjs` (dry run) and `--apply`. It drops an entry whose program is absent, replaces a `<user>` path placeholder, and pins or adds the `gsd` entry. The pinned version lives in that one file; change `GSD_VERSION` there to move every config together.

**Run GSD MCP calls:** `npm run gsd:mcp` reads `.planning/STATE.md` and `.planning/ROADMAP.md`, proves `gsd_write_state` on a scratch file and asks one command family. Use `node scripts/gsd-mcp-run.mjs --family <name> <subcommand>` for another family.

History: `craft-anything` was removed on 2026-12-12; its program was already gone. It was replaced by `agent-browser`, a Rust binary with a command line and an MCP mode.

---

## 9. RAG Before You Edit (every agent, every task)

Every agent uses one local search index of this repository. It answers "where is this handled?" without opening files one by one. Use it before you read or change code you do not know.

1. **The index keeps itself fresh.** `search_codebase` checks the source files on every call. If one changed, it rebuilds first, so a search never cites an old line. To force a rebuild by hand:

   ```bash
   npm run rag:refresh
   ```

   It reads `src`, `server/src`, `supabase`, `docs`, `planning`, `e2e`, `scripts` and the root Markdown files. Output goes to `.rag/index.json`, which Git ignores.

2. **Query it through MCP.** Call `search_codebase` with a short query and `k` up to 25. The reply gives `path:line-range`, a score and the text. Then open those lines.

3. **Query it from the terminal** when a tool has no MCP:

   ```bash
   npm run rag:search -- "rbac guard" 5
   ```

4. **Limits.** The index ranks words, not meaning. It does not parse TypeScript, so a rename still needs a normal search.

5. **Do not commit** `.rag/`. It is a local cache.

6. **Verify every agent, continuously.** `npm run rag:verify` refreshes the index, audits every project and machine agent config above (each must resolve `rag` to `scripts/rag-mcp.mjs`, with no UTF-8 BOM), probes a fresh MCP process, and cross-checks the CLI search top hit against the MCP one. `npm run rag:watch` rebuilds the index whenever a source file changes while you work.

The browser CLI serves its own guide, so it never goes stale:

```bash
agent-browser skills list
agent-browser skills get core
agent-browser skills get dogfood
```

Skill files that point at it: `.agents/skills/agent-browser/SKILL.md`, `~/.agents/skills/agent-browser/SKILL.md`, `~/.claude/skills/agent-browser/SKILL.md`.

---

## 10. Factory Verification (agents check each other)

Every agent runs the same gate: one agent does the work, a different agent re-runs the checks, and the gate approves the work only when two distinct agents agree. This is the "factory" loop. It is a program, not a promise: `scripts/factory-core.mjs` runs the checks and writes the verdict.

1. **Do the work.** Write the small change first, then submit it.

   ```bash
   npm run factory:submit -- --agent <your-name> --task "short task" --summary "what you changed and what you did not check"
   ```

   The claim stores every changed path with a SHA-256 hash, the base commit, and the checks to run (`typecheck`, `lint`, `tests`; add `build` with `--full`, or pick with `--checks`). MCP form: `factory_submit`.

2. **Get a second agent to verify.**

   ```bash
   npm run factory:verify -- <claim-id> --by <other-agent>
   ```

   The verifier refreshes the RAG index, re-runs the checks on the current tree, compares the file hashes, and records a verdict. MCP form: `factory_verify`.

3. **The gate decides by itself.**
   - Two different agents approve, with no failure: `approved`.
   - Any check fails, a file changed after the claim, or a file is gone: `rejected`.
   - One approval only: `verified`, and the claim waits for a second agent.

4. **Rules.** An agent cannot verify its own claim. A claim is bound to file hashes, so an edit after the claim breaks it even if the checks pass. Do not hand-edit `.factory/`.

5. **Read the history.** `npm run factory:status` lists open claims. `planning/FACTORY_LEDGER.md` holds every submit, verdict and gate line. `.factory/` is a local cache and Git ignores it.

The full guide is [docs/toolchain/AGENT_FACTORY.md](./docs/toolchain/AGENT_FACTORY.md).

---

## 11. CEO / Worker Organisation (task queue)

Every task bigger than one edit goes through the queue in `.org/`, so a handoff is a record and not a memory. The program enforces the rules; `REXORA_CEO_WORKER_ORCHESTRATION.md` explains them.

1. **Roles:** `ceo`, `cto`, `frontend`, `backend`, `database-security`, `creative-media`, `research-toolchain`, `qa`, `docs`.
2. **Delegate first.**

   ```bash
   npm run org -- delegate --agent backend --role backend --request "Add a 400 guard to the posts route" \
     --scope server/src/routes --accept "empty body returns 400" --verify "npm --prefix server test"
   ```

3. **Then start, hand off, review, integrate:** `org -- assign`, `org -- start`, `org -- handoff`, `org -- review --by <other-agent>`, `org -- integrate`. MCP form: `org_delegate`, `org_assign`, `org_start`, `org_handoff`, `org_request_help`, `org_review`, `org_integrate`, `org_status`, `org_dashboard`.
4. **Write scope is the limit.** Two active tasks from different agents may not overlap, and a handoff that names a file outside its scope is refused. A worker that needs another area asks for a child task with `org_request_help` instead of editing it.
5. **No self-approval.** A worker cannot review its own handoff, and only an approved task can be integrated.
6. **Read the dashboard** before you start: `npm run org -- dashboard`.

---

## 12. RAG-first rule

Before a substantive change, retrieve, then read, then plan. The tools are `search_project_knowledge`, `get_source_context`, `get_architecture_context`, `search_decisions`, `search_security_findings`, `search_skill_instructions`, `get_test_evidence` and `search_previous_agent_work` on the `rag` server. Every reply names `path:line`, the category, the commit and the chunk hash.

1. List the retrieved sources in the handoff (`knowledgeSources`). A handoff with none is a thin report, and a reviewer may reject it.
2. `search_codebase` still works as an alias.
3. The index is keyword (BM25), local and secret-filtered. It ranks words, not meaning. Open the file it names with `get_source_context` before you change it.
4. If the index is unavailable, say so and read the files directly. Never claim a retrieval that did not happen.

Enforcement: the policy is written here, and the factory gate runs the real commands. There is no hook that blocks an edit, so say "policy" when you mean policy.

---

## 13. Model routing and cost control

`ai/model-routing.json` is the record, `scripts/model-routing.mjs` is the gate, and `REXORA_MODEL_ROUTING_GUIDE.md` explains both.

1. Free providers are the default: `npm run models -- route implementation`.
2. A paid provider is refused by code: `route()` throws `PAID_PROVIDER_BLOCKED` unless the caller passes `--allow-paid` or sets `REXORA_ALLOW_PAID=1`. Never route a free task to a paid model, and say so in the report when you opt in.
3. A capability counts only when the record says `verified`. A task that needs `tool_calling`, `coding`, `reasoning`, `streaming` or `long_context` fails on a model where that capability is `unverified`.
4. Never send a `.env` value, a token or customer text to a gateway.

---

## 14. The operating system

| Page                                         | Content                                                   |
| :------------------------------------------- | :-------------------------------------------------------- |
| `REXORA_COMPLETE_PROJECT_HISTORY.md`         | what happened, phase by phase                             |
| `REXORA_AI_AGENT_INVENTORY.md`               | which agent is used, configured, available or unavailable |
| `REXORA_TOOL_SKILL_MCP_OPERATING_MANUAL.md`  | how to run every tool                                     |
| `REXORA_MODEL_ROUTING_GUIDE.md`              | models, capabilities, cost gate                           |
| `REXORA_RAG_ARCHITECTURE.md`                 | index, metadata, exclusions, maintenance                  |
| `REXORA_CEO_WORKER_ORCHESTRATION.md`         | roles, lifecycle, concurrency                             |
| `REXORA_AGENT_COMMUNICATION_PROTOCOL.md`     | delegation record, handoff record, review rules           |
| `REXORA_SKILL_MCP_ROUTING_MATRIX.md`         | task → agent → skill → tool → verification                |
| `REXORA_AGENT_AUTOMATION_SETUP.md`           | what was installed, and what needs a restart              |
| `REXORA_ORCHESTRATION_PILOT_REPORT.md`       | the first task run through the queue                      |
| `REXORA_AI_OPERATING_SYSTEM_VERIFICATION.md` | the 26 checks and their results                           |

Check the system with `npm run ai-os:verify` and `npm run rag:verify`. Both exit 1 on a failure.

---

## 15. One standard, every agent

`SOUL.md` is the shared standard: ten principles, the anti-hallucination list, the evidence
words (`VERIFIED FACT`, `INFERENCE`, `PROPOSAL`, `UNVERIFIED`, `BLOCKED`) and the preflight /
completion contract. `REXORA_MULTI_AGENT_OPERATING_STANDARD.md` maps that standard onto each
role, and `REXORA_AGENT_INSTRUCTION_COMPATIBILITY.md` records which instruction mechanism each
agent was verified to read on which version.

1. **Retrieve, read, plan, implement, test, review, integrate, report.** No step is optional for a
   substantial task, and no report claims a step that did not happen.
2. **Evidence words are mandatory.** A claim without a path, a commit and a command result is
   `UNVERIFIED`. An item that needs a login or a missing credential is `BLOCKED`, with the
   missing thing named.
3. **A retrieval reply carries its own verdict.** `search_project_knowledge` returns a
   `retrieval:` line with query-term coverage and, for a live fact or a secret value, an
   abstain. Do not answer past an abstain; say `UNKNOWN — INSUFFICIENT EVIDENCE`.
4. **The task table is tracked.** `planning/ORCHESTRATION_TASKS.md` (`npm run org -- export`) holds
   one row per task with its RAG context, files, review verdict, verification and integration.
   The event history is `planning/ORCHESTRATION_LEDGER.md`. Both live in the main worktree, so a
   deleted worktree cannot take the record with it.
5. **Measure retrieval, do not assume it.** `npm run rag:eval` scores a fixed question set
   (recall@5, term coverage, abstain rate, false-answer rate) and writes
   `ai/rag-eval-results.json`. The current numbers and the known misses are in
   `REXORA_RAG_QUALITY_AND_SAFETY_REPORT.md`.
