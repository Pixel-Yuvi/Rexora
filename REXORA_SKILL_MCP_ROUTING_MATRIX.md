# REXORA — Skill and MCP Routing Matrix

**Written:** 2026-12-13
**Rule:** a tool is used when the task needs it. Nothing is installed for show, and no agent claims a tool it did not call.

---

## 1. Who uses what

| Task | Primary worker | Skill to read first | Tool | Verification |
| :-- | :-- | :-- | :-- | :-- |
| Project planning, milestone | `ceo` | `gsd-phase`, `project-operations` | `org_*`, `search_decisions` | `planning/EXECUTION_TRACKER.md` updated |
| Architecture decision | `cto` | `architecture-designer`, `api-and-interface-design` | `get_architecture_context`, `search_decisions` | a Decision Record row |
| React or Next.js screen | `frontend` | `react-best-practices`, `nextjs-developer`, `frontend-design` | `get_source_context`, `agent-browser` | `npm run typecheck`, `npm run lint`, a browser snapshot |
| UI polish and accessibility | `frontend` | `ui-ux-pro-max`, `web-design-guidelines`, `accessibility` | `agent-browser` | contrast and focus check by eye or Playwright |
| API endpoint | `backend` | `api-and-interface-design`, `typescript-pro` | `get_source_context`, `search_security_findings` | `npm --prefix server test` |
| PostgreSQL or RLS | `database-security` | `postgres-pro`, `postgresql-table-design`, `supabase` | `search_security_findings` | a migration plus a test; live RLS not verified here |
| Security review | `qa` | `security-and-hardening`, `security-reviewer` | scanners, `search_previous_agent_work` | independent report and a diff read |
| Video or audio | `creative-media` | `ffmpeg`, `ffmpeg-auto-clipper-v2`, `motion-graphics` | local CLI | playback and duration check |
| Test evidence | `qa` | `test-master`, `playwright-expert` | `get_test_evidence`, `factory_verify` | the command output itself |
| Documentation | `docs` | `documentation`, `readme-craft`, `writing-guidelines` | `search_project_knowledge`, `get_source_context` | every claim points at a file or command |
| Toolchain or MCP change | `research-toolchain` | `mcp-builder`, `skill-creator` | `npm run rag:verify` | the audit output |
| Code review | `qa` | `code-reviewer`, `change-review` | `factory_*`, diff read | verdict in `planning/FACTORY_LEDGER.md` |

---

## 2. Skill catalogue (20 categories)

Skills live in `.agents/skills/<name>/SKILL.md`; 547 folders exist, and the index holds one chunk per `SKILL.md` (`category: skill`). Names below were checked on disk.

| # | Category | Skills in this repository | When to use | Activation |
| :-- | :-- | :-- | :-- | :-- |
| 1 | Project governance | `gravitas`, `gravitas-typescript`, `gravitas-highstakes`, `project-operations` | before any change; before any completion claim | read `SKILL.md`; `python .agents/skills/gravitas/scripts/doctor.py` |
| 2 | GSD planning | `gsd-phase`, `gsd-plan-phase`, `gsd-execute-phase`, `gsd-verify-work`, `gsd-ship`, `gsd-health` | milestones, task plans | Antigravity GSD skills, or the templates by hand |
| 3 | React | `react-expert`, `react-best-practices`, `react-view-transitions` | component work | read the skill, then `get_source_context` on the file |
| 4 | Next.js | `nextjs-developer`, `next-forge`, `nextjs-on-cloudflare` | App Router, server components, route handlers | same |
| 5 | TypeScript | `typescript-pro`, `typescript-magician` | types, generics, narrowing | same |
| 6 | UI and UX | `ui-ux-pro-max`, `frontend-design`, `web-design-guidelines` | new screens, layout, tokens | `ui-ux-pro-max/scripts/search.py` for tokens |
| 7 | Tailwind | `web-design-guidelines`, `frontend-design` (no dedicated Tailwind folder) | utility classes, breakpoints | read the skill |
| 8 | Backend architecture | `architecture-designer`, `microservices-architect`, `backend` patterns in `api-designer` | service boundaries | read the skill |
| 9 | API design | `api-and-interface-design`, `api-designer`, `graphql-architect` | contracts, status codes, error bodies | read the skill |
| 10 | PostgreSQL | `postgres-pro`, `postgresql-table-design`, `sql-pro` | schema, indexes, constraints | read the skill |
| 11 | Supabase | `supabase`, `supabase-postgres-best-practices` | RLS, storage, auth | read the skill |
| 12 | Security | `security-and-hardening`, `security-audit`, `security-reviewer`, `secure-code-guardian` | auth, tokens, uploads, headers | read the skill; run the gate |
| 13 | Accessibility | `accessibility` | every interactive element | read the skill |
| 14 | Performance | `performance`, `core-web-vitals`, `web-perf` | slow page or heavy bundle | read the skill |
| 15 | Playwright | `playwright-expert`, `playwright-cli`, `webapp-testing` | browser tests | `npx playwright test` |
| 16 | Browser automation | `agent-browser` | look at a page, click, screenshot | `agent-browser open <url>`, `agent-browser snapshot` |
| 17 | Motion graphics | `motion-graphics`, `bang-motion`, `hyperframes`, `review-animations` | animation timing and curves | read the skill |
| 18 | Video processing | `ffmpeg`, `ffmpeg-auto-clipper-v2`, `video`, `feature-video` | clip, encode, subtitle | local CLI plus playback |
| 19 | Blender | **no skill folder on disk.** A setup document exists: `docs/toolchain/REXORA_BLENDER_AGENT_SETUP.md`. No Blender MCP is in the project `.mcp.json` | 3D asset work | not available until a server is configured and probed |
| 20 | Code review | `code-reviewer`, `change-review`, `differential-review`, `second-opinion` | before integration | `factory_submit` then `factory_verify` by another agent |

