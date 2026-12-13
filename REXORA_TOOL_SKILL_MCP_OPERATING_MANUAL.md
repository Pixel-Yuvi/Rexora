# REXORA — Tool, Skill and MCP Operating Manual

**Written:** 2026-12-13
**Audience:** any person or agent that works in this repository
**Rule:** use the smallest set of tools that finishes the task, and report what you actually ran.

---

## 1. The five-minute start

```bash
cd "C:/Users/<user>/Desktop/Project/Rexora"
npm run org -- dashboard          # what is happening now
npm run rag:search -- "the thing you are about to change" 5
npm run ai-os:verify              # is the local system healthy
```

Then read `AGENTS.md` sections 0 (Gravitas), 7 (one tree), 9 (RAG), 10 (factory) and 11 (organisation).

---

## 2. The daily loop

```text
request → CEO reads RAG → delegate → worker retrieves → worker edits in a worktree
        → handoff → independent review + factory gate → integrate → report
```

| Step | Command | Evidence produced |
| :-- | :-- | :-- |
| Retrieve | `search_project_knowledge`, `get_source_context` | `path:line` in the handoff |
| Plan | `org -- delegate` | task id with scope and acceptance criteria |
| Work | edits in `../rexora-<slug>` worktree | `git diff` |
| Test | `npm run typecheck`, `npm run lint`, `npm --prefix server test`, `npm run build` | exit codes |
| Hand off | `org -- handoff` | structured report |
| Verify | `factory:verify` by another agent, plus `org -- review` | verdict and gate state |
| Integrate | `org -- integrate`, then merge | `planning/ORCHESTRATION_LEDGER.md` row |
| Report | the CEO's message | what changed, what passed, what did not |

---

## 3. Tools, one line each

| Tool | Use it for | Do not use it for |
| :-- | :-- | :-- |
| `rag` MCP (24 tools) | finding code, docs, decisions, skills, test evidence; the task queue; the model plan; the factory gate | proving that code works |
| `agent-browser` | looking at a page, clicking, screenshots | replacing automated tests |
| `npx playwright test` | repeatable browser regression | exploratory clicking |
| `npm run typecheck` | types across the app | style |
| `npm run lint` | ESLint with zero warnings | formatting (that is Prettier) |
| `npm --prefix server test` | API, RBAC, scheduler, persistence | browser behaviour |
| `npm run build` | production build and route table | runtime behaviour |
| `npm run factory:*` | two-agent verification with real commands | reviewing a design |
| `npm run org -- ...` | delegation, handoff, review, integration | running an agent |
| `npm run models -- ...` | choosing a model, blocking paid use | calling a model |
| `npm run council -- "..."` | free multi-model second opinion | a decision that needs a test |
| `agent-browser skills list` | the browser tool's own guide | project rules |

---

## 4. Skills

- 547 folders in `.agents/skills/`. One chunk per `SKILL.md` is in the index, so `search_skill_instructions` finds the right one by words.
- The 20 categories and the exact folder names are in `REXORA_SKILL_MCP_ROUTING_MATRIX.md`.
- To add a skill: put `SKILL.md` in `.agents/skills/<name>/`, run `npm run rag:refresh`, and add one routing row. `.agents/skills/` is ignored by Git in this repository, so a skill for everyone lives in the machine folders (`~/.agents/skills/`, `~/.claude/skills/`).
- A skill is instructions, not code. It does not run itself.

---

## 5. MCP servers

| Server | Start | Where the entry lives |
| :-- | :-- | :-- |
| `rag` | `node scripts/rag-mcp.mjs` | project and machine configs (see `REXORA_AI_AGENT_INVENTORY.md`) |
| `agent-browser` | `cmd /c agent-browser mcp` | same |
| `ai-council` | `node ~/.our-free-model/mcp-council/server.mjs` | project `.mcp.json` only |

Change a server in every config, or the agents run two versions. `npm run rag:verify` fails when a config points somewhere else, has a BOM, or does not parse.

---

## 6. Troubleshooting

| Symptom | Cause | Fix |
| :-- | :-- | :-- |
| `rag:verify` says "no rag server" | that client uses a different key (`servers` in Freebuff and VS Code) | put the entry under the key that client writes |
| an agent does not see the new tools | the app read its config at start | restart the app |
| `search` returns an old line | the file changed after the index read it | `npm run rag:refresh`, then search again |
| `org` returns exit 2 | a rule refused the action (conflict, self-review, bad state) | read the code, fix the cause; do not retry the same command |
| `factory:verify` rejects with `file drift` | a claimed file changed after the claim | submit a new claim |
| `model_route` returns `PAID_PROVIDER_BLOCKED` | the task names a paid provider | use a free task, or opt in and say so |
| `PAID_PROVIDER_BLOCKED` on a free task | the task record is wrong | fix `ai/model-routing.json`, run `models -- doctor` |

---

## 7. Cost and privacy

1. Free providers are the default. Paid providers need `--allow-paid` or `REXORA_ALLOW_PAID=1`, and a line in the report.
2. The index is local. No project text goes to an embedding provider.
3. Do not paste a `.env` value, a token or a customer message into any gateway, agent or report.
4. A model's answer is advice. A test's exit code is evidence.
