---
name: coderabbit-review
description: Execute independent code reviews using the CodeRabbit CLI or independent review subagent fallback. Covers CLI invocation, severity classification, and defect remediation.
---

# CodeRabbit Independent Code Review Skill

This skill governs the execution of independent AI-driven code reviews for Rexora milestones and pull requests.

## 1. When to Trigger CodeRabbit Review
Execute an independent code review for:
- Meaningful feature completion (e.g. prompt milestones).
- Significant refactoring.
- Security-sensitive code changes (OAuth, JWT, RLS policies).
- API schema or endpoint modifications.
- Database migrations.
- Publishing scheduler state machine modifications.
- Release candidates.

## 2. CLI Execution Protocol

### Step 1: Preflight Verification
Verify CodeRabbit CLI installation and readiness:
```powershell
& "$env:LOCALAPPDATA\Programs\coderabbit\coderabbit.exe" doctor
```

### Step 2: Run Review
Execute review on the relevant diff or commit range:
```powershell
# Review uncommitted changes
& "$env:LOCALAPPDATA\Programs\coderabbit\coderabbit.exe" review --uncommitted --agent

# Review against a base commit
& "$env:LOCALAPPDATA\Programs\coderabbit\coderabbit.exe" review --committed --base-commit <BASE_SHA> --agent
```

### Step 3: Handle Authentication Status
- If signed in: Process structured JSON findings emitted by `--agent`.
- If authentication is required (`coderabbit auth login`):
  1. Record that CodeRabbit authentication requires interactive browser login.
  2. Provide the login command and callback URL to the user.
  3. **Deploy the Fallback Review Protocol** immediately. Never claim a review passed if it did not execute.

## 3. Fallback Review Protocol
When the CodeRabbit service is unauthenticated or unreachable:
1. Deploy the `code-reviewer` and `security-reviewer` subagents to review `git diff <BASE_SHA>..HEAD`.
2. Run strict static analysis:
   ```powershell
   npm run typecheck
   npm run lint
   ```
3. Classify all findings using the standard severity rubric:
   - **CRITICAL / HIGH:** Must be resolved before milestone sign-off.
   - **MEDIUM:** Address or document in `DECISION_LOG.md`.
   - **LOW / INFORMATIONAL:** Record for future optimization.
