# REXORA — SPACING, LAYOUT & GEOMETRY SPECIFICATION
## Mathematical Spacing Scales, 12-Column Bento Grids, Shell Metrics, and Container Bounds

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 03  
**Design Reference Authority:** Aniq-UI Bento Grid Architecture (`02-aniq-dashboard-composite.png`)  

---

## 1. Mathematical Spacing Scale (8-Point Grid)

Rexora strictly adheres to an 8-point mathematical spacing system (with 4px half-steps for micro controls):

| Token Name | Pixel Value | REM Value | Primary Application |
| :--- | :---: | :---: | :--- |
| `--rex-space-0.5` | `2px` | `0.125rem` | Badge padding offsets, status dot margins |
| `--rex-space-1` | `4px` | `0.25rem` | Icon-to-text gaps, micro tag padding |
| `--rex-space-1.5` | `6px` | `0.375rem` | Capsule pill internal horizontal padding |
| `--rex-space-2` | `8px` | `0.5rem` | Card internal element separation, button icon gap |
| `--rex-space-3` | `12px` | `0.75rem` | Input field vertical padding, small card gap |
| `--rex-space-4` | `16px` | `1.0rem` | Standard table cell padding, card inner margin |
| `--rex-space-5` | `20px` | `1.25rem` | Bento grid gutter width |
| `--rex-space-6` | `24px` | `1.5rem` | Outer page container padding (Desktop) |
| `--rex-space-8` | `32px` | `2.0rem` | Section breaks, hero header margins |
| `--rex-space-10` | `40px` | `2.5rem` | Drawer section separation |
| `--rex-space-12` | `48px` | `3.0rem` | Empty state vertical wells |
| `--rex-space-16` | `64px` | `4.0rem` | Master top header height |

---

## 2. Master Application Shell Metrics

```
+---------------------------------------------------------------------------------------------------+
|  SIDEBAR RAIL                    |  TOP HEADER BAR (Height: 64px, Sticky Top: 0, z-index: 30)      |
|  Expanded: 240px                 +----------------------------------------------------------------+
|  Collapsed: 68px                 |  MAIN VIEWPORT CONTENT CONTAINER                                |
|  Height: 100vh                   |  Padding: 24px (Desktop) / 16px (Mobile)                       |
|  Fixed Left: 0                   |  Max-Width: 1600px                                              |
|  z-index: 40                     |  12-Column Responsive Bento Grid (Gutter: 20px)                 |
+----------------------------------+----------------------------------------------------------------+
```

### 2.1 Fixed Shell Constants
- **Sidebar Width (Expanded):** `240px` (`15rem`)
- **Sidebar Width (Collapsed Rail):** `68px` (`4.25rem`)
- **Header Bar Height:** `64px` (`4.0rem`)
- **Content Max Width:** `1600px` (`100rem`)
- **Main Viewport Padding:** `24px` on desktop, `16px` on mobile/tablet
- **Contextual Inspection Drawer Width:** `340px` on desktop (`xl`), `380px` on ultrawide (`2xl`)
- **Card Gutter Gap:** `20px` on desktop, `16px` on tablet, `12px` on mobile

---

## 3. 12-Column Responsive Bento Grid Architecture

Bento grids implement CSS Grid (`grid-template-columns: repeat(12, minmax(0, 1fr))`):

| Bento Component | Desktop (`xl` $\ge 1280\text{px}$) | Laptop (`lg` $\ge 1024\text{px}$) | Tablet (`md` $\ge 768\text{px}$) | Mobile (`xs`/`sm`) |
| :--- | :---: | :---: | :---: | :---: |
| **Top KPI Stat Cards** | `col-span-4` (3 per row) | `col-span-4` | `col-span-6` | `col-span-12` |
| **Secondary Donut Meters** | `col-span-4` | `col-span-6` | `col-span-6` | `col-span-12` |
| **Publishing Queue Table** | `col-span-8` | `col-span-12` | `col-span-12` | `col-span-12` |
| **Channel Health Card** | `col-span-4` | `col-span-12` | `col-span-12` | `col-span-12` |
| **Audience Growth Chart** | `col-span-8` | `col-span-12` | `col-span-12` | `col-span-12` |
| **Post Leaderboard List** | `col-span-4` | `col-span-12` | `col-span-12` | `col-span-12` |
| **Content Studio Composer** | `col-span-7` | `col-span-12` | `col-span-12` | `col-span-12` |
| **Live Device Simulator** | `col-span-5` | `col-span-12` | `col-span-12` | `col-span-12` |

---

## 4. Modal Dialogs & Overlay Dimensions

- **Small Confirmation Modal (e.g. Delete Post):** Max width `440px`, padding `24px`, `rounded-2xl` (16px).
- **Standard Action Modal (e.g. Invite Member):** Max width `640px`, padding `28px`, `rounded-2xl` (16px).
- **Large Content Modal (e.g. Bulk CSV Uploader):** Max width `840px`, padding `32px`, `rounded-2xl` (16px).
- **Contextual Inspection Drawer:** Width `340px` desktop, height `calc(100vh - 80px)`.
- **Mobile Bottom Sheet:** Width `100vw`, height `85vh`, `border-top-left-radius: 20px`, `border-top-right-radius: 20px`.
