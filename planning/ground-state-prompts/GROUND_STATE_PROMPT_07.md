# REXORA — GROUND STATE PROMPT 07
## Motion Choreography, Responsive Refinement, Accessibility (WCAG 2.2 AA) and Visual QA

---

### 1. Objective
Refine the Rexora frontend to the highest tier of engineering craft. Implement fluid, physics-based Motion (Framer Motion) animations for modals, dropdowns, page transitions, and toast notifications adhering to Emil Kowalski's standards. Audit and achieve 100% WCAG 2.2 AA accessibility compliance (visible focus rings, screen reader labels, keyboard traps, `prefers-reduced-motion`). Ensure responsive perfection across mobile (375px), tablet (768px), laptop (1024px), and ultra-wide (1920px+). Execute automated visual regression and accessibility checks using Playwright CLI.

---

### 2. Context
Visual polish and accessibility separate hobbyist projects from enterprise-grade software. Jarring animations, broken keyboard navigation, poor contrast, and mobile layout overflows undermine user confidence. In this stage, the completed interactive frontend is subjected to rigorous quality engineering before moving to backend service implementation.

---

### 3. Relevant Skills
- `review-animations` (Animation craft rubric, spring parameters, duration limits)
- `accessibility` (WCAG 2.2 AA compliance, ARIA markup, keyboard traps)
- `web-design-guidelines` (Touch target boundaries, spacing consistency, focus states)
- `playwright-cli` (Automated browser testing and accessibility snapshots)

---

### 4. Implementation Instructions
1. **Motion Choreography (Framer Motion):**
   - Apply spring physics parameters (stiffness 300, damping 25) for modals and dropdown menus.
   - Page transitions: Subtle fade-in with 4px vertical rise (`opacity: 0 -> 1, y: 4 -> 0`, duration 180ms).
   - Card hover states: Hardware-accelerated transforms (`transform: translateY(-2px)`, subtle border glow).
   - Respect `prefers-reduced-motion`: When detected via media query, disable spatial motion and fallback to instant opacity fades.
2. **Accessibility (WCAG 2.2 AA Audit):**
   - Verify minimum color contrast (>= 4.5:1 for body copy, >= 3:1 for headings and data metrics).
   - Ensure all icon buttons have explicit `aria-label` attributes (e.g. `<button aria-label="Close modal">`).
   - Modal focus trapping: When modals open, focus moves to the first interactive element and cannot tab into the background. Pressing `Escape` closes the modal.
   - Screen reader live regions: Ensure alert toasts and publishing state updates use `aria-live="polite"`.
   - Keyboard navigation: Full tab navigation through all navigation links, table rows, and composer controls with high-visibility emerald focus rings (`focus-visible:ring-2 focus-visible:ring-emerald-500`).
3. **Mobile-First Responsive Refinement:**
   - Mobile (< 768px): Collapsible mobile drawer menu, stacked bento metric cards, horizontal scrolling tables with sticky first columns, full-screen composer modal.
   - Tablet (768px–1024px): 2-column bento grid, compact sidebar.
   - Desktop (>= 1024px): Full 12-column bento grid, expanded sidebar, side-by-side device preview in composer.
4. **Automated Visual & Accessibility Testing with Playwright:**
   - Use `playwright-cli` to boot the application in headless Chromium:
     - Capture accessibility snapshot: `playwright-cli snapshot`
     - Verify zero axe-core or WCAG rule violations.
     - Capture screenshots of Dashboard, Calendar, and Composer across 375px, 768px, and 1280px viewports.

---

### 5. Dependencies
- Successful completion of Ground State Prompt 06.
- Operational `playwright-cli` in `.agents/skills/playwright-cli`.
- Verified `review-animations` and `accessibility` skills.

---

### 6. Deliverables
1. Motion-enhanced components in `client/src/components/ui/` with `prefers-reduced-motion` support.
2. Fully accessible markup across all views with keyboard focus management.
3. Responsive layout test suite verifying mobile, tablet, and desktop viewports.
4. Visual test screenshots saved to `client/tests/visual-snapshots/`.
5. `research/ACCESSIBILITY_AUDIT_REPORT.md` documenting WCAG 2.2 AA compliance.
6. Updated `planning/EXECUTION_TRACKER.md`.

---

### 7. Acceptance Criteria
- [ ] 100% WCAG 2.2 AA compliance verified with 0 critical accessibility violations.
- [ ] Keyboard navigation fully functional from login to post scheduling without mouse input.
- [ ] All animations respect `prefers-reduced-motion` and do not cause cumulative layout shifts (CLS < 0.05).
- [ ] Responsive layout adapts flawlessly without horizontal scrollbars on 375px mobile viewports.
- [ ] Playwright CLI snapshots confirm all interactive element refs are present and accessible.

---

### 8. Verification Commands
```bash
# 1. Start client preview server and run visual test
cd client
npm run build
# 2. Run Playwright headless browser check
playwright-cli open http://localhost:5173
playwright-cli snapshot
playwright-cli screenshot --filename=dashboard-desktop.png
playwright-cli close
```

---

### 9. Expected Test Evidence
- Clean terminal output from accessibility linter or Playwright snapshot.
- Generated screenshot images showing flawless dark OLED rendering at multiple resolutions.

---

### 10. Failure Conditions
- Any interactive icon button lacking an accessible name or label.
- Modal dialogs allowing keyboard focus to escape to the underlying page.
- Layout breaking or horizontal overflow on small mobile screens.

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`feat(client): implement motion physics, wcag 2.2 aa accessibility and responsive layouts`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 08.
