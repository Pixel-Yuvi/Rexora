# REXORA — Orchestration Pilot Report

**Date:** 2026-12-13
**Purpose:** run one real, small Rexora task through the whole loop — CEO retrieval, delegation, a disposable worktree, a worker handoff, an independent review that rejects a partial fix, the factory gate, integration, and cleanup — instead of describing how it would work.
**Result:** the task was proposed, rejected once, fixed, approved, gated, merged and cleaned up. Details and limits below.

---

## 1. Task chosen

`PROJECT_RULES.md` invariant 3 said the approved frontend is "a React 19 + Vite Single Page Application" and told agents not to introduce Next.js. The code is Next.js 15 App Router (`package.json:7` `next dev`, `package.json:8` `next build`, and the `src/app` tree). A 2026-12-08 toolchain audit had already listed this as a document conflict.

It is a good pilot because it is small, real, reversible, and wrong in a way that retrieval can find.

| Item | Value |
| :-- | :-- |
| Task id | `t-20261213092445-7ca7` |
| Role | `docs` |
| Worker | `docs-worker` |
| Reviewer | `qa-worker` |
| Write scope | `PROJECT_RULES.md` only |
| Base commit | `a36ce45` |
| Branch / worktree | `pilot/org-layer` in `../rexora-pilot-org` |
| Final task state | `done` |

---

## 2. What happened, step by step

| Step | Action | Observed result |
| :-- | :-- | :-- |
| 1. CEO retrieval | `npm run rag:search -- "Next.js Vite PROJECT_RULES frontend architecture" 3` | top hit `PROJECT_RULES.md:1-40`, score 25.622; second hit a milestone requirements page |
| 2. Delegate | `npm run org -- delegate ... --scope PROJECT_RULES.md --accept "invariant 3 matches package.json scripts and the src/app tree"` | task `t-20261213092445-7ca7` created `queued`; scope, skills, tool, RAG context, acceptance and verification recorded |
| 3. Assign and start | `org -- assign`, `org -- start` | `in_progress`; dependency check passed (no dependencies) |
| 4. Worktree | `git worktree add ../rexora-pilot-org -b pilot/org-layer main` | clean copy at `a36ce45`; `git worktree list` showed two trees |
| 5. First attempt | the worker narrowed the second sentence only ("Do not add a second framework beside it") | file changed, first sentence still wrong |
| 6. Handoff 1 | `org -- handoff ... --results "line 14 still says React 19 + Vite Single Page Application"` | task moved to `review`; the worker reported the gap itself |
| 7. Review 1 | `org -- review --by qa-worker --verdict rejected` | **rejected**: "Invariant 3 still says the frontend is a Vite SPA. package.json:7 runs next dev and package.json:8 builds with next build, and src/app holds the App Router tree. Fix the first sentence too, then hand off again." |
| 8. Fix | invariant 3 rewritten to name Next.js 15 App Router, React 19 and the real scripts | `PROJECT_RULES.md:14` matches `package.json:7-8` and the `src/app` tree |
| 9. Handoff 2 | second handoff with sources `get_source_context package.json:7-8`, `PROJECT_RULES.md:14` | `review` again |
| 10. Review 2 | `org -- review --by qa-worker --verdict approved --evidence "PROJECT_RULES.md:14"` | **approved** |
| 11. Gate | `factory submit --agent docs-worker` then `factory verify --by qa-worker` and `--by ceo` | claim `f-20261213092548-165d`; checks `scripts=pass rag=pass` under both names; gate `approved by qa-worker, ceo` |
| 12. Integrate | `org -- integrate t-... --by ceo` | `done`; ledger row written |
| 13. Merge | `git merge --no-ff pilot/org-layer` | merge commit `ccd2c3a` on `main`; worktree commit `e585b95` |
| 14. Cleanup | `git worktree remove`, `git branch -D pilot/org-layer` | `git worktree list` shows only `Rexora ccd2c3a [main]` |

The queue's own history is in `planning/ORCHESTRATION_LEDGER.md`: delegate, assign, start, handoff, rejected review, handoff, approved review, integrate, in that order.

---

## 3. What the pilot proved

1. **Retrieval fed the delegation.** The CEO passed `PROJECT_RULES.md:1-40` and `package.json:7-8` into the task, and the worker used them.
2. **Roles were enforced by the program.** The task could not start before assignment, could not hand off without an investigation, could not be reviewed by its author, and could not be integrated before approval.
3. **A reviewer rejected real work.** The rejection named the exact remaining defect and the evidence, and the task went back to `in_progress` on the next `start`.
4. **The gate ran commands, not opinions.** `scripts` (every `.mjs` parses) and `rag` (index rebuild) ran twice, under two distinct names, on the claimed tree.
5. **Integration was a merge, not an edit.** The change arrived on `main` through a merge commit, and the worktree and branch were deleted, so no second version survives.

---

## 4. What the pilot did not prove

1. **Two different models did not review each other.** The worker, the reviewer and the gate names were commands I ran in this session. The program enforces the role rules, but the independence is procedural: no free gateway was online (`127.0.0.1:18900` returned no connection) and no API key was present in the shell, so a model opinion was not available and was not used. A name in a ledger is not proof of a separate model (Decision 036 says the same).
2. **The pilot did not test a product feature.** It is a documentation truth fix, chosen because it is small and reversible. A code task needs `typecheck`, `lint` and `tests` in the gate; this one used `scripts,rag` because no code changed.
3. **The factory rows for this claim are not in the committed ledger.** The gate ran inside the worktree, so it appended to the worktree copy of `planning/FACTORY_LEDGER.md`. That worktree was removed on purpose, so those rows went with it. The claim id, the verdicts and the gate line are in this report from the command output. `planning/FACTORY_LEDGER.md` in `main` also carries uncommitted rows from another agent's claims, so this pass did not commit that file.
4. **No browser or visual check was involved.** Nothing rendered.

---

## 5. Cost

No paid provider was called. No model was called at all. The run cost no tokens beyond this session, and it used about 0.7 s of CPU per index rebuild.

---

## 6. Repeat it

```bash
git worktree add ../rexora-<slug> -b task/<slug> main
npm run org -- delegate --agent <worker> --role <role> --request "<what>" \
  --scope <paths> --accept "<testable criterion>" --verify "<command>" --rag "<paths you retrieved>"
npm run org -- assign <id> --agent <worker>
npm run org -- start <id> --agent <worker>
# ... work inside the worktree ...
npm run org -- handoff <id> --agent <worker> --investigated "..." --implemented "..." --files <paths> \
  --sources <path:line> --tests <command> --results "<exact result>"
npm run org -- review <id> --by <other-agent> --verdict approved|rejected --notes "..." --evidence "..."
npm run org -- integrate <id> --by ceo
git merge --no-ff task/<slug>
git worktree remove ../rexora-<slug> && git branch -d task/<slug>
```
