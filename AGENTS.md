# REXORA — Agent Operational Guidelines & System Instructions

**Target Audience:** Google Antigravity 2.0 Agents & GSD Subagents  
**Project:** REXORA  
**Engine:** GSD Core v1.20.1  
**Operating System:** Windows  

---

## 1. Core Principles of Engagement

1. **Spec-Driven Discipline:** Never begin coding a feature without an approved specification and an active task plan in `.planning/`.
2. **Context Integrity:** Always read existing project files before editing. Never assume file structure or variable names.
3. **Atomic Commits:** When completing a task, commit changes atomically with standard conventional commit prefixes (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).
4. **Reproducibility:** All scripts and tools must be run from project-local roots without modifying global system configurations.
5. **No Hallucinated Tooling:** Never invent GSD commands or non-existent npm modules. Use verified tools only.

---

## 2. Directory Layout & File Roles

- `client/`: Single Page Application (React 19 + TypeScript + Vite + Tailwind CSS).
- `server/`: REST API server (Node.js + Express + TypeScript).
- `supabase/`: Database definitions, RLS policies, and migration scripts.
- `assets/branding/`: Brand marks, logos (`rexora-logo-universal.png`), and marketing visuals.
- `planning/`: Spec memory, roadmaps, and the 16 Ground State Prompts.
- `.agents/skills/`: Local project skills recognized by Antigravity 2.0.

---

## 3. Skill Activation Protocol

When executing tasks, activate skills progressively as defined in [AGENT_SKILL_POLICY.md](./AGENT_SKILL_POLICY.md):
- **UI Design Tasks:** Query `ui-ux-pro-max` via `.agents/skills/ui-ux-pro-max/scripts/search.py` for design systems and tokens.
- **UI Review Tasks:** Audit output against `web-design-guidelines` and `accessibility`.
- **Motion Tasks:** Verify spring curves and timings against `review-animations`.
- **Database & RLS Tasks:** Enforce rules from `supabase-postgres-best-practices` and `postgresql-table-design`.
- **API Endpoints:** Apply contracts from `api-and-interface-design` and security boundaries from `security-and-hardening`.
- **Testing:** Automate browser verification using `playwright-cli`.

---

## 4. Subagent Dispatch Rules

1. Use designated GSD subagents where appropriate (`gsd-project-researcher`, `gsd-roadmapper`, `gsd-planner`, `gsd-executor`, `gsd-verifier`).
2. When creating Cloud Firestore security rules (if any), delegate strictly to `firestore-rules-author`.
3. Never use `send_message` to communicate with the human user; output visible text directly.
4. Maintain clean workspace isolation when branching subagents.
