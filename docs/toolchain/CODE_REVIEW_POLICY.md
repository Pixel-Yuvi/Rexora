# REXORA — Independent Code Review Policy
## Standards, Execution Protocol, Severity Triage, and Fallback Governance

**Version:** 1.0.0  
**Effective Date:** 2026-11-10  
**Target:** All Pull Requests, Prompt Milestones, and Architectural Changes  

---

## 1. Purpose & Philosophy

Self-assessment by the implementing engineer or AI agent is insufficient for enterprise-grade SaaS production. An independent code review must scrutinize every non-trivial change to detect:
- Correctness and logic regressions.
- Concurrency issues and race conditions in post dispatching.
- Missing input validation and edge-case mishandling.
- Security vulnerabilities (XSS, CSRF, JWT validation, RLS leaks).
- Suboptimal rendering cycles and memory leaks.
- Architectural inconsistencies against documented ADRs.

---

## 2. Primary Reviewer: CodeRabbit CLI

Rexora integrates CodeRabbit CLI as its primary independent code review engine.

### 2.1 Installation & Readiness Verification
- **Binary Location:** `%LOCALAPPDATA%\Programs\coderabbit\coderabbit.exe`
- **Verification Command:**
  ```powershell
  & "$env:LOCALAPPDATA\Programs\coderabbit\coderabbit.exe" doctor
  ```
- **Execution Command for Milestones:**
  ```powershell
  & "$env:LOCALAPPDATA\Programs\coderabbit\coderabbit.exe" review --committed --base-commit <BASE_SHA> --agent
  ```

### 2.2 Interactive Authentication & Privacy Boundaries
- Authentication requires interactive OAuth via browser (`coderabbit auth login`).
- In environments where interactive browser login is pending user authorization:
  1. The CLI emits a unique fallback authorization URL.
  2. The system documents that CodeRabbit CLI is installed and ready for authentication.
  3. The system executes the **Independent Subagent Fallback Review** (detailed below) rather than stalling or falsely claiming CodeRabbit ran.

---

## 3. Severity Classification Rubric

| Severity Level | Definition | Milestone Impact | Action Required |
|:---|:---|:---|:---|
| **CRITICAL** | Security vulnerabilities (SQLi, auth bypass, secret leaks), data corruption risks, broken build, unhandled crashes | **HARD BLOCKER** | Must be immediately resolved before milestone sign-off. |
| **HIGH** | Functional bugs, timezone miscalculations (`Asia/Kolkata`), broken state mutations, memory leaks, unhandled API error rejections | **HARD BLOCKER** | Must be resolved before shipping the phase. |
| **MEDIUM** | Missing boundary validation, code duplication, performance bottlenecks, unmemoized heavy chart calculations | **CONDITIONAL** | Fix within active phase or document in `DECISION_LOG.md`. |
| **LOW** | Minor styling discrepancies, redundant imports, naming inconsistencies | **NON-BLOCKING** | Log as technical debt for subsequent cleanup. |
| **INFORMATIONAL**| Architectural observations, future feature suggestions | **NON-BLOCKING** | Recorded in review report for future reference. |

---

## 4. Fallback Review Protocol: Specialist Reviewer Subagents

When CodeRabbit service access or authentication is unavailable:
1. **Dispatch Specialist Reviewers:**
   - `code-reviewer`: Reviews full git diff for logic, TypeScript correctness, and error handling.
   - `frontend-reviewer`: Reviews layout stability, token adherence, and rendering performance.
   - `security-reviewer`: Reviews authentication, token storage, and input sanitization.
   - `qa-reviewer`: Audits Playwright test coverage and responsive viewports.
   - `architecture-reviewer`: Checks GSD lifecycle compliance and ADR alignment.
2. **Execute Strict Static Analysis:**
   ```powershell
   npm run typecheck
   npm run lint
   ```
3. **Audit Results:** All findings are synthesized into a formal Review Report with clear severity tags and remediation actions.
