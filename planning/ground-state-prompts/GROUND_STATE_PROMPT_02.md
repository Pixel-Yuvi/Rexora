# REXORA — GROUND STATE PROMPT 02
## Design Reverse Engineering, Reference Analysis and Component Extraction

---

### 1. Objective
Perform comprehensive reverse-engineering of key visual references: the Aniq-UI Next.js E-Commerce Admin Dashboard Template, the Aniq-UI live interactive demo, and the user-supplied Dark Rexora dashboard screenshot (upon user transfer). Extract precise dimensional metrics, bento grid structures, padding scales, elevation treatments, navigation ergonomics, and data table layouts to inform Rexora's custom design system.

---

### 2. Context
Rexora aims to achieve the aesthetic precision of high-end enterprise dashboards like Linear, Supabase, and Aniq-UI. Rather than copying generic Tailwind components, we reverse-engineer the underlying mathematical spacing, typographic hierarchy, border contrasts, and state transitions of verified reference benchmarks. If the user's Dark Rexora dashboard screenshot has not yet been placed into the workspace, Prompt 02 requests and ingests it before finalizing reverse engineering.

---

### 3. Relevant Skills
- `ui-ux-pro-max` (Querying layout rules and dark mode design systems)
- `web-design-guidelines` (Evaluating layout hierarchy and density standards)
- `playwright-cli` (Automated inspection of reference web demos)

---

### 4. Implementation Instructions
1. **User Dashboard Screenshot Ingestion:**
   - Check `assets/branding/` and workspace root for the user-supplied Dark Rexora dashboard screenshot.
   - If missing, halt and prompt the user to place the file in `assets/branding/dark-dashboard-reference.png`.
   - Once present, extract: surface luminescence, accent hues, metric card proportions, and tabular density.
2. **Aniq-UI Template & Demo Reverse-Engineering:**
   - Inspect [Aniq-UI Dashboard Template](https://www.aniq-ui.com/en/templates/next-js-ecommerce-admin-dashboard-template) and [Live Demo](https://ecommerce-clothes-1-admin.aniq-ui.com/en/dashboard).
   - Deconstruct layout geometry:
     - Sidebar: Expanded width (240px–260px) vs collapsed width (64px–72px), icon alignment, active indicator pills.
     - Header bar: Height (64px), breadcrumbs, search input placement, notification center, workspace switcher.
     - Bento grid: 12-column responsive layout, 4-column metric stat row, 2-column graph area, 1-column activity list.
     - Tables: Row height (48px–56px), horizontal padding (16px), subtle border-bottom (`#1F2438`), pill badges.
3. **Synthesis & Dimensional Specification:**
   - Author `research/DESIGN_REVERSE_ENGINEERING.md` detailing:
     - Exact pixel and rem spacing scales (4px, 8px, 12px, 16px, 20px, 24px, 32px).
     - Component elevation, border radii (6px sm, 8px md, 12px lg, 16px xl), and drop shadow glows.
     - State transition rules (hover, focus, active, disabled).
4. **Anti-Pattern Guard:**
   - Document anti-patterns to avoid (e.g. pure white backgrounds `#FFFFFF`, jarring 0ms state changes, overflowing data tables on mobile).

---

### 5. Dependencies
- Successful completion of Ground State Prompt 01.
- Active internet access for inspecting Aniq-UI live demo.
- Transfer of user-supplied Dark Rexora dashboard screenshot.

---

### 6. Deliverables
1. `research/DESIGN_REVERSE_ENGINEERING.md`
2. `research/LAYOUT_METRICS_SPEC.md`
3. Transferred screenshot in `assets/branding/dark-dashboard-reference.png` (if provided)
4. Updated `planning/EXECUTION_TRACKER.md`

---

### 7. Acceptance Criteria
- [ ] User-supplied dark dashboard screenshot ingested or officially deferred with user confirmation.
- [ ] Comprehensive dimensional analysis of Aniq-UI dashboard with exact spacing, typography, and card dimensions.
- [ ] Component breakdown for Sidebar, Header, Stat Bento, Trend Charts, and Content Tables.
- [ ] Documented layout tokens ready for design system integration in Prompt 03.
- [ ] No frontend code written before design tokens are formalized.

---

### 8. Verification Commands
```bash
# Verify reverse engineering document exists and has full component metrics
Test-Path research\DESIGN_REVERSE_ENGINEERING.md
Test-Path research\LAYOUT_METRICS_SPEC.md

# Inspect metrics content
Get-Content research\DESIGN_REVERSE_ENGINEERING.md | Select-String "Bento", "Sidebar", "Spacing"
```

---

### 9. Expected Test Evidence
- Markdown file `research/DESIGN_REVERSE_ENGINEERING.md` containing detailed component dimension tables and CSS variable candidates.
- Evidence of verified Aniq-UI layout inspection without fabricated metrics.

---

### 10. Failure Conditions
- Inventing measurements or visual observations without inspecting real references.
- Missing responsive breakpoint specifications for mobile and tablet views.
- Skipping user screenshot ingestion without documentation.

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`docs(design): complete design reverse engineering and layout metrics`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 03.
