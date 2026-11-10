---
name: ralph-iteration
description: Controlled iterative development technique based on Ralph Wiggum development loops. Guides bounded test-driven repair cycles with strict iteration limits and stop rules.
---

# Ralph Iterative Development Skill

This skill defines the Ralph Wiggum bounded iteration workflow for resolving bugs, test failures, and accessibility defects during Rexora development.

## 1. Core Methodology
The Ralph loop executes tight, test-driven iteration cycles against one explicit objective until all tests pass or a genuine blocker is reached.

```
       [Define Objective & Tests]
                   │
                   ▼
       ┌──► [Implement Change]
       │           │
       │           ▼
       │     [Execute Tests]
       │           │
[Retry]├── [Tests Fail?] ── (Iteration Count < Max)
       │           │
       │           ▼ (Tests Pass)
       └─── [Verified Complete] ──► [Commit Checkpoint]
```

## 2. Mandatory Loop Guardrails
Every Ralph development loop must enforce:
1. **Explicit Objective:** One clearly stated goal (e.g. "Fix table keyboard navigation and ARIA role mismatch on row checkbox").
2. **Measurable Completion Condition:** Exact passing test commands (e.g. `npx playwright test e2e/accessibility.spec.ts` exits with code 0).
3. **Strict Iteration Limit:** Default maximum of **4 iterations** (absolute maximum of 5 only when justified). Never run unbounded loops.
4. **Diff Inspection:** Inspect `git diff` after each iteration to prevent code bloat or accidental regression.
5. **Immediate Stop Rules:** Stop and request human input immediately if blocked by:
   - External OAuth or credentials.
   - Destructive database migrations.
   - Ambiguous design or product requirements.
   - Paid third-party service activations.

## 3. Iteration Procedure
1. Record iteration state in `.scratch/ralph-loop.json` or task logs:
   - `iteration_number`: (1 to 5)
   - `objective`: Target defect
   - `test_command`: Shell command
   - `previous_error`: Exact stack trace
2. Apply minimal targeted fix.
3. Run test command.
4. If passed: Stage changes, commit, and terminate loop.
5. If failed: Increment iteration counter. If counter exceeds limit, halt, record findings in `RALPH_LOOP_LOG.md`, and report blocker.