Duplicates are real and are not removed: for example `playwright-cli` and `playwright-expert`, and several review skills. They cover different depths. A skill folder is never deleted just because its name looks redundant; the routing table picks one and the reader can compare.

---

## 3. MCP servers

| Server | Tools | Config | Auth | Callable now | Used in Rexora |
| :-- | :-- | :-- | :-- | :-- | :-- |
| `rag` (this repository) | 24 tools: 8 knowledge, `search_codebase`, `repo_overview`, `rag_refresh`, 9 `org_*`, `model_route`, 3 `factory_*` | `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, `.kiro/settings/mcp.json`, `.kilo/kilo.json`, 10 machine configs | none | **yes** — probed by `rag:verify` and `ai-os:verify` | yes, this pass |
| `agent-browser` | accessibilty tree, click, type, screenshot | same configs | none | yes (CLI installed, MCP mode starts) | used in earlier UI passes |
| `ai-council` | `ofm_list_models`, `ofm_subagent`, `ai_council_parallel`, `opencode_subagent` | `.mcp.json` (absolute path to `~/.our-free-model/mcp-council/server.mjs`) | `OFM_API_KEY` | **no** — gateway offline and key absent in this shell | yes on 2026-12-08 |
| `gsd` | planning and state tools | Antigravity config (outside the repo) | n/a | not probed this pass | yes, per the 2026-12-08 audit |
| `supabase_mcp` | projects, schema, migrations | Antigravity config | recorded authenticated 2026-12-08 | not probed this pass | read-only audit earlier |
| `netlify` | sites, deploys | Antigravity config | recorded authenticated 2026-12-08 | not probed this pass | deploy telemetry earlier |
| `figma` | design context | Antigravity config | recorded authenticated 2026-12-08 | not probed this pass | **not used** |
| `context7` | library docs | Antigravity config | tools disabled in that session | no | no |
| GitHub (read-only) | repo reads | Antigravity config | **unauthenticated** | no | no |

Installed, configured, authenticated, callable and used are five different states. Only the `rag` server is in the last one today, and `agent-browser` was in it earlier.

---

## 4. Tool usage notes

| Tool | What it does | Where | Permission | Cost |
| :-- | :-- | :-- | :-- | :-- |
| `npm run org -- ...` | task queue: delegate, handoff, review, integrate, dashboard | repo | writes `.org/` (local) and `planning/ORCHESTRATION_LEDGER.md` | free |
| `npm run models -- ...` | model plan and paid gate | repo | read only | free |
| `npm run rag:search -- "words" 5` | terminal search | repo | read only | free |
| `npm run rag:verify` | audit all agent configs and the MCP process | repo plus home configs | read only | free |
| `npm run ai-os:verify` | 26 behaviour checks | repo and a temp folder | writes temp files only | free |
| `npm run factory:submit` / `factory:verify` | claim and independent verification | repo | writes `.factory/` (local) and the factory ledger | free |
| `agent-browser open <url>` | open a page, then `snapshot` | machine | drives Chrome | free |
| `npm run council -- "question"` | ask the free panel | machine | needs the gateway and a key | free when online |

---

## 5. What is not routed

1. No task is routed to a paid provider by default. `model_route` refuses without an explicit opt-in.
2. No task sends `.env` values, tokens or customer text to a gateway. The index refuses those files, and the protocol refuses to pass them on.
3. No agent may use a tool that is not configured for its client. The matrix names the client in the config column; an app that was open during a config change keeps the old list until restart.
