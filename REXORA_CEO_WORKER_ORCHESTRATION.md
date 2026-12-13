# REXORA — CEO / Worker Orchestration

**Written:** 2026-12-13
**Code:** `scripts/org-core.mjs` (state and rules), `scripts/org.mjs` (command line), `scripts/rag-mcp.mjs` (`org_*` MCP tools)
**State:** `.org/` (local, ignored). **Readable history:** `planning/ORCHESTRATION_LEDGER.md`.

---

## 1. What this is, and what it is not

It is a task queue with rules that the program enforces: a request, an owner, a write scope, a structured handoff, an independent review and a CEO integration. Two agents cannot hold the same file, and no agent can approve its own work.

It is **not** a chat system, and it is not a scheduler that starts agent programs. The agents are the tools the owner already has (Freebuff, Antigravity, OpenCode, Kilo, and their subagents). The queue is where their work meets, so a handoff is a record, not a memory.

---

## 2. Roles

| Role id | Job | Refuses to |
| :-- | :-- | :-- |
| `ceo` | read the request, retrieve context, split it, delegate, set acceptance criteria, integrate approved work, report evidence | accept a claim without a review |
| `cto` | architecture, module boundaries, API contracts, migration order | change a boundary without a decision record |
| `frontend` | React, Next.js, TypeScript, Tailwind, accessibility, API wiring | touch `server/` or SQL |
| `backend` | Express routes, services, validation, auth, error handling | change schema |
| `database-security` | Supabase, PostgreSQL, migrations, RLS, tokens, storage rules | ship a table without RLS |
| `creative-media` | clipper, FFmpeg, WebCodecs, voice studio, motion, media library | change publishing logic |
| `research-toolchain` | official docs, licences, MCP and skill configuration, comparisons | change product code |
| `qa` | typecheck, lint, unit and integration tests, Playwright, independent review | write the feature it reviews |
| `docs` | README, user docs, architecture pages, reports | describe a behaviour it did not check |

A role is a label on a task, not a permission system. The real limit on a worker is its write scope.

---

## 3. Task lifecycle

```text
delegate → assign → start → handoff → review → integrate
   queued   assigned  in_progress  review   approved    done
                        │            │
                        ├─ blocked   └─ rejected → start again
```

| Step | Command | Rule the program enforces |
| :-- | :-- | :-- |
| Delegate | `npm run org -- delegate ...` | the request, owner and scope are recorded; an overlapping scope held by another agent is refused |
| Assign | `org -- assign <id> --agent <name>` | queued or assigned only; scope checked again |
| Start | `org -- start <id> --agent <name>` | only the owner; every dependency must be `done` |
| Handoff | `org -- handoff <id> ...` | investigated and implemented are required; a file outside the scope is refused; a blocker moves the task to `blocked` |
| Review | `org -- review <id> --by <other>` | reviewer must differ from the author; a rejection needs notes |
| Integrate | `org -- integrate <id>` | only an `approved` task; who integrated is recorded |

The same steps exist as MCP tools: `org_delegate`, `org_assign`, `org_start`, `org_handoff`, `org_request_help`, `org_review`, `org_integrate`, `org_status`, `org_dashboard`. Any MCP-capable agent gets them from the existing `rag` server entry, with no new config.

---

## 4. Dynamic allocation

The CEO picks specialists by the work, not by the calendar.

| Request | Typical team |
| :-- | :-- |
| PostgreSQL policy change | CEO → CTO → database-security → qa → CEO |
| UI screen | CEO → frontend (with the design skill) → qa (Playwright) → CEO |
| API endpoint | CEO → CTO (contract) → backend → database-security (if a table changes) → qa → CEO |
| Video pipeline | CEO → creative-media → qa (playback) → CEO |
| Documentation | CEO → docs → research-toolchain (licence check) → CEO |
| Tooling or MCP change | CEO → research-toolchain → qa (config audit) → CEO |

A task with no reviewer stays `review` and is not integrated. That is the intended failure mode: unfinished work is visible.

---

## 5. Safe concurrent work

1. **Write scope is explicit.** A task lists folders or files. The queue refuses a second active task from a different agent on an overlapping scope, including a parent folder (`server/src/routes` clashes with `server/src/routes/postRoutes.ts`).
2. **Same agent may stack.** Two tasks from one agent on one scope are allowed, because one worker edits one file at a time by nature.
3. **Worktrees for parallel product work.** `AGENTS.md` section 7 still stands: one task, one worktree, one branch, then merge after the checks pass.
4. **No self-merge.** Integration needs an approved review.
5. **The gate is separate.** `factory_submit` / `factory_verify` runs the real commands and compares file hashes, so a handoff is checked by a program as well as by a reviewer.

---

## 6. Daily use

```bash
npm run org -- dashboard                       # where everything stands
npm run org -- delegate --agent backend --role backend \
  --request "Reject an empty post body with 400" \
  --scope server/src/routes --accept "empty body returns 400 with a problem+json body" \
  --verify "npm --prefix server test" --skills api-and-interface-design \
  --rag "server/src/routes/postRoutes.ts"
npm run org -- assign t-... --agent backend
npm run org -- start t-... --agent backend
npm run org -- handoff t-... --agent backend \
  --investigated "read the route and its tests" --implemented "added the zod guard" \
  --files server/src/routes/postRoutes.ts --sources "get_source_context server/src/routes/postRoutes.ts:1-60" \
  --tests "npm --prefix server test" --results "17 suites, 114 tests pass"
npm run org -- review t-... --by qa --verdict approved --notes "re-ran the suite"
npm run org -- integrate t-... --by ceo
```

`npm run org -- help` lists every flag.

---

## 7. Honest limits

1. The queue does not launch agents. A person or the current agent does that. The queue is the shared memory and the rule book.
2. Two agents can use the same name, so the ledger is an audit trail, not an identity check. The factory gate has the same limit and says so (Decision 036).
3. Write scope is checked on text prefixes, not on who holds a file lock.
4. A blocked task stays blocked until a person or the CEO clears the cause. There is no timer and no escalation.
