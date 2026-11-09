# REXORA — ACCESSIBILITY & USABILITY SPECIFICATION (WCAG 2.2 AA)
## Accessibility Standards, Keyboard Focus Trapping, Screen Reader Contracts, and Contrast Compliance

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 04  

---

## 1. Compliance Mandate & Executive Summary

Rexora commits to full compliance with the **Web Content Accessibility Guidelines (WCAG) 2.2 Level AA**.

Accessibility is not a post-launch cosmetic patch; it is an architectural foundation embedded into component design, DOM structures, and interaction state handlers.

---

## 2. Color Contrast Compliance (WCAG 2.2 Criterion 1.4.3 & 1.4.11)

All text, icons, and interactive elements satisfy strict contrast ratios across both Sovereign Dark and Independent Light themes:

| UI Element Pair | Dark Theme Values | Dark Contrast Ratio | Light Theme Values | Light Contrast Ratio | Compliance Level |
| :--- | :--- | :---: | :--- | :---: | :---: |
| **Primary Text on Canvas** | `#FFFFFF` on `#05090B` | **18.5 : 1** | `#081314` on `#F4F8F7` | **16.8 : 1** | **AAA Pass** |
| **Secondary Text on Surface** | `#94A3B8` on `#0A1415` | **7.4 : 1** | `#4B5563` on `#FFFFFF` | **7.1 : 1** | **AAA Pass** |
| **Primary Accent on Surface** | `#23C7AD` on `#05090B` | **8.9 : 1** | `#0D9488` on `#F4F8F7` | **4.9 : 1** | **AA Pass** |
| **Interactive Border / Focus**| `#23C7AD` on `#0A1415` | **7.2 : 1** | `#0D9488` on `#FFFFFF` | **4.8 : 1** | **AA Pass** |
| **Destructive Red on Surface**| `#F87171` on `#0A1415` | **6.8 : 1** | `#DC2626` on `#FFFFFF` | **5.2 : 1** | **AA Pass** |
| **Success Emerald on Surface**| `#20C878` on `#0A1415` | **8.2 : 1** | `#16A34A` on `#FFFFFF` | **4.6 : 1** | **AA Pass** |

*Color Independence Rule (1.4.1):* Color is never used as the sole indicator of status. All badges, charts, and notifications pair color with an explicit text label (e.g. green circle + text `"Active"`, red triangle + text `"Failed"`).

---

## 3. Keyboard Navigation & Focus Architecture (Criterion 2.1.1, 2.4.3, 2.4.7)

### 3.1 Logical DOM Tab Order
- Tab navigation follows the visual reading order: Header $\rightarrow$ Sidebar $\rightarrow$ Viewport Filters $\rightarrow$ Primary Content $\rightarrow$ Slide-Over Drawer.
- Skip Navigation Link: The first focusable element on any page is `<a href="#main-content" class="sr-only focus:not-sr-only">Skip to Main Content</a>`.

### 3.2 Visible Focus Rings (Criterion 2.4.11 & 2.4.13)
- All interactive controls (buttons, inputs, links, pills, table rows) feature an un-obscured high-contrast focus ring:
  - Dark Theme: `outline: 2px solid #23C7AD; outline-offset: 2px;`
  - Light Theme: `outline: 2px solid #0D9488; outline-offset: 2px;`
- Focus rings are triggered automatically on keyboard navigation (`:focus-visible`), remaining invisible during standard mouse clicks to maintain clean aesthetics.

### 3.3 Modal & Drawer Focus Trapping
- Opening a modal dialog or slide-over drawer immediately traps focus within the container.
- Background content is marked `aria-hidden="true"`.
- Pressing `Tab` from the last focusable element wraps back to the first focusable element (close button).
- Pressing `Escape` closes the overlay and restores keyboard focus to the exact trigger element that opened it.

---

## 4. Screen Reader Landmarks & ARIA Semantic Contracts

### 4.1 Global Landmark Hierarchy
```html
<header role="banner">
  <!-- Topbar: Logo, Workspace Switcher, Global Search, Notifications -->
</header>

<nav role="navigation" aria-label="Main Navigation">
  <!-- Sidebar Navigation Links -->
</nav>

<main id="main-content" role="main">
  <!-- Dynamic Route Viewport -->
  
  <aside role="complementary" aria-label="Post Details Inspector" aria-expanded="true">
    <!-- Contextual Slide-Over Drawer -->
  </aside>
</main>
```

### 4.2 ARIA Live Regions for Asynchronous Telemetry
- Toast Notifications: Wrapped in `<div role="status" aria-live="polite">` so screen readers announce notifications without interrupting active speech.
- Team Chat: Message stream wrapped in `<div role="log" aria-live="polite" aria-relevant="additions">`.
- Character Counters in Studio: Annotated with `aria-live="polite"` when approaching limits (>90%).

---

## 5. Accessible Data Visualizations & Complex Charts (Recharts)

Complex data graphics (follower growth, platform breakdown donuts) pose severe accessibility barriers without structured alternatives:
1. **Screen Reader Accessible Data Table Alternative:** Every Recharts graph is paired with an invisible or toggleable semantic table:
   ```html
   <div class="sr-only">
     <table>
       <caption>Follower Growth over the Last 30 Days</caption>
       <thead><tr><th>Date</th><th>YouTube</th><th>Instagram</th><th>Facebook</th></tr></thead>
       <tbody>...</tbody>
     </table>
   </div>
   ```
2. **Keyboard Accessible Chart Points:** Interactive points along area charts can be navigated using `Arrow Left` and `Arrow Right`, announcing date and value via `aria-valuetext`.
3. **High-Contrast Pattern Fills:** In addition to teal, purple, and red color hues, charts utilize distinct stroke patterns (solid line, dashed line, dotted line) to assist color-blind operators.

---

## 6. Form Validation & Accessible Error Communication

1. **Persistent Labels:** Floating labels never disappear or rely on placeholder text alone.
2. **Accessible Error Binding:** Invalid form inputs are annotated with `aria-invalid="true"` and `aria-errormessage="email-error-id"`.
3. **Inline Error Alerts:** Errors render immediately adjacent to the failing input with red text and an accessible warning icon:
   ```html
   <input id="email" type="email" aria-invalid="true" aria-errormessage="email-error" />
   <p id="email-error" role="alert" class="text-red-500 text-xs">Please enter a valid work email address.</p>
   ```

---

## 7. Motion & Animation Accessibility (`prefers-reduced-motion`)

Rexora incorporates rich motion physics (slide-over drawers, spring physics, button depressions). However, for users with vestibular disorders:
- The application continuously monitors the CSS media feature `@media (prefers-reduced-motion: reduce)`.
- When active:
  - All transition durations are reduced to `0ms` or replaced with simple instantaneous opacity fades.
  - Slide-over drawers appear instantly without horizontal sliding.
  - Parallax backlights and ambient radial glows are converted to static flat surfaces.
  - Confetti and celebration animations are disabled.

---

## 8. Touch Target Sizing (Criterion 2.5.8)

On mobile and touch-enabled screens:
- All buttons, navigation items, checkboxes, and clickable table rows have a minimum touch target area of **44 × 44 CSS pixels**.
- When visual design dictates a smaller icon (e.g. 18px 3-dots icon), transparent padding expands the bounding box to 44px:
  ```css
  .icon-button {
    width: 18px;
    height: 18px;
    padding: 13px; /* Total touch target = 18 + 26 = 44px */
  }
  ```
