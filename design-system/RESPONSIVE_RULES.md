# REXORA — RESPONSIVE ADAPTATION & FLUID SCALING RULES
## Breakpoint Engine, Shell Transformations, Mobile Touch Contracts, and Content Stacking

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 03  

---

## 1. Breakpoint Grid Matrix

Rexora implements a mobile-first responsive architecture supporting six discrete viewport classes:

```css
/* Tailwind CSS / Standard Media Query Breakpoints */
@theme {
  --breakpoint-xs:  0px;     /* Mobile Phone Portrait */
  --breakpoint-sm:  640px;   /* Mobile Phone Landscape / Phablet */
  --breakpoint-md:  768px;   /* Tablet Portrait */
  --breakpoint-lg:  1024px;  /* Tablet Landscape / Small Laptop */
  --breakpoint-xl:  1280px;  /* Standard Desktop / High-Res Laptop */
  --breakpoint-2xl: 1536px;  /* Ultrawide Displays / 4K Monitors */
}
```

---

## 2. Shell Transformation Contracts

| Breakpoint Range | Navigation Sidebar | Master Top Header | Contextual Detail Drawer | Bento Grid Columns |
| :--- | :--- | :--- | :--- | :---: |
| **`xs` / `sm` ($< 768\text{px}$)** | Off-canvas drawer (tap hamburger to open) | Single-title + icon actions (search wraps) | Full-width Mobile Bottom Sheet (`85vh`) | 1 Column (stacked) |
| **`md` ($768\text{px}–1023\text{px}$)** | Collapsed 68px Icon Rail with hover tooltips | Full breadcrumbs + icon search | Slide-over overlay panel (`320px`) | 2 Columns |
| **`lg` ($1024\text{px}–1279\text{px}$)** | Collapsed 68px Icon Rail | Full breadcrumbs + search bar | Sticky pinned right panel (`320px`) | 3 Columns |
| **`xl` ($1280\text{px}–1535\text{px}$)** | Full expanded 240px sidebar with logo | Full breadcrumbs, search, actions | Sticky pinned right panel (`340px`) | 4 Columns / 12 Bento |
| **`2xl` ($\ge 1536\text{px}$)** | Full expanded 240px sidebar | Full breadcrumbs, search, actions | Sticky pinned right panel (`380px`) | 12 Bento Grid |

---

## 3. Mobile Table Transformation (The Card Stack Pattern)

On desktop ($\ge 768\text{px}$), tabular publishing queues render dense 52px table rows with multiple data columns. On mobile ($< 768\text{px}$), the table automatically reflows into a list of vertical stacked cards:
```
+-------------------------------------------------------------+
| [Thumbnail 48px]  Why High-Agency Engineers Build Faster    |
|                   YouTube Shorts • Instagram Reels          |
|                                                             |
| Slot: Nov 10, 18:30 GMT              Status: [Scheduled]    |
+-------------------------------------------------------------+
```
Tapping any card slides up the **Mobile Bottom Sheet** with full post metadata and previews.

---

## 4. Touch Target & Input Safety Rules

1. **44px Touch Targets:** All clickable interactive elements on viewports $< 1024\text{px}$ must provide at least a `44px × 44px` physical touch bounding box (WCAG 2.2 Success Criterion 2.5.8).
2. **Virtual Keyboard Clearance:** Form inputs in the Content Studio and modals automatically apply `scroll-margin-bottom: 40px` to prevent input fields from being hidden beneath the mobile on-screen keyboard.
3. **No Horizontal Scroll on Viewport Body:** The document root `body` strictly enforces `overflow-x: hidden`. Any multi-column data views (e.g. detailed analytics logs) provide internal scroll containers with custom thin scrollbars.
