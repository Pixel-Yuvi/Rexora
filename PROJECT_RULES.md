# REXORA — Project Rules & Engineering Standards

**Project:** REXORA  
**Engine:** GSD Core v1.20.1  
**Runtime:** Google Antigravity 2.0  
**Enforcement:** Mandatory for All Commits and Prompts

---

## 1. Absolute Invariants (Non-Negotiable)

1. **Workspace Isolation:** The legacy repository at `C:\Users\<user>\Desktop\Rexora` is strictly read-only. Never modify, delete, or overwrite files in the old project directory.
2. **Spec-Driven Progression:** No code may be written without an approved Ground State Prompt, an active task plan, and clear acceptance criteria.
3. **One frontend runtime:** the app is Next.js 15 App Router with React 19 (`src/app`; `npm run dev` runs `next dev`, and `npm run build` builds the server then runs `next build`). Do not add a second framework beside it, and do not bring back the removed Vite client folder.
4. **No JSON File Persistence:** Never store application data, tokens, or posts in local JSON files in production. All persistence must reside in Supabase PostgreSQL.
5. **No Long-Running Daemons on Serverless Functions:** Never design a Netlify serverless function as a permanent daemon or listener.
6. **Zero Plaintext Secrets:** Never commit `.env` files, API secrets, database passwords, or OAuth credentials to Git.
7. **Zero-Defect Quality Gates:** No prompt or phase may be marked complete if any automated test, lint, or type check fails.

---

## 2. Code Quality & Formatting Standards

### 2.1 TypeScript & Frontend

- Strict TypeScript configuration (`"strict": true`, `"noImplicitAny": true`).
- Clean functional components with explicit prop interfaces (`interface ButtonProps { ... }`).
- Semantic HTML elements (`<main>`, `<nav>`, `<aside>`, `<header>`, `<article>`, `<button>`). Never use `div` with `onClick` when a `<button>` is appropriate.
- Responsive design mobile-first (Tailwind breakpoints `sm:`, `md:`, `lg:`, `xl:`, `2xl:`).
- Accessible interactive elements (minimum 44×44px touch targets, visible keyboard focus rings, WCAG 2.2 AA contrast >= 4.5:1).

### 2.2 Backend & API

- Layered Express architecture: Routes → Controllers → Services → Data Access.
- Input validation: Every endpoint must validate input payloads using Zod.
- Standard HTTP status codes: `200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `500 Internal Error`.
- Uniform error schema conforming to RFC 7807 Problem Details.

### 2.3 Database & Migrations

- All PostgreSQL identifiers (tables, columns, indexes, constraints) must be `snake_case`.
- Primary keys must use `UUID` or `BIGINT GENERATED ALWAYS AS IDENTITY`.
- Foreign key constraints must explicitly declare deletion behavior (`ON DELETE CASCADE` or `ON DELETE RESTRICT`).
- Every table in `public` must enable Row Level Security (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`).
- Migrations must be versioned, idempotent, and follow the expand-contract zero-downtime strategy.

---

## 3. Git & Verification Rules

1. **Conventional Commits:** All Git commit messages must follow standard conventions:
   - `feat:` New features
   - `fix:` Bug fixes
   - `docs:` Documentation updates
   - `test:` Unit, integration, or E2E tests
   - `refactor:` Code reorganization without functional changes
   - `chore:` Dependency or build tool configuration
2. **Branch Strategy:** Work executes on `main` or task-specific GSD branches (`gsd/phase-...`).
3. **Verification Command Verification:** Every stage requires automated command execution (e.g. `npm test`, `npm run lint`, `npx playwright test`). Output must be documented in verification logs.

---

## 4. AI Workflow Rules

These rules are the standard for every future Rexora change. `REXORA_TOOL_SKILL_MCP_OPERATING_MANUAL.md` gives the commands.

1. **Retrieve before you change.** Use the local `rag` server (`search_project_knowledge`, `get_source_context`, and the focused tools) before a substantive edit, and list the sources in the handoff. The index is keyword based and local; it ranks words, not meaning, so open the file it names.
2. **One task, one owner, one write scope.** Record the task with `npm run org -- delegate`. Two active tasks from different agents may not share a path. A worker that needs another area asks for a child task with `org_request_help`.
3. **A handoff is structured.** Investigated, implemented, files, sources, skills, tools, tests and exact results. "Done, tests pass" is not a handoff.
4. **No self-approval.** A review must come from a different agent, and the factory gate must be run by a different agent name than the one that submitted the claim.
5. **Free models by default.** `scripts/model-routing.mjs` refuses a paid provider unless the caller opts in with `--allow-paid`, and refuses a capability the record does not mark `verified`. Never send a secret or customer text to a gateway.
6. **No secrets in the index.** The denylist in `scripts/rag-core.mjs` blocks `.env` files, key files, tokens and secret-shaped text. Do not weaken it. Do not paste a secret into a task, a handoff or a report.
7. **Report what you did not check.** An unverified item goes in `remainingIssues`, and the CEO repeats it in the final report.
8. **No new tool without a probe.** A new MCP server, skill or model is "configured" until a probe result is recorded. `npm run rag:verify` and `npm run models -- doctor` are the checks.

What is enforced by code: write-scope conflicts, self-review, the paid gate, the secret denylist, and the factory checks. What is policy: reading RAG first, and asking for a review before a merge. Say which one you mean.
