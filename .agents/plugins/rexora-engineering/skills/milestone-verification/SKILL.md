---
name: milestone-verification
description: Quality gate verification skill for Rexora milestones. Enforces the 7-stage quality gate checklist and produces standardized sign-off reports.
---

# Milestone Verification Skill

This skill governs the verification and sign-off process required to transition between Rexora development stages under GSD Core.

## The 7-Stage Milestone Quality Gates

### Gate 1 — Plan
- [ ] PRD and ground state prompt requirements fully understood.
- [ ] Dependencies and prerequisites verified.
- [ ] Acceptance criteria explicitly defined with measurable pass conditions.
- [ ] Security and multi-tenant implications identified.

### Gate 2 — Implement
- [ ] Relevant specialist skills loaded before writing code.
- [ ] Subagents deployed where context isolation is beneficial.
- [ ] Code strictly conforms to design tokens and architecture contracts.
- [ ] No unapproved external libraries added.

### Gate 3 — Validate
- [ ] TypeScript check passes: `npm run typecheck` (`tsc --noEmit`).
- [ ] ESLint passes: `npm run lint` (`--max-warnings 0`).
- [ ] Production build succeeds: `npm run build` (`tsc -b && vite build`).
- [ ] Unit & integration test suites exit with code 0.
- [ ] Automated browser tests pass: `npx playwright test`.

### Gate 4 — Independent Review
- [ ] CodeRabbit review executed or documented as unauthenticated fallback.
- [ ] Independent reviewer subagent audits git diff.
- [ ] Security audit checks secrets, JWT, and RLS policies.
- [ ] All Critical and High severity findings resolved.

### Gate 5 — Iterative Refinement
- [ ] Any test failures or defects resolved via bounded Ralph loops (≤ 4 iterations).
- [ ] Git diff inspected to verify zero regression or dead code.

### Gate 6 — GSD Verification
- [ ] Acceptance criteria checklist evaluated item by item.
- [ ] Concrete test evidence recorded with timestamps and logs.
- [ ] Known limitations and technical debt documented honestly.

### Gate 7 — Ship
- [ ] Update `planning/EXECUTION_TRACKER.md`.
- [ ] Update `EXECUTION_STATUS.md`.
- [ ] Append new decisions to `planning/DECISION_LOG.md`.
- [ ] Sign off Gate in `planning/QUALITY_GATES.md`.
- [ ] Create atomic Git commit checkpoint.
- [ ] Unlock subsequent milestone prompt.
