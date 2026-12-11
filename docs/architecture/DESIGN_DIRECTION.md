# REXORA — Visual Design Direction & Design System Foundations

**Project:** REXORA  
**Engine:** GSD Core v1.20.1  
**Primary Design Skill:** UI UX Pro Max (`nextlevelbuilder/ui-ux-pro-max-skill`)  
**Effective Date:** 2026-11-09

---

## 1. Aesthetic Identity & Design Pillars

Rexora embodies an **Obsidian Dark Precision Dashboard** aesthetic tailored for high-output social media managers, growth agencies, and analytical teams. The visual tone is technical, commanding, immersive, and refined.

### Core Visual Principles
1. **Near-Black Obsidian Surfaces:** Deep, eye-friendly OLED backgrounds (`#090A0F`, `#0D0F17`) eliminating glare while preserving true black depth.
2. **Ambient Teal & Emerald Glow:** Subtle, high-tech glow accents (`#10B981`, `#06B6D4`, `#14B8A6`) providing contextual hierarchy, active states, and focus indicators.
3. **Universal Bull/Horns Brand Identity:** Anchored by the user-supplied geometric "R" mark featuring dynamic horned crests (`assets/branding/rexora-logo-universal.png`), signaling strength, momentum, and operational dominance.
4. **Bento Analytical Grid:** Information-dense, modular card layouts that present critical growth metrics, engagement heatmaps, and post queues without clutter.
5. **High-Density Data Tables:** Compact, scannable data displays with subtle borders (`#1F2438`), muted column headers, and explicit status pill tags (`Scheduled`, `Published`, `Draft`, `Failed`).

---

## 2. Reference Register & Gap Status

### 2.1 Universal Brand Logo
- **Asset Location:** `assets/branding/rexora-logo-universal.png` (91,879 bytes)
- **Visual Motif:** Monogram "R" with sharp geometric horns on a bold crimson field.
- **Application:** Primary brand mark for application navigation bar, browser favicon, authentication splash, and workspace avatars.
- **Legacy Asset:** `assets/branding/rexora-logo-legacy-reference.png` (Archived reference from previous directory).

### 2.2 Aniq-UI Dashboard Reference
- **Template Reference:** [Aniq-UI Next.js E-Commerce Admin Dashboard Template](https://www.aniq-ui.com/en/templates/next-js-ecommerce-admin-dashboard-template)
- **Live Interactive Demo:** [Aniq-UI Dashboard Demo](https://ecommerce-clothes-1-admin.aniq-ui.com/en/dashboard)
- **Key Architectural Influences:**
  - Collapsible, icon-driven sidebar with clear active state accents.
  - Bento metric cards with mini sparkline charts and percentage deltas.
  - Clean filter drawers and search bars seamlessly embedded into table headers.
  - Multi-tab navigation for switching between live calendar, list, and board views.

### 2.3 User Dark Dashboard Screenshot Status
- **Audit Finding:** The raw image file of the user's Dark Rexora dashboard screenshot is **not yet present in the workspace**.
- **Standard Applied:** In accordance with prompt rules, **no visual observations or measurements have been invented**.
- **Action Required:** The user must transfer or upload the dark dashboard screenshot during Stage 02 (Design Reverse Engineering). The system is fully prepared to ingest and analyze it upon transfer.

---

## 3. Preliminary Color Tokens (UI UX Pro Max Baseline)

```css
:root {
  /* Surfaces */
  --bg-primary: #090a0f;       /* Deep obsidian canvas */
  --bg-secondary: #0d0f17;     /* Elevated card background */
  --bg-tertiary: #161926;      /* Hover states & active surfaces */
  --border-subtle: #1f2438;    /* Card and divider borders */
  --border-focus: #10b981;     /* Focus ring emerald */

  /* Text & Content */
  --text-primary: #f8fafc;     /* High contrast headings & active data */
  --text-secondary: #94a3b8;   /* Body labels & descriptions */
  --text-muted: #64748b;       /* Timestamps & table column headers */

  /* Accents */
  --accent-emerald: #10b981;   /* Growth positive, success pills */
  --accent-teal: #14b8a6;      /* Interactive links, secondary graphs */
  --accent-cyan: #06b6d4;      /* Analytics curves, active navigation */
  --accent-crimson: #ef4444;   /* Brand horn motif, danger/error states */
  --accent-amber: #f59e0b;     /* Pending review, scheduled warnings */
}
```

---

## 4. Typography & Interaction Standards

1. **Typeface:** Inter or Geist (Google Fonts) for crisp UI legibility at 12px–14px sizes.
2. **Touch Targets:** Minimum 44×44px interactive bounding box for touch and pointer targets.
3. **Motion Physics:** Spring curves (damping: 25, stiffness: 300) with durations between 150ms and 250ms for menu dropdowns, drawers, and modal overlays.
4. **Accessibility:** WCAG 2.2 AA compliant contrast ratio (minimum 4.5:1 for body copy, 7:1 for data tables). Visible focus rings on all keyboard navigable controls.
