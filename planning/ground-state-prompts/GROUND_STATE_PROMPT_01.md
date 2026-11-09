# REXORA — GROUND STATE PROMPT 01
## Product Discovery, Market Requirements, Persona Profiling and Competitor Research

---

### 1. Objective
Execute deep product discovery for Rexora, formulate a comprehensive Product Requirements Document (PRD), conduct rigorous competitive intelligence against market leaders (Buffer, Hootsuite, Sprout Social, Later), define core user personas, map feature prioritization (MoSCoW), and establish functional requirements for cross-platform publishing, real-time analytics, and team collaboration.

---

### 2. Context
Social media management software frequently suffers from clunky interfaces, fragmented platform support, slow publishing feedback, and restrictive team licensing tiers. Rexora targets growth agencies, enterprise brand managers, and high-cadence creator studios who demand a fast, unified, obsidian dark operations command center across YouTube, Instagram, and Facebook. This stage establishes the exact product scope, feature boundaries, and domain models before visual design and architecture commence.

---

### 3. Relevant Skills
- `gsd-core` (Workflow & requirement management via `gsd-tools requirements`)
- `api-and-interface-design` (Domain entity and contract planning)
- `web-design-guidelines` (User experience benchmarks)

---

### 4. Implementation Instructions
1. **Competitive Intelligence Breakdown:**
   - Analyze Buffer, Hootsuite, Sprout Social, and Later across 6 dimensions: multi-network composer, scheduling calendar, asset library, analytics & reporting, team collaboration, and pricing/licensing friction.
   - Document strengths, weaknesses, gaps, and Rexora's asymmetric advantages.
   - Save in `research/COMPETITOR_ANALYSIS.md` and `research/COMPETITOR_MATRIX.md`.
2. **User Persona Profiling:**
   - Define 3 primary personas:
     - *Agency Growth Director (Sarah):* Manages 15+ client accounts, requires approval workflows, client-facing PDF/CSV exports, and strict workspace isolation.
     - *Solo Creator Studio (Marcus):* High-cadence daily publishing across YouTube Shorts & Instagram Reels, needs instant bulk scheduling and asset tagging.
     - *Corporate Brand Specialist (Elena):* Requires audit logs, role-based security, compliance checks, and team comment threads.
3. **Product Requirements Document (PRD):**
   - Author `planning/PRD.md` covering:
     - Executive summary and strategic vision.
     - Core functional requirements (Post Composer, Visual Calendar, Analytics Bento, Media Vault, Team Workspaces).
     - Non-functional requirements (p95 page load < 800ms, 99.9% publishing reliability, WCAG 2.2 AA accessibility).
     - Out-of-scope boundaries (e.g. TikTok direct publishing in v1, paid ad campaign management).
4. **GSD Requirements Scoping:**
   - Initialize `.planning/REQUIREMENTS.md` using GSD's standard requirements format.
   - Map requirements to planned Ground State Prompts (02–15).

---

### 5. Dependencies
- Successful completion of Ground State Prompt 00.
- Clean Git repository on branch `main`.
- Operational GSD Core v1.20.1 in `.agents/`.

---

### 6. Deliverables
1. `research/COMPETITOR_ANALYSIS.md`
2. `research/COMPETITOR_MATRIX.md`
3. `planning/PRD.md`
4. `.planning/REQUIREMENTS.md`
5. Updated `planning/EXECUTION_TRACKER.md`

---

### 7. Acceptance Criteria
- [ ] Detailed competitor breakdown of Buffer, Hootsuite, Sprout Social, and Later with concrete feature matrices.
- [ ] 3 detailed user personas with explicit workflows, pain points, and technical requirements.
- [ ] Scoped PRD with defined MVP feature set, MoSCoW prioritization, and non-functional metrics.
- [ ] `.planning/REQUIREMENTS.md` populated and validated via GSD tools.
- [ ] Zero code or UI implementation started during this stage.

---

### 8. Verification Commands
```bash
# Verify PRD and requirements files exist and are populated
Test-Path planning\PRD.md
Test-Path research\COMPETITOR_ANALYSIS.md
Test-Path .planning\REQUIREMENTS.md

# Verify GSD recognizes requirements
node .agents/gsd-core/bin/gsd-tools.cjs check predicate
```

---

### 9. Expected Test Evidence
- Non-empty `planning/PRD.md` (> 3,000 words) detailing functional and non-functional specifications.
- Validated markdown tables in `COMPETITOR_MATRIX.md` with explicit platform feature comparisons.
- GSD requirements state confirming tracked requirements without orphan references.

---

### 10. Failure Conditions
- Creating high-level, vague requirements without concrete field definitions and API boundaries.
- Attempting to scaffold React code or database tables before PRD sign-off.
- Omitting multi-tenant workspace isolation requirements.

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`docs(planning): complete product discovery, competitor matrix and prd`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 02.
