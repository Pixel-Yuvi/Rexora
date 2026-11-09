# GSD Core Setup and Architecture Specification

**Project:** REXORA  
**Engine:** GSD Core (`@opengsd/gsd-core`)  
**Installed Version:** `1.20.1`  
**Runtime:** Google Antigravity 2.0 (`antigravity`)  
**Scope:** Local Workspace (`C:\Users\Yuvraj\Desktop\Rexora-GroundUp`)  
**Official Repository:** `https://github.com/open-gsd/gsd-core`  
**Documentation:** `https://github.com/open-gsd/docs`

---

## 1. Installation & Environment Verification

GSD Core was installed locally using the official, non-destructive installer:
```bash
npx @opengsd/gsd-core@latest --antigravity --local
```

### 1.1 Local Workspace Artifacts Created
The installer targeted `.agents/` within the repository root without polluting user global directories:
- `.agents/VERSION`: Confirms `1.20.1`.
- `.agents/.gsd-runtime`: Confirms `antigravity`.
- `.agents/gsd-core/`: Contains engine bin, templates, workflows, and references.
- `.agents/skills/`: Houses 72 specialized GSD execution skills.
- `.agents/agents/`: Descriptors for agent specializations (`gsd-planner`, `gsd-executor`, `gsd-verifier`, etc.).
- `.agents/hooks/`: Active guard hooks (read-before-edit, secret read protection, catastrophic shrink protection).
- `.agents/gsd-file-manifest.json`: Cryptographic integrity tracking of installed files.
- `.agents/settings.json` & `mcp_config.json`: Companion configuration for Antigravity.

### 1.2 Runtime Identity Check
Verified through GSD's native verification utility:
```bash
node .agents/gsd-core/bin/gsd-tools.cjs runtime-identity
# Output: {"packageName":"@opengsd/gsd-core","version":"1.20.1"}
```

---

## 2. Greenfield Project Workflow & Execution Rules

Rexora operates strictly under GSD's Spec-Driven Development (SDD) lifecycle:

```mermaid
flowchart LR
    A["Discuss & Context"] --> B["Requirements & Plan"]
    B --> C["Dependency-Aware Waves"]
    C --> D["Atomic Execution"]
    D --> E["Goal-Backward Verification"]
    E --> F["Milestone Completion & Git Tag"]
```

### 2.1 The Core GSD Command Pipeline
Only official, verified GSD commands are recognized. No commands are fabricated:
1. `/gsd-new-project` (or `node .agents/gsd-core/bin/gsd-tools.cjs init new-project`): Scaffolds `.planning/` memory directory, gathers requirements, and builds the roadmap.
2. `/gsd-plan-phase <phase>`: Researches, defines user stories, establishes atomic tasks, and creates `PLAN.md`.
3. `/gsd-execute-phase <phase>`: Executes tasks using wave parallelization, atomic Git commits, and deviation control.
4. `/gsd-verify-work <phase>`: Runs goal-backward verification, accessibility audits, and UAT criteria checks.
5. `/gsd-progress`: Checks project health, open blockers, and routes to the next valid action.

### 2.2 Planning Memory Hierarchy (`.planning/`)
- `.planning/config.json`: Granular workflow preferences (security gates, Nyquist validation, ASVS enforcement).
- `.planning/PROJECT.md`: Source of truth for scope, goals, architecture, and technology constraints.
- `.planning/REQUIREMENTS.md`: Scoped functional, architectural, and security requirements.
- `.planning/ROADMAP.md`: Phase breakdown, dependencies, and deliverables.
- `.planning/STATE.md`: Persistent memory of completed milestones, active workstreams, and known issues.
- `.planning/ground-state-prompts/`: The 16 independently executable Ground State Prompts governing engineering stages from bootstrap to production deployment.

### 2.3 Strict Rules of Engagement
1. **Never Skip Failed Dependencies:** No phase or task executes if its prerequisites have not passed verification.
2. **Atomic Commits:** Every task commits its work atomically with structured commit messages (`feat:`, `fix:`, `docs:`, `test:`).
3. **Guard Hooks Active:** Local write hooks prohibit catastrophic shrinkages (>50% file deletion without override) and prevent `.env` credential leaks.
4. **Reproducible Development:** All dependencies must reside within project `package.json` manifests.
