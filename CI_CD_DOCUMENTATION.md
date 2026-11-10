# Rexora CI/CD Architecture & GitHub Actions Pipeline Specification

## 1. Pipeline Architecture & Security Controls

Rexora utilizes a 3-tier GitHub Actions continuous integration and continuous deployment (CI/CD) architecture:
1. **Continuous Integration (`ci.yml`):** Automatically triggered on every push and pull request to `main`. Enforces zero compiler errors, zero lint warnings, unit tests, integration tests, and Playwright browser regression.
2. **Deploy Preview (`deploy-preview.yml`):** Automatically triggered on pull requests to provision an isolated Netlify preview environment with PR comment feedback.
3. **Production Release (`deploy-production.yml`):** Strictly gated by Git release tags (`rexora-v*`) and GitHub Environment protection rules with mandatory sign-off.

```
Pull Request Opened / Synchronized
               │
               ▼
┌─────────────────────────────────┐
│     ci.yml (Automated Gates)    │
│     ├── ESLint (--max-warnings 0│
│     ├── TypeScript (tsc -b)     │
│     ├── Server Build & Jest     │
│     ├── Vite Production Build   │
│     └── Playwright Regression   │
└────────────────┬────────────────┘
                 │ (Pass)
                 ▼
┌─────────────────────────────────┐
│     deploy-preview.yml          │  Deploys to isolated preview environment
└─────────────────────────────────┘

Push to Release Tag ('rexora-v1.0.0')
               │
               ▼
┌─────────────────────────────────┐
│     deploy-production.yml       │  Requires Environment Sign-Off
│     └── Deploys to Netlify Prod │
└─────────────────────────────────┘
```

---

## 2. Hardened Security Invariants (GitHub Actions)

In strict adherence to GitHub Actions Security Hardening Standards:
- **Pinned Commit SHAs:** All third-party actions are pinned to immutable 40-character commit SHAs (e.g. `actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683`) to eliminate supply-chain poisoning risks from mutable tags.
- **Least-Privilege Permissions:** Workflow-level and job-level `permissions` blocks explicitly declare minimal requirements (e.g. `contents: read`, `checks: write`), preventing token abuse.
- **Branch Protection Rules:** The `main` branch enforces:
  - Required pull request reviews before merging.
  - Required passing status checks (`Code Quality & Security Verification`).
  - No direct pushes permitted.
- **Zero Plaintext Secrets:** Sensitive deployment tokens (`NETLIFY_AUTH_TOKEN`, `NETLIFY_SITE_ID`) are isolated in GitHub Repository Secrets.
