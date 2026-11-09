# REXORA — LAYOUT METRICS & DIMENSIONAL SPECIFICATION
## Comprehensive Geometric Contracts for Responsive Grid, Shell Architecture, and Component Bounds

**Generated:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Target:** Ground State Prompt 02  

---

### 1. Viewport Breakpoint Hierarchy

| Breakpoint | Minimum Width | Maximum Width | Target Device Class | Sidebar Mode | Drawer Mode | Bento Columns |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **`xs`** | `0px` | `639px` | Mobile Portrait / Landscape | Off-Canvas Overlay | Bottom Sheet (Full) | 1 Col |
| **`sm`** | `640px` | `767px` | Large Mobile / Phablet | Off-Canvas Overlay | Bottom Sheet (Full) | 2 Col |
| **`md`** | `768px` | `1023px` | Tablet Portrait | Collapsed Rail (68px) | Slide-Over (320px) | 2 Col |
| **`lg`** | `1024px` | `1279px` | Tablet Landscape / Small Laptop | Collapsed Rail (68px) | Sticky Right (320px) | 3 Col |
| **`xl`** | `1280px` | `1535px` | Standard Desktop / Laptop | Expanded (240px) | Sticky Right (340px) | 4 Col / 12 Bento |
| **`2xl`** | `1536px` | `∞` | Ultrawide / 4K Monitor | Expanded (240px) | Sticky Right (380px) | 12 Bento Grid |

---

### 2. Master Application Shell Geometry

```
+---------------------------------------------------------------------------------------------------+
|  SIDEBAR           |  HEADER BAR (Height: 64px, Sticky Top: 0, z-index: 30)                      |
|  Width: 240px      +------------------------------------------------------+-----------------------+
|  Fixed Left: 0     |  MAIN CONTENT VIEWPORT CONTAINER                     |  INSPECTION DRAWER    |
|  Height: 100vh     |  Padding: 24px (Desktop) / 16px (Mobile)             |  Width: 340px         |
|  z-index: 40       |  Scrollable: Y-Axis                                  |  Sticky Top: 80px     |
|                    |  12-Column Responsive Bento Grid (Gutter: 20px)      |  z-index: 20          |
+--------------------+------------------------------------------------------+-----------------------+
```

#### 2.1 Fixed Shell Metrics
- **Sidebar Width (Expanded):** `240px` (`15rem`).
- **Sidebar Width (Collapsed Rail):** `68px` (`4.25rem`).
- **Header Bar Height:** `64px` (`4.0rem`).
- **Contextual Inspection Drawer Width:** `340px` (`21.25rem`) on `xl`, `380px` (`23.75rem`) on `2xl`.
- **Main Viewport Content Padding:** `24px` (`1.5rem`) on desktop, `16px` (`1.0rem`) on mobile.
- **Card Gutter Gap:** `20px` (`1.25rem`).

---

### 3. Bento Grid Column Spanning Rules

Using a 12-column CSS Grid (`grid-template-columns: repeat(12, minmax(0, 1fr))`):

| Bento Component | Desktop (`xl` ≥ 1280px) | Laptop (`lg` ≥ 1024px) | Tablet (`md` ≥ 768px) | Mobile (`sm`/`xs`) |
| :--- | :---: | :---: | :---: | :---: |
| **Primary KPI Stat Card** | `col-span-4` (3 per row) | `col-span-4` | `col-span-6` | `col-span-12` |
| **Secondary Metric Gauge** | `col-span-4` (Donut / Ring) | `col-span-6` | `col-span-6` | `col-span-12` |
| **Publishing Queue Table** | `col-span-8` (Left panel) | `col-span-12` | `col-span-12` | `col-span-12` |
| **Channel Health Card** | `col-span-4` (Right panel) | `col-span-12` | `col-span-12` | `col-span-12` |
| **Full Audience Growth Chart**| `col-span-8` | `col-span-12` | `col-span-12` | `col-span-12` |
| **Post Leaderboard List** | `col-span-4` | `col-span-12` | `col-span-12` | `col-span-12` |
| **Content Studio Composer** | `col-span-7` (Editor) | `col-span-12` | `col-span-12` | `col-span-12` |
| **Live Device Simulator** | `col-span-5` (Simulator) | `col-span-12` | `col-span-12` | `col-span-12` |

---

### 4. Interactive Component Sizing Contracts

#### 4.1 Buttons & Interactive Controls
- **Button Large (`h-12`):** Height `48px`, font-size `15px`, padding `0 24px`, border-radius `rounded-xl` (`12px`) or `rounded-full`.
- **Button Medium (`h-10` - Standard):** Height `40px`, font-size `14px`, padding `0 18px`, border-radius `rounded-xl` (`12px`) or `rounded-full`.
- **Button Small (`h-8`):** Height `32px`, font-size `13px`, padding `0 12px`, border-radius `rounded-lg` (`8px`) or `rounded-full`.
- **Icon Button (`size-10`):** `40px × 40px`, icon size `20px × 20px`, `rounded-xl` or `rounded-full`.
- **Icon Button Small (`size-8`):** `32px × 32px`, icon size `16px × 16px`, `rounded-lg`.

#### 4.2 Form Inputs & Select Controls
- **Search Bar:** Height `40px`, font-size `14px`, horizontal padding `12px`, icon `18px`, shortcut pill `20px` height.
- **Form Text Field:** Height `42px`, font-size `14px`, horizontal padding `14px`, border radius `12px`.
- **Textarea (Post Composer):** Min-height `180px`, line-height `1.5`, font-size `15px`, padding `16px`.
- **Dropdown / Select Menu:** Item height `36px`, padding `8px 12px`, border radius `8px`.

#### 4.3 Data Table Metrics
- **Header Row:** Height `40px`, uppercase tracking-wider `11px`, font-weight `600`, color `#64748B`.
- **Data Row (Standard Density):** Height `52px`, padding `12px 16px`.
- **Data Row (Dense Mode):** Height `44px`, padding `8px 12px`.
- **Item Thumbnail Image:** `36px × 36px`, `rounded-lg`, object-cover.
- **Status Badge Pill:** Height `24px`, padding `0 10px`, font-size `11px`, font-weight `600`, uppercase, `rounded-full`.

---

### 5. Z-Index Layering Scale

```
Z-INDEX LEVEL     APPLICATION
z-0               Base canvas layer (#090A0F) & atmospheric radial backlights
z-10              Bento grid cards, data tables, chart containers
z-20              Contextual Detail Drawer (Sticky desktop mode)
z-30              Master Header Bar (Sticky top)
z-40              Sidebar Navigation (Desktop fixed) & Drawer slide-over backdrop
z-50              Modal dialog overlays, Toast notifications, Command palette (⌘K)
z-60              Tooltip overlays & contextual popovers
```

---

### 6. Animation, Easing & Transition Timing

- **Micro-Interactions (Hover, Button Press, Icon Shift):** `150ms ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Drawer Slide-Over & Toast Notification:** `250ms cubic-bezier(0.16, 1, 0.3, 1)` (spring-damped slide on X-axis).
- **Theme Inversion Transition:** `200ms ease-in-out` on `color`, `background-color`, `border-color`.
- **Modal Backdrop Fade:** `200ms ease-out` on `opacity`.
- **Calendar Drag Drop Reorder:** `200ms spring(damping: 25, stiffness: 300)` via Framer Motion.
