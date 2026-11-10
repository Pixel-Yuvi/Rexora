# REXORA — Permanent Engineering Rules & Quality Standards

These 20 rules govern all Rexora engineering conversations, subagents, and development phases. They are permanently active across the entire project lifecycle.

---

## The 20 Permanent Engineering Rules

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
