# REXORA — Ralph Loop Policy
## Controlled Iterative Development, Defect Remediation, and Safety Guardrails

**Version:** 1.0.0  
**Effective Date:** 2026-11-10  
**Methodology:** Ralph Wiggum Iterative Development Technique  
**Reference:** https://ghuntley.com/ralph/ | https://github.com/wiggumdev/ralph  

---

## 1. Overview & Purpose

The Ralph development technique provides a disciplined, bounded mechanism for autonomous iterative problem-solving. It prevents two common engineering failure modes:
1. **Giving up too early:** Stopping after a single failed test when a minor syntax or type adjustment would fix it.
2. **Infinite hallucination loops:** Modifying files in endless aimless loops that compound errors and exhaust context.

In Rexora, Ralph loops are strictly bounded and test-driven.

---

## 2. The 11-Step Iteration Workflow

For any defect identified by automated testing, static analysis, or independent code review:

1. **Write One Clear Implementation Objective:** State precisely what must be fixed (e.g. "Eliminate horizontal viewport blowout on mobile 390px in CalendarPage").
2. **Define Measurable Acceptance Criteria:** State the exact condition of success.
3. **Define Required Test Command:** Identify the exact test command (e.g. `npx playwright test e2e/responsive.spec.ts`).
4. **Execute First Implementation Iteration:** Apply targeted, minimal code modifications.
5. **Inspect Changed Files & Git Diff:** Check `git diff` to ensure changes are surgical and do not introduce unintended side effects.
6. **Run Test Command:** Execute the defined test command.
7. **Review Failure (if any):** Read exact error traces, line numbers, and failure assertions.
8. **Apply Corrections:** Refine the implementation based on error feedback.
9. **Run Tests Again:** Re-execute the test command.
10. **Save Progress & Findings:** Document progress in task logs.
11. **Stop Upon Completion or Blocker:** Halt immediately once tests pass, or when iteration limit or genuine blocker is hit.

---

## 3. Strict Safety Limits & Stopping Rules

- **Iteration Limit:** Default maximum of **4 iterations**. An absolute maximum of 5 iterations is permitted only when a test demonstrably advances toward resolution.
- **No Infinite Loops:** Under no circumstances may an agent run an unbounded retry loop.
- **Immediate Human Escalation Triggers:**
  Stop and request user guidance immediately if blocked by:
  - Third-party OAuth approval or credential provisioning.
  - Destructive database operations (e.g., dropping production columns).
  - Subjective visual/design decisions requiring human product judgment.
  - Paid service tier activations or subscription changes.
  - Unresolvable architectural conflicts.
- **Truthful Reporting:** If tests fail after the iteration ceiling, report the exact failure and logs. Never claim tests passed when they did not.
