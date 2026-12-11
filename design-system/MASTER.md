# REXORA — MASTER DESIGN SYSTEM SPECIFICATION
## The Canonical Source of Truth for Visual Identity, Tokens, Components, and Motion

**Document Version:** 2.0.0  
**Generated Date:** 2026-11-09  
**Status:** Canonical Source of Truth  
**Governing Prompt:** Ground State Prompt 03  
**Skills Reference:** `ui-ux-pro-max`, `web-design-guidelines`, `review-animations`, `accessibility`  

---

## 1. Master Architecture & Documentation Suite

This Master Specification is the central index for Rexora's complete design system. Every sub-domain is comprehensively defined in its dedicated modular contract:

```
design-system/
├── MASTER.md                     <-- Canonical Master Specification (This File)
├── BRAND_GUIDELINES.md           <-- Brand personality, Universal Bull Logo rules, clear space
├── COLOR_TOKENS.md               <-- Master color system, WCAG AA/AAA contrast ratios
├── TYPOGRAPHY.md                 <-- Inter / JetBrains Mono, tabular numerals, typography scale
├── SPACING_AND_LAYOUT.md         <-- 8-pt spacing, 12-col Bento grid, shell & modal bounds
├── COMPONENTS.md                 <-- Full UI component catalog (Navigation, Inputs, Tables, Overlays)
├── DARK_THEME.md                 <-- Sovereign dark theme (#05090B, teal ambient backlights)
├── LIGHT_THEME.md                <-- Studio light theme (#F4F8F7, #FFFFFF, high-contrast text)
├── MOTION_GUIDELINES.md          <-- Framer Motion spring physics, transitions, reduced-motion
├── ACCESSIBILITY.md              <-- WCAG 2.2 Level AA compliance, focus rings, ARIA landmarks
├── ICONOGRAPHY.md                <-- Lucide React rules, icon tokens, platform brand compliance
├── DATA_VISUALIZATION.md         <-- Recharts standards, chart palettes, tooltips, heatmaps
├── RESPONSIVE_RULES.md           <-- Breakpoint matrix, collapsing rails, card table fallback
├── DESIGN_DECISIONS.md           <-- Architectural design decisions (DSD-01 through DSD-08)
├── PREVIEW.html                  <-- Standalone interactive visual preview reference board
└── tokens/
    ├── colors.json               <-- Machine-readable color tokens
    ├── typography.json           <-- Machine-readable typography tokens
    ├── spacing.json              <-- Machine-readable spacing and layout tokens
    └── motion.json               <-- Machine-readable spring and motion tokens
```

---

## 2. Sovereign Visual Direction & Palette Synthesis

Rexora unites two authoritative design benchmarks into one original and cohesive visual language:
- **Reference A (`01-primary-dark-dashboard.png`):** Controls the visual identity — OLED near-black canvas (`#05090B`), deep teal-charcoal surfaces (`#0A1415`, `#101E1F`), ambient teal radial glow, dense 52px table rows, and the sticky 32% contextual detail inspection drawer (`POST-84920`).
- **Reference B (`02-aniq-dashboard-composite.png`):** Controls the structural layout — 12-column responsive Bento grid, KPI sparklines (14-day trajectory), circular progress donut gauges, and seamless dark/light theme parity.

### Primary Color Tokens
```css
:root {
  --rex-background:        #05090B; /* Near-black application base */
  --rex-sidebar:           #030809; /* Ultra-deep sidebar navigation */
  --rex-surface:           #0A1415; /* Standard bento card surface */
  --rex-surface-elevated:  #101E1F; /* Form inputs, search, modals */
  --rex-border:            #1B3231; /* Subtle 1px perimeter border */
  --rex-foreground:        #F5FAF9; /* High-contrast white primary text */
  --rex-muted:             #92A8A4; /* Muted teal-grey secondary copy */
  --rex-primary:           #23C7AD; /* Radiant brand teal */
  --rex-primary-strong:    #14B88A; /* Growth emerald */
  --rex-secondary:         #55A9DE; /* Sky cyan telemetry */
  --rex-success:           #20C878; /* Published success */
  --rex-warning:           #EBAF54; /* Scheduled pending warning */
  --rex-danger:            #E65C69; /* Failed dispatch / alert */
  --rex-brand-crimson:     #DC2626; /* Handcrafted Bull Logo mark signature */
}
```

---

## 3. Brand Identity & Universal Bull Logo

The brand identity preserves the handcrafted modern geometric "R" with bull horns established in Prompt 00:
- **Symbol:** [`assets/branding/rexora-icon.svg`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/assets/branding/rexora-icon.svg) (Square crimson badge)
- **Lockup:** [`assets/branding/rexora-logo-horizontal.svg`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/assets/branding/rexora-logo-horizontal.svg) (Horizontal wordmark with teal accent dot)
- **Vector Glyph:** [`assets/branding/rexora-mark.svg`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/assets/branding/rexora-mark.svg)
- **Monochrome:** [`assets/branding/rexora-mark-monochrome.svg`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/assets/branding/rexora-mark-monochrome.svg)

---

## 4. Verification & Interactive Preview

A standalone visual reference board is compiled and verified in:
📄 **[`design-system/PREVIEW.html`](file:///C:/Users/<user>/Desktop/Rexora-GroundUp/design-system/PREVIEW.html)**

The preview demonstrates:
- Instant Dark $\leftrightarrow$ Light theme toggling with zero flash.
- 12-Column Bento grid KPI cards with micro-sparklines and progress meters.
- Dense 52px publishing queue data table with status pill badges.
- Pinned 32% contextual detail inspection drawer (`POST-84920`).
- Text inputs, primary buttons, secondary buttons, and responsive layout behavior.
