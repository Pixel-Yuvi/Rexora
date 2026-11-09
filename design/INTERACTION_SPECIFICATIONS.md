# REXORA — INTERACTION & MOTION SPECIFICATIONS
## Comprehensive Contracts for Component States, Keyboard Ergonomics, Drag-and-Drop Physics, and Transitions

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 02  
**Skills Referenced:** `review-animations`, `web-design-guidelines`, `ui-ux-pro-max`  

---

## 1. Global Component State Matrix

Every interactive component in Rexora must implement deterministic visual feedback across all 8 standard interaction states:

| State | Visual Treatment / CSS Contract | Accessibility / ARIA | Example Component |
| :--- | :--- | :--- | :--- |
| **Default (Rest)** | Canvas/Surface tokens (`#0D0F17`, `#161926`), border `rgba(255, 255, 255, 0.07)`, text `#F8FAFC`. | `aria-disabled="false"` | Primary button, table row, input |
| **Hover** | Background brightness lift (`+8%`), specular rim border (`rgba(255, 255, 255, 0.15)`), `transform: translateY(-1px)`. | N/A (Pointer only) | Card hover, table row hover |
| **Active (Pressed)** | Scale down `scale(0.98)`, background brightness drop (`-5%`), shadow depression. | N/A | Button click, pill selection |
| **Focused (Keyboard)** | High-contrast visible focus ring: `outline: 2px solid #14B8A6`, `outline-offset: 2px`, glowing specular aura. | Required for WCAG 2.2 | Inputs, tab stops, buttons |
| **Disabled** | Opacity `0.40`, cursor `not-allowed`, pointer events disabled, no hover/focus transitions. | `aria-disabled="true"`, `tabindex="-1"` | Unfilled form submit, locked action |
| **Loading** | Spinning indicator ring (`border-teal-500 border-t-transparent animate-spin`), text opacity `0.7`, button locked. | `aria-busy="true"` | "Publishing...", "Authenticating..." |
| **Error** | Border `#EF4444`, input glow `0 0 12px rgba(239, 68, 68, 0.25)`, inline error message in red 12px. | `aria-invalid="true"`, `aria-describedby` | Invalid email, quota exceeded |
| **Empty** | Centered dashed well `#161926`, muted illustration/icon, clear instructional copy, and primary action button. | `role="region"` | Empty queue, no channels connected |

---

## 2. Keyboard Ergonomics & Global Shortcuts

Rexora is designed for high-velocity power users who navigate with keyboard-first speed:

```
GLOBAL SHORTCUT KEYS
========================================================================================
SHORTCUT          ACTION                                    TARGET CONTEXT
========================================================================================
⌘ + K  (Ctrl+K)   Open Global Command Palette               Global (Any view)
⌘ + W  (Ctrl+W)   Open Workspace Switcher                   Global (Any view)
⌘ + /  (Ctrl+/)   Open Keyboard Shortcuts Cheatsheet        Global (Any view)
⌘ + F  (Ctrl+F)   Focus In-Page Search Bar                  Dashboard / Queue / Media
⌘ + Enter         Instant Publish / Add to Queue            Content Studio
Esc               Close Detail Drawer / Dismiss Modal       Modal / Drawer / Command Bar
Tab / Shift+Tab   Sequential Focus Traversal                Forms / Navigation Lists
Arrow Up / Down   Navigate Rows / Calendar Slots            Data Table / Calendar Grid
========================================================================================
```

### 2.1 Focus Trap & Tab Order Rules
- **Modals:** When a modal opens (e.g. Invite Member), focus is immediately captured inside the modal. Tabbing wraps within the modal container. Pressing `Escape` restores focus to the triggering element.
- **Contextual Inspection Drawer:** Opening the drawer does **not** trap focus away from the main table, allowing users to use `Arrow Up/Down` on the keyboard to quickly inspect successive table rows while the drawer updates its content dynamically.

---

## 3. Drag-and-Drop Interaction Mechanics

### 3.1 Content Calendar Rescheduling
- **Pick-Up State:** Clicking and holding a post chip (`POST-84920`) lifts the element with a scale increase (`scale(1.04)`), elevated drop shadow (`0 16px 32px rgba(0, 0, 0, 0.6)`), and an opacity drop to `0.9`.
- **Hover Over Target Cell:** When dragged over a calendar date cell, the cell perimeter illuminates with a teal specular border (`2px solid rgba(20, 184, 166, 0.6)`) and a soft ambient glow.
- **Drop & Settle Physics:**
  - Transition curve: Spring physics `damping: 25, stiffness: 350` via Framer Motion.
  - The UI immediately snaps the post chip into the new date cell (Optimistic UI).
  - An asynchronous request (`PATCH /api/v1/posts/:id/reschedule`) synchronizes the new timestamp with PostgreSQL.
- **Reversion on Error:** If the backend rejects the change (e.g., scheduled in the past or network disconnect), the chip smoothly glides back to its original date cell and displays a floating error toast.

### 3.2 Media Library Dropzone
- **Drag Enter:** Dragging files over the browser window activates the dropzone boundary with animated rotating dashed borders in accent teal (`#14B8A6`).
- **File Ingestion:** Dropping files initiates immediate client-side MIME type and size checks before chunked multipart streaming to Supabase Storage.

---

## 4. Motion Curves & Transition Tokens

Rexora uses physics-based spring motions for physical layout elements and smooth cubic-bezier curves for color/state transitions:

```css
:root {
  /* Micro-interactions (Button presses, hover color shifts, icon rotations) */
  --rex-ease-hover:      all 150ms cubic-bezier(0.16, 1, 0.3, 1);

  /* Modal fade & backdrop blur transition */
  --rex-ease-modal:      opacity 200ms ease-out, transform 200ms cubic-bezier(0.16, 1, 0.3, 1);

  /* Contextual Detail Drawer slide-over */
  --rex-ease-drawer:     transform 250ms cubic-bezier(0.16, 1, 0.3, 1);

  /* Pulse telemetry indicator (Channel health active green dot) */
  --rex-anim-pulse:      pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
```

### 4.1 Accessibility Motion Contract (`prefers-reduced-motion`)
If a user has enabled reduced motion preferences in their operating system, all translation and scale animations are immediately disabled:
```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```
All UI elements transition instantly via opacity without spatial motion.
