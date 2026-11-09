# REXORA — RESPONSIVE ADAPTATION & BREAKPOINT STRATEGY
## Architectural Contracts for Fluid Viewport Scaling, Shell Reconfiguration, and Touch Ergonomics

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 02  

---

## 1. Breakpoint Taxonomy & Device Classes

Rexora targets a wide range of devices from 4K ultrawide agency command walls down to mobile smartphones used by creators on the move.

```
+---------------------------------------------------------------------------------------------------+
| BREAKPOINT   MIN WIDTH   MAX WIDTH   DEVICE ARCHETYPE      SIDEBAR MODE    DRAWER MODE            |
+---------------------------------------------------------------------------------------------------+
| xs           0px         639px       Mobile Smartphone     Off-canvas      Full Bottom Sheet      |
| sm           640px       767px       Large Phone / Phablet Off-canvas      Full Bottom Sheet      |
| md           768px       1023px      Tablet Portrait       68px Icon Rail  Slide-Over (320px)     |
| lg           1024px      1279px      Tablet Landscape      68px Icon Rail  Sticky Right (320px)   |
| xl           1280px      1535px      Desktop / Laptop      240px Expanded  Sticky Right (340px)   |
| 2xl          1536px      ∞           Ultrawide / 4K Monitor240px Expanded  Sticky Right (380px)   |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Shell Transformation Contracts Across Breakpoints

### 2.1 Navigation Sidebar Transformation
- **Desktop (`xl`, `2xl` $\ge 1280\text{px}$):** Persistent expanded sidebar at `width: 240px`. Displays full logo lockup, user profile card with text, and navigation labels with notification counts.
- **Tablet / Small Laptop (`md`, `lg` $768\text{px}–1279\text{px}$):** Collapses into a high-density icon rail at `width: 68px`. Navigation items display centered Lucide icons (`20px`) with tooltips on hover. User profile simplifies to an avatar circle.
- **Mobile (`xs`, `sm` $< 768\text{px}$):** Sidebar is completely hidden off-canvas. A hamburger icon button in the header triggers a slide-over mobile drawer (`width: 280px`) with a frosted backdrop blur overlay (`rgba(9, 10, 15, 0.8)`).

### 2.2 Top Header Transformation
- **Desktop:** Shows full breadcrumbs (`Dashboard > Content Studio > Edit`), centered action pills (`[Export]`, `[+ New Post]`), expanded search bar (`width: 280px` with `⌘K`), language selector, theme toggle, and notification bell.
- **Mobile:** Breadcrumbs collapse into the current view title (`Content Studio`). Search collapses into an icon button that expands an overlay search bar on tap. Language selector moves into the user avatar menu to conserve horizontal space.

### 2.3 Contextual Detail Drawer Transformation
- **Desktop (`xl`, `2xl`):** Sticky pinned right panel (`width: 340px` / `380px`). Sits alongside the primary table/calendar without obscuring content.
- **Tablet (`md`, `lg`):** Slide-over overlay panel (`width: 320px`) with a subtle shadow backdrop. Tapping outside the panel dismisses it.
- **Mobile (`xs`, `sm`):** Transforms into a **Mobile Bottom Sheet** sliding up from the bottom of the viewport (`height: 85vh`, `border-top-left-radius: 20px`, `border-top-right-radius: 20px`). Includes a draggable pull handle for easy swipe-to-dismiss gestures.

---

## 3. Bento Grid & Component Wrapping Rules

| Component | Desktop (`xl`/`2xl`) | Tablet (`md`/`lg`) | Mobile (`xs`/`sm`) |
| :--- | :---: | :---: | :---: |
| **Top KPI Metrics** | 3 Cards (Span 4 each) | 2 Cards (Span 6 each, wraps) | 1 Card (Span 12, vertical stack) |
| **Publishing Queue Table** | Span 8 (Left of Drawer) | Span 12 (Full width) | Span 12 (Card fallback) |
| **Audience Growth Chart** | Span 8 | Span 12 | Span 12 (Scrollable X-axis) |
| **Channel Donut Chart** | Span 4 | Span 6 | Span 12 |
| **Content Studio Editor** | 55% Left Pane | Full Width | Full Width (Tabs toggle Editor/Sim) |
| **Live Device Simulator** | 45% Right Pane | Collapsible Accordion | Toggleable Full View |
| **Calendar Grid** | 7-Column Month Grid | 7-Column (Dense Cells) | 1-Day or 3-Day Swipe View |

---

## 4. Mobile Table Fallback (Card-Based Transformation)

Data tables on desktop (`52px` rows with multiple columns: Checkbox, Thumbnail, Title, Platform, Scheduled Time, Status, Actions) cannot fit gracefully on mobile viewports $< 768\text{px}$.

Rexora implements a responsive table component:
- On desktop/tablet (`$\ge 768\text{px}$`): Standard HTML table with sticky headers.
- On mobile (`$< 768\text{px}$`): Table rows seamlessly transform into **Compact Stacked Cards**:
  ```
  +-------------------------------------------------------------+
  | [Thumbnail 44px]  Why High-Agency Engineers Build Faster    |
  |                   YouTube Shorts • Instagram Reels          |
  |                                                             |
  | Scheduled: Nov 10, 18:30 GMT         Status: [Scheduled]    |
  +-------------------------------------------------------------+
  ```
Tapping any card triggers the Mobile Bottom Sheet detail inspector.

---

## 5. Touch Target Ergonomics & Mobile Rules

1. **Minimum Touch Target:** All interactive mobile buttons, icons, and table rows enforce a minimum touch target of **44px $\times$ 44px** per WCAG 2.2 Success Criterion 2.5.8.
2. **Keyboard Focus & Mobile Virtual Keyboards:** Form inputs automatically scroll into view with 24px clearance above the mobile virtual keyboard.
3. **Swipe Gestures:**
   - Swipe right on mobile edge opens the navigation sidebar.
   - Swipe down on the bottom sheet handle dismisses the post detail drawer.
   - Swipe left/right on calendar navigates between days or weeks.
