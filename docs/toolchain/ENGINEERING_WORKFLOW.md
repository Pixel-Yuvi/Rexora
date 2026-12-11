# REXORA — Permanent Engineering Workflow Specification
## GSD Core Lifecycle, Independent Code Review, Ralph Bounded Iteration, and Quality Gates

**Version:** 1.0.0  
**Effective Date:** 2026-11-10  
**Status:** Permanent Project Standard  
**Orchestration Engine:** GSD Core v1.20.1 on Google Antigravity 2.0  

---

## 1. Executive Summary

This document formalizes the permanent engineering workflow for all current and future development phases of the Rexora platform. It establishes a multi-layered quality system uniting:
1. **GSD Core Discipline:** The mandatory 5-phase lifecycle: `DISCUSS → PLAN → EXECUTE → VERIFY → SHIP`.
2. **Independent Code Review:** Mandatory CodeRabbit CLI evaluations (or specialist subagent fallback) on all significant PRs and prompt milestones.
3. **Ralph Bounded Iterations:** Controlled, test-driven feedback loops (maximum 4–5 iterations) for resolving defects with strict exit conditions.
4. **Specialist Subagent Isolation:** Independent evaluation personas (`code-reviewer`, `frontend-reviewer`, `security-reviewer`, `qa-reviewer`, `architecture-reviewer`).
5. **Automated Verification:** Playwright E2E browser regression, visual reference snapshots, WCAG 2.2 AA accessibility, and strict TypeScript/ESLint static analysis.

```mermaid
flowchart TD
    subgraph GSD["GSD Core Lifecycle"]
        D["1. DISCUSS (Scope, Persona, Journeys)"] --> P["2. PLAN (Phased Waves & Dependencies)"]
        P --> E["3. EXECUTE (Atomic Commits & State Mutations)"]
        E --> V["4. VERIFY (Test Logs & Visual Evidence)"]
        V --> S["5. SHIP (Git Tag & Milestone Archive)"]
    end

    subgraph QualityPillars["Quality Pillars"]
        CR["CodeRabbit Independent Review"]
        RL["Ralph Bounded Iteration (Max 4-5)"]
        PW["Playwright Automated E2E & Visual QA"]
    end

    E --> CR
    CR -->|Defects Found| RL
    RL -->|Tests Pass| V
    E --> PW
    PW --> V
```

---

## 2. The 5-Phase GSD Core Lifecycle

### Phase 1: DISCUSS
- Clarify domain requirements, multi-network API constraints (YouTube, Instagram, Facebook), and user persona journeys.
- Identify potential blockers, third-party token requirements, and data model considerations.
- Artifacts: Scope notes, requirement updates in `planning/PRD.md`.

### Phase 2: PLAN
- Decompose the milestone into atomic, dependency-ordered tasks and execution waves.
- Formulate explicit, falsifiable acceptance criteria for every task.
- Map required skills and define subagent assignments.
- Artifacts: Task breakdown in `.planning/`, updated `planning/EXECUTION_TRACKER.md`.

### Phase 3: EXECUTE
- Activate required specialist skills before coding.
- Implement features with atomic conventional commits (`feat:`, `fix:`, `refactor:`, `test:`).
- Keep implementation decoupled: UI components consume service interfaces; service interfaces use adapters.
- Preserve zero-warning static analysis standards: `npm run typecheck` and `npm run lint`.

### Phase 4: VERIFY
- Execute automated Playwright browser test suite across 4 responsive viewports.
- Execute unit and integration tests.
- Capture visual snapshots and verify contrast against WCAG 2.2 AA standards.
- Run independent code review via CodeRabbit CLI or independent reviewer subagents.
- If defects are detected, invoke a bounded Ralph loop to repair failures.
- Artifacts: Test logs, `VISUAL_QA_REPORT.md`, `ACCESSIBILITY_REPORT.md`, `RESPONSIVE_QA_REPORT.md`.

### Phase 5: SHIP
- Update `planning/EXECUTION_TRACKER.md` with 100% verified status.
- Sign off Quality Gate in `planning/QUALITY_GATES.md`.
- Document new architectural decisions in `planning/DECISION_LOG.md`.
- Update `EXECUTION_STATUS.md`.
- Commit milestone checkpoint to Git.
- Unlock subsequent milestone prompt.

---

## 3. Independent Code Review Protocol

No developer or implementing agent is permitted to approve its own work.
- **Primary Reviewer:** CodeRabbit CLI (`& "$env:LOCALAPPDATA\Programs\coderabbit\coderabbit.exe" review --committed --agent`).
- **Review Points:** End of every major prompt milestone, significant API modifications, database migrations, security-critical changes.
- **Triage Matrix:**
  - **Critical / High:** Mandatory blocker. Must be repaired before phase completion.
  - **Medium:** Addressed or formally deferred with rationale in `DECISION_LOG.md`.
  - **Low / Informational:** Backlogged for future optimization.
- **Fallback Rule:** If CodeRabbit authentication or network access is unavailable, deploy `code-reviewer` and `security-reviewer` subagents alongside TypeScript compiler and ESLint audits. Transparently record fallback usage in `VISUAL_QA_REPORT.md` and `CODE_REVIEW_POLICY.md`.

---

## 4. Ralph Bounded Iteration Protocol

When automated tests or independent code reviews flag defects:
1. Define a single, isolated objective (e.g. "Resolve table overflow and missing focus ring on search input").
2. Define exact test command (`npx playwright test e2e/responsive.spec.ts`).
3. Set hard iteration ceiling: **Maximum 4 iterations** (absolute ceiling of 5 with documented justification).
4. Run iteration: Make minimal code change → run test → inspect diff.
5. Exit conditions:
   - Success: Test passes → exit loop, stage changes, commit.
   - Failure: Limit reached → halt execution, document exact failure trace, request human input. Never loop infinitely.

---

## 5. Permanent Quality Gate Checklist

Every Rexora milestone must satisfy the 7 lifecycle gates detailed in `planning/QUALITY_GATES.md`:
- **Gate 1 (Plan):** Requirements, dependencies, and criteria defined.
- **Gate 2 (Implement):** Skills activated, tokens honored, clean architecture.
- **Gate 3 (Validate):** Typecheck, lint, unit tests, and production build pass.
- **Gate 4 (Independent Review):** CodeRabbit / specialist subagent sign-off.
- **Gate 5 (Iterative Refinement):** Bounded Ralph loops resolve defects.
- **Gate 6 (GSD Verification):** Evidence-based verification against PRD.
- **Gate 7 (Ship):** Living docs updated, atomic commit created, next gate unlocked.
