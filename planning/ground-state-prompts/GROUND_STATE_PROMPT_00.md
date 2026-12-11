# REXORA — GROUND STATE PROMPT 00
## Project Bootstrap, Antigravity Skill Intelligence, GSD Installation and Engineering Preparation

---

### 1. Objective
Establish the foundational engineering environment for Rexora in a clean, isolated directory (`C:\Users\<user>\Desktop\Rexora-GroundUp`). Install GSD Core v1.20.1 locally for Google Antigravity 2.0, audit and score 20 candidate agent skills across Group A (over-recommended) and Group B (under-utilized), install UI UX Pro Max and vetted engineering skills into `.agents/skills/`, establish strict skill conflict rules, register brand and design references, generate project governance documentation, and author the complete 16-stage Ground State development system.

---

### 2. Context
Rexora is an enterprise-grade social media management, publishing, and analytics platform. The previous codebase at `C:\Users\<user>\Desktop\Rexora` is preserved as an archived read-only reference that must never be altered or overwritten. Development is orchestrated using GSD Core's Spec-Driven Development (SDD) cycle under Google Antigravity 2.0. The platform target stack consists of React 19 + TypeScript + Vite + Tailwind CSS + Lucide + Recharts + Motion frontend, Node.js + Express backend, Supabase PostgreSQL / Auth / Realtime / Storage, and Netlify hosting.

---

### 3. Relevant Skills
- `gsd-core` (Local SDD orchestration)
- `ui-ux-pro-max` (Primary design intelligence)
- `playwright-cli` (Browser automation)
- `web-design-guidelines` (UI implementation review)
- `supabase` & `supabase-postgres-best-practices` (Database architecture)
- `api-and-interface-design` (REST interface design)
- `security-and-hardening` (OWASP threat modeling)
- `accessibility` (WCAG 2.2 AA standards)

---

### 4. Implementation Instructions
1. **Workspace & Environment Audit:**
   - Verify Node.js (>=20.x), npm (>=10.x), Git (>=2.40), Python (>=3.10), Google Chrome, and disk space.
   - Record findings in `ENVIRONMENT_AUDIT.md`.
2. **GSD Core Installation:**
   - Execute `npx @opengsd/gsd-core@latest --antigravity --local` inside `Rexora-GroundUp`.
   - Verify `.agents/` runtime marker (`antigravity`), VERSION (`1.20.1`), 72 skills, and hooks.
   - Run `node .agents/gsd-core/bin/gsd-tools.cjs runtime-identity` to verify identity.
   - Generate `.planning/config.json` via GSD tools.
   - Document GSD setup in `planning/GSD_SETUP.md`.
3. **Skill Research & Scoring:**
   - Research all 20 candidate skills (10 Group A, 10 Group B) on a 100-point scale.
   - Record exact commit hashes, licenses, scripts, network requirements, and security risks.
   - Generate `research/SKILL_SCORECARD.md`, `research/OVER_RECOMMENDED_SKILLS.md`, `research/UNDER_UTILIZED_SKILLS.md`, `research/SKILL_SECURITY_AUDIT.md`, `research/SKILL_INSTALLATION_REPORT.md`, and `research/RESEARCH_SOURCES.md`.
4. **Skill Installation:**
   - Install `ui-ux-pro-max` into `.agents/skills/ui-ux-pro-max`. Verify Python BM25 search script.
   - Install vetted Group B skills into `.agents/skills/` with valid `SKILL.md` frontmatter.
   - Establish conflict precedence in `AGENT_SKILL_POLICY.md` and `SKILLS_POLICY.md`.
5. **Project Governance Documentation:**
   - Author `README.md`, `PROJECT.md`, `AGENTS.md`, `ARCHITECTURE.md`, `PROJECT_RULES.md`, `TECHNOLOGY_DECISIONS.md`, `SECURITY_POLICY.md`, `DESIGN_DIRECTION.md`, and `EXECUTION_STATUS.md`.
6. **Ground State Prompt System:**
   - Establish `planning/ground-state-prompts/` and author PROMPT 00 through PROMPT 15.
   - Set up `planning/EXECUTION_TRACKER.md`, `planning/DECISION_LOG.md`, and `planning/QUALITY_GATES.md`.

---

### 5. Dependencies
- Clean directory `C:\Users\<user>\Desktop\Rexora-GroundUp`.
- Node.js, npm, Git, and Python available on host PATH.
- Read-only access to user uploads and archived `Rexora` reference.

---

### 6. Deliverables
1. Initialized Git repository on `main` branch.
2. Verified GSD Core v1.20.1 installation in `.agents/`.
3. Verified `ui-ux-pro-max` and vetted specialist skills in `.agents/skills/`.
4. Complete research documentation suite in `research/`.
5. Complete governance documentation suite in project root.
6. Planning files: `GSD_SETUP.md`, `EXECUTION_TRACKER.md`, `DECISION_LOG.md`, `QUALITY_GATES.md`.
7. 16 independently executable Ground State Prompts in `planning/ground-state-prompts/`.
8. Brand assets transferred to `assets/branding/` (`rexora-logo-universal.png`).

---

### 7. Acceptance Criteria
- [x] Target directory `Rexora-GroundUp` exists and contains a valid Git repository on `main`.
- [x] Legacy codebase `Rexora` remains untouched and uncommitted to this repository.
- [x] `node .agents/gsd-core/bin/gsd-tools.cjs runtime-identity` returns valid `@opengsd/gsd-core` identity.
- [x] `python .agents/skills/ui-ux-pro-max/scripts/search.py "dashboard dark mode" --domain style` returns exit code 0 and valid style tokens.
- [x] All 20 candidate skills scored on 100-point scale with exact commits recorded.
- [x] All vetted skills present in `.agents/skills/` with valid `SKILL.md` YAML frontmatter.
- [x] All 16 Ground State Prompts exist, contain all 11 mandatory sections, and are fully specified.
- [x] Reference to dark dashboard screenshot gap is accurately documented without invented observations.

---

### 8. Verification Commands
```bash
# 1. Verify Git Status
git status

# 2. Verify GSD Core Identity
node .agents/gsd-core/bin/gsd-tools.cjs runtime-identity

# 3. Test UI UX Pro Max Search Engine
python .agents/skills/ui-ux-pro-max/scripts/search.py "dashboard dark mode" --domain style

# 4. Verify Local Skills in .agents/skills
dir /b .agents\skills

# 5. Verify 16 Ground State Prompts
dir /b planning\ground-state-prompts
```

---

### 9. Expected Test Evidence
- Git output showing clean working tree on branch `main`.
- JSON output from GSD runtime identity proving v1.20.1.
- Formatted markdown output from UI UX Pro Max search containing `dark-mode-oled` and color tokens.
- Directory listing showing 16 prompt files from `GROUND_STATE_PROMPT_00.md` to `GROUND_STATE_PROMPT_15.md`.

---

### 10. Failure Conditions
- Modifying or deleting any file in `C:\Users\<user>\Desktop\Rexora`.
- Missing GSD Core installation or corrupted `.agents/` runtime marker.
- Creating empty or stub placeholder prompts in `planning/ground-state-prompts/`.
- Unvetted or failing skill installations without `SKILL.md`.
- Claiming visual observations of dashboard screenshot when file is absent.

---

### 11. Completion Report
Upon passing all acceptance criteria, record completion in `planning/EXECUTION_TRACKER.md`, commit all stage artifacts to Git (`docs: bootstrap project, install gsd core and engineering skills`), and transition execution to Ground State Prompt 01.
