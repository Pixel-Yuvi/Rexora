# REXORA — Agent Automation Setup

**Written:** 2026-12-13
**What this page is:** exactly what was installed or changed in this pass, how to run it, and what still needs a restart or a person.

---

## 1. Files added

| File | Purpose |
| :-- | :-- |
| `scripts/org-core.mjs` | task queue, write-scope conflict check, handoff, review, integration, dashboard |
| `scripts/org.mjs` | command line for the queue |
| `scripts/model-routing.mjs` | routing plan, paid gate, capability gate, `doctor` |
| `ai/model-routing.json` | the provider, model and task record |
| `scripts/ai-os-selftest.mjs` | 26 behaviour checks of the whole system |
| `planning/ORCHESTRATION_LEDGER.md` | readable history of every queue event (created on first use) |

## 2. Files changed

| File | Change |
| :-- | :-- |
| `scripts/rag-core.mjs` | chunk metadata (commit, file hash, chunk hash, category, index date), incremental rebuild, secret name and content denylist, `getContext()`, category and prefix filters, `indexStats()` |
| `scripts/rag-mcp.mjs` | 24 tools: 8 knowledge tools, `search_codebase` alias, `repo_overview`, `rag_refresh`, 9 `org_*`, `model_route`, 3 `factory_*`; server name `rexora-ai-os` |
| `scripts/rag-verify.mjs` | Freebuff config now read from `servers`, not `mcpServers` (that is the key Freebuff writes) |
| `package.json` | `org`, `org:dashboard`, `models`, `ai-os:verify` |
| `~/.freebuff/mcp.json` | was `{"servers":{}}`; now holds `rag` and `agent-browser` (backup in `~/.mcp-backups/2026-12-13/`) |
| `AGENTS.md` | sections 11–13: organisation, RAG-first, model routing |
| `PROJECT_RULES.md` | section 4: the enforced workflow |
| `.planning/ROADMAP.md`, `.planning/STATE.md` | Phase F row and current state |
| `planning/EXECUTION_TRACKER.md`, `planning/DECISION_LOG.md` | section 22 and Decision 039 |
| `docs/INDEX.md` | links to the new pages |

---

## 3. Commands

```bash
npm run org -- dashboard        # milestone, tasks, reviews, blockers, commits, index health
npm run org -- help             # every flag
npm run models -- list          # providers, models, capability states
npm run models -- doctor        # consistency check
npm run rag:search -- "rbac guard" 5
npm run rag:verify              # 15 agent configs + live MCP probe
npm run ai-os:verify            # 26 behaviour checks
npm run factory:submit -- --agent <name> --task "..." --summary "..."
npm run factory:verify -- <claim-id> --by <other-agent>
```

Exit codes: `ai-os:verify` and `rag:verify` return 1 on any failure. `org` returns 2 on a refused rule (conflict, self-review, bad state) so a script can tell "wrong" from "broken".

---

## 4. Wiring for each agent

| Agent | How it gets the tools | Restart needed |
| :-- | :-- | :-- |
| Freebuff | `~/.freebuff/mcp.json` now holds `rag` and `agent-browser` | **yes** — the app reads config at start |
| Claude Code / generic | project `.mcp.json` (already had `rag`) | yes, if a session was open |
| Cursor | `.cursor/mcp.json` and `~/.cursor/mcp.json` | yes |
| VS Code Copilot | `.vscode/mcp.json` | yes |
| Kiro | `.kiro/settings/mcp.json` (program not installed) | n/a |
| Kilo | `.kilo/kilo.json`, `~/.config/kilo/kilo.json` | yes |
| OpenCode | `~/.config/opencode/opencode.json` | yes |
| Codex | `~/.codex/config.toml` | yes |
| Gemini CLI | `~/.gemini/config/mcp_config.json` | yes |
| Windsurf | `~/.codeium/windsurf/mcp_config.json` | yes |
| Antigravity | its own config; `AGENTS.md` is the rule source | yes |

No new server entry was added to any client that already had one, so a client that worked before keeps its entry. The tool list inside `rag` grew from 6 to 24, and that needs a restart to appear.

---

## 5. Local state and Git

| Path | Git | Why |
| :-- | :-- | :-- |
| `.rag/` | ignored | rebuildable cache |
| `.org/` | **ignored via `.git/info/exclude` in this pass** | task state is local; the readable ledger is committed |
| `.factory/` | ignored | claim state is local; the factory ledger is committed |
| `planning/ORCHESTRATION_LEDGER.md` | tracked | audit trail |
| `ai/model-routing.json` | tracked | the record must travel with the repository |

`.gitignore` itself was **not** edited: another agent had uncommitted changes in it, and this pass may not commit those. The `.org/` entry was added to `.git/info/exclude` instead. **Open item:** add `.org/` to `.gitignore` in a later pass, so a fresh clone ignores it too.

---

## 6. What is still a policy, not a guarantee

| Rule | Status |
| :-- | :-- |
| Read RAG before editing | policy in `AGENTS.md` section 12; the handoff records the sources, and the reviewer checks them. No hook blocks an edit |
| Two agents never share a write scope | **enforced** by the queue for tracked tasks (`SCOPE_CONFLICT`) |
| No self-approval | **enforced** by the queue (`SELF_REVIEW`) and by the factory gate |
| Paid model never used silently | **enforced** by `route()` (`PAID_PROVIDER_BLOCKED`) |
| Secrets never indexed | **enforced** by the denylist, tested by `ai-os:verify` |
| Independent QA before merge | policy plus the factory gate. A person can still merge without a review; Git does not stop it |
| No history rewrite | policy. There is no hook on `git push --force` |
