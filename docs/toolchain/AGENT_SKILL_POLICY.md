# REXORA — Agent Skill Policy & Conflict Resolution Hierarchy

**Project:** REXORA  
**Engine:** GSD Core v1.20.1  
**Runtime:** Google Antigravity 2.0  
**Effective Date:** 2026-11-09

---

## 1. Precedence Hierarchy

To prevent conflicting instructions across different skills, rules, and plugins, all agent prompts, tools, and subagents must adhere to the following strict precedence ranking:

```mermaid
flowchart TD
    L1["1. Rexora Project Requirements (PROJECT.md, PRD.md)"] --> L2["2. Security & Architecture Decisions (SECURITY_POLICY.md, ARCHITECTURE.md)"]
    L2 --> L3["3. GSD Core Execution Gates (GSD_SETUP.md, QUALITY_GATES.md)"]
    L3 --> L4["4. Primary UI UX Pro Max Design System (design-system/MASTER.md)"]
    L4 --> L5["5. Specialist Engineering Skills (Supabase, API Design, Postgres)"]
    L5 --> L6["6. Verification & Audit Skills (Web Design Guidelines, A11y, Animation, Playwright)"]
```

1. **Rexora Project Requirements (`PROJECT.md`, `planning/ground-state-prompts/`):** Highest authority. Project scope and functional deliverables override any generic skill opinion.
2. **Rexora Security & Architecture Decisions (`SECURITY_POLICY.md`, `ARCHITECTURE.md`):** Zero-trust auth, no plaintext credentials in code, strict Vite SPA + Express + Supabase architecture.
3. **GSD Core Execution Requirements (`GSD_SETUP.md`, `QUALITY_GATES.md`):** Spec-Driven Development, wave parallelization, atomic commits, verification gates, guard hooks.
4. **Primary UI UX Pro Max Design System:** Sole authority for visual style generation, color tokens, typography scales, and CSS variables.
5. **Relevant Specialist Engineering Skills:**
   - `supabase` & `supabase-postgres-best-practices`: Supabase client and PostgreSQL RLS.
   - `postgresql-table-design` & `database-migration`: DDL design and zero-downtime migration scripts.
   - `api-and-interface-design`: Express REST route contracts and RFC 7807 error responses.
   - `security-and-hardening`: Input sanitization and OWASP security controls.
   - `react-best-practices`: React 19 hooks and bundle optimization.
6. **Verification, Audit & Review Skills:**
   - `web-design-guidelines`: UI review checklist.
   - `accessibility`: WCAG 2.2 AA audit.
   - `review-animations`: Framer Motion craft validation.
   - `playwright-cli`: Autonomous headless browser testing and assertion.

---

## 2. Separation of Concerns & Conflict Rules

### Rule 1: Single Source of Truth for Visual Design
UI UX Pro Max provides the **creative and generative direction** (palettes, font pairings, layout structure). Skills such as `web-design-guidelines` and `review-animations` do **not** dictate visual styling; they serve exclusively as **quality gates and audit rubrics** to inspect the finished implementation.

### Rule 2: Database and Migration Precedence
For PostgreSQL schema and migration scripts, `supabase-postgres-best-practices` and `database-migration` govern execution. If a general coding skill suggests raw inline SQL altering tables directly in application code, it is rejected in favor of versioned Supabase migration files.

### Rule 3: Orchestration and Task Management
GSD Core manages task breakdown, wave parallelization, atomic commits, and verification. No auxiliary skill may initiate unconstrained execution loops or bypass GSD plan gates.

---

## 3. Progressive, Task-Specific Skill Activation

Agents must never load all skills simultaneously into context. Skills are activated progressively based on task domains:

| Task Domain | Permitted Active Skills |
| :--- | :--- |
| **Project & Roadmap Planning** | GSD Core skills (`gsd-planner`, `gsd-roadmapper`), `milestone-verification` |
| **Code Review & Quality Gate** | `coderabbit-review`, `code-reviewer`, `frontend-reviewer`, `security-reviewer`, `architecture-reviewer` |
| **Iterative Defect Repair** | `ralph-iteration`, `react-best-practices` |
| **Visual QA & Responsive Audit** | `visual-quality-review`, `review-animations`, `accessibility`, `playwright-cli`, `qa-reviewer` |
| **MCP Integration Governance** | `secure-mcp-usage` |
| **UI Design & Frontend Craft** | `ui-ux-pro-max`, `react-best-practices`, `review-animations` |
| **Database & API Architecture** | `supabase-postgres-best-practices`, `postgresql-table-design`, `security-and-hardening` |

---

## 4. Independent Review Subagent Dispatch Matrix

| Subagent Name | Scope of Evaluation | Blocking Severity Threshold |
| :--- | :--- | :--- |
| **`code-reviewer`** | Logic correctness, type safety, error handling, code smells | Critical, High |
| **`frontend-reviewer`** | Design token conformance, rendering performance, layout stability | Critical, High |
| **`security-reviewer`** | Secret exposure, JWT validation, RLS scoping, injection vulnerabilities | Critical, High |
| **`qa-reviewer`** | Playwright test coverage, breakpoint stability, visual regression | Critical, High |
| **`architecture-reviewer`** | GSD Core milestone lifecycle, ADR conformance, dependency hygiene | Critical, High |
| **Visual Design & Token Generation** | `ui-ux-pro-max` |
| **Frontend Component Coding** | `react-best-practices`, `ui-ux-pro-max` |
| **Frontend Motion & Transitions** | `review-animations`, `react-best-practices` |
| **Frontend Visual & A11y QA** | `web-design-guidelines`, `accessibility`, `playwright-cli` |
| **Backend API Design & Express Server** | `api-and-interface-design`, `security-and-hardening` |
| **Database Schema, RLS & Migrations** | `supabase-postgres-best-practices`, `postgresql-table-design`, `database-migration` |
| **Authentication & Authorization** | `supabase`, `security-and-hardening` |
| **End-to-End Testing & Verification** | `playwright-cli`, GSD Core (`gsd-verifier`) |
