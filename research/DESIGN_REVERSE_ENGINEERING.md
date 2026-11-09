# REXORA — DESIGN REVERSE ENGINEERING & COMPONENT EXTRACTION
## Mathematical Dimensional Analysis, Spacing Scales, and Component Geometry

**Generated:** 2026-11-09  
**Target Project:** Rexora-GroundUp  
**Analyzed References:** 
- Primary: User Dark Dashboard (`01-primary-dark-dashboard.png` / `assets/branding/dark-dashboard-reference.png`)
- Secondary: Aniq-UI Next.js E-Commerce Dashboard (`02-aniq-dashboard.png` & Live Demo)
**Governing Prompt:** Ground State Prompt 02  

---

### 1. Executive Summary & Reverse Engineering Methodology

To prevent generic, uninspired UI implementation, this study reverse-engineers the exact dimensional spacing, typography scale, border contrast, elevation surfaces, and interactive component anatomy from the primary dark dashboard reference and the Aniq-UI Bento framework.

Every metric in this document is derived from direct visual pixel deconstruction of high-resolution reference assets and DOM inspections of Aniq-UI templates.

---

### 2. Primary Dark Dashboard Deconstruction (`01-primary-dark-dashboard.png`)

```
+---------------------------------------------------------------------------------------------------------+
| [Avatar 36px] Saboor (Admin Store)  | Breadcrumbs: Dashboard > Order Product | [EN v] [⛶] [💡] [🔔 16] [User] |
+-------------------------------------+----------------------------------------+--------------------------+
|  [🔍 Search...                  ⌘F] | [All] [Active] [Draft] [Completed] ... | ORD-AA908233             |
|                                     | [🔍] [Filter] [⠇]      [Export] [+New] | Payment:    [Completed]  |
|  [▦ Dashboard] (Active Indicator)   +----------------------------------------+ Status:     [Completed]  |
|  [📦 Products                    ▾] | [ ] Cargo ID  Item  Category  Payment  | Customer: Fadjrul Falakh |
|  [🧾 Invoice                   (16)]| [ ] ORD-AA... Jeans Wearable  [Comp]   | Recipient:Fadjrul Falakh |
|  [✉ Messages                   (16)]| [ ] ORD-AA... Jeans Wearable  [Comp]   | Ship date: 2025-02-14    |
|  [📊 Analytics                   +] | [ ] ORD-AA... Jeans Wearable  [Comp]   | Pickup:    2025-10-17    |
|  [⚙ Settings]                       | [ ] ORD-AA... Jeans Wearable  [Comp]   |                          |
|                                     |                                        | +----------------------+ |
|  +-------------------------------+  |                                        | | Black Jacket $890,20 | |
|  | Discover New Features!        |  |                                        | | Subtotal:    $890,20 | |
|  | [Upgrade Now              ->] |  | 1-14 of 300, PerPage [10 v] < 1 2 .. > | | Discount:        10% | |
|  +-------------------------------+  +----------------------------------------+ | Total:       $720.20 | |
|                                                                              | +----------------------+ |
|                                                                              | [See Details]            |
+---------------------------------------------------------------------------------------------------------+
```

#### 2.1 Surface Luminescence & Atmospheric Lighting
- **Canvas Base Background:** `#090A0F` (True OLED Obsidian).
- **Elevation Layer 1 (Card & Shell Panels):** `#0D0F17` (Deep Obsidian Charcoal).
- **Elevation Layer 2 (Search Wells, Input Fields, Active Navigation Tiles):** `#161926`.
- **Elevation Layer 3 (Inner Cards, Badges, Hover Overlays):** `#1F2438`.
- **Atmospheric Lighting Glow:** 
  - Radial gradient emanating from top-center background:
    `radial-gradient(ellipse 80% 50% at 50% -20%, rgba(20, 184, 166, 0.15), rgba(9, 10, 15, 0) 75%)`.
  - Secondary subtle emerald rim glow behind active cards: `rgba(16, 185, 129, 0.08)`.
- **Specularity & Borders:**
  - Standard container border: `1px solid rgba(255, 255, 255, 0.07)`.
  - Active/Focused container border: `1px solid rgba(20, 184, 166, 0.40)` with `box-shadow: 0 0 16px -2px rgba(20, 184, 166, 0.20)`.

#### 2.2 Navigation Sidebar Anatomy
- **Width Dimensions:**
  - Expanded: `240px` (standard width across desktop viewports ≥ 1280px).
  - Collapsed Icon Rail: `68px` (compact mode on viewports 1024px–1279px).
- **Header Profile Card:**
  - Height: `60px`.
  - Avatar: `36px` circle with subtle 1px border (`#1F2438`).
  - Typography: User name `Saboor` (14px font-semibold `#F8FAFC`), role `Admin Store` (12px font-normal `#64748B`).
  - Collapse toggle: `24px` circular button with chevron.
- **Search Input:**
  - Height: `40px`.
  - Padding: `0 12px`.
  - Background: `#161926`.
  - Border radius: `12px` (`rounded-xl`).
  - Shortcut badge: `⌘F` in `20px` pill (`#0D0F17`, 11px font-mono text `#94A3B8`).
- **Navigation Item Tiles:**
  - Item height: `44px`.
  - Padding: `10px 14px`.
  - Border radius: `10px` (`rounded-lg`).
  - Icon size: `20px × 20px`.
  - Active state: Background `#161926`, text `#F8FAFC`, with a `3px × 24px` vertical indicator bar pinned to the outer left margin in pure white (`#FFFFFF`) or accent teal (`#14B8A6`).
  - Inactive state: Text `#94A3B8`, hover background `rgba(255, 255, 255, 0.04)`.
  - Notification pill badge: Height `20px`, min-width `20px`, padding `0 6px`, background vibrant orange-red (`#EA580C` / `#EF4444`), text pure white 11px font-bold, `rounded-full`.
- **Bottom Callout Card:**
  - Dimensions: `width: 216px`, `height: ~140px`, pinned `16px` above bottom viewport.
  - Border: `1px solid rgba(20, 184, 166, 0.20)`.
  - Inner CTA: Height `36px`, pill button (`rounded-full`), background `rgba(255, 255, 255, 0.08)`, hover `rgba(20, 184, 166, 0.25)`.

#### 2.3 Master Content Area & Data Table Geometry
- **Layout Split:**
  - Data Table Area: Occupies `~68%` of content width.
  - Contextual Detail Drawer: Occupies `~32%` (approx `340px–360px`).
- **Page Header Bar:**
  - Height: `64px`.
  - Breadcrumbs: `12px` font-normal `#64748B`, separator `/` or `>`.
  - Title: `20px` font-bold `#F8FAFC`.
  - Top Action Bar: Language selector (`EN v`), Fullscreen toggle (`⛶`), Theme toggle (`💡`), Notification bell with dot badge, User avatar.
- **Filter Bar:**
  - Height: `44px`.
  - Filter Tabs: Capsule segmented pills (`All`, `Active`, `Draft`, `In transit`, `Completed`, `Canceled`).
  - Active tab: Background `#161926`, text `#F8FAFC`, `rounded-full`.
  - Secondary action buttons: `[Export Report]` (secondary outline), `[+ New Order]` (primary filled pill).
- **Data Table Metrics:**
  - Row Height: `52px` (dense, comfortable reading rhythm).
  - Header Row Height: `40px`, uppercase `11px` tracking-wider `#64748B`.
  - Checkbox: `18px × 18px`, `rounded-md`, border `#1F2438`, checked fill `#14B8A6`.
  - Thumbnail preview: `36px × 36px`, `rounded-full` or `rounded-lg`.
  - Status Badges: Height `24px`, padding `0 10px`, `rounded-full`:
    - `Completed`: Background `rgba(16, 185, 129, 0.12)`, text `#10B981` (12px font-medium).
    - `Pending`: Background `rgba(239, 68, 68, 0.12)`, text `#EF4444` (12px font-medium).
- **Pagination Footer:**
  - Height: `56px`.
  - Range label: `12px` font-normal `#64748B` ("1 - 14 of 300").
  - Page buttons: `32px × 32px`, `rounded-lg`, active background `#161926` with pure white text.

#### 2.4 Contextual Inspection Drawer (Right 32% Panel)
- **Container Dimensions:** Fixed width `340px`, sticky top `16px`, height `calc(100vh - 96px)`.
- **Panel Header:**
  - Close button `✕`: `28px × 28px` circular hover well.
  - Dropdown `Mark as ▾`: `32px` height pill button.
  - Action icons: Print, More options `...`.
- **Order Heading:** Display font `18px` font-bold tracking-tight `#F8FAFC` (`ORD-AA908233`).
- **Metadata Key-Value Pairs:**
  - Row height: `28px`.
  - Label: Left-aligned, `12px` font-normal `#64748B`.
  - Value: Right-aligned, `13px` font-medium `#F8FAFC` (or status pill badge).
- **Embedded Item Card:**
  - Background: `#161926`.
  - Border radius: `12px` (`rounded-xl`).
  - Padding: `12px`.
  - Financial Summary: Subtotal, Discount (`10%` in crimson `#EF4444`), Total in bold emerald `#10B981` (`$720.20`).
- **Footer CTA:** Full-width pill button `[See Details]`, height `42px`, `rounded-full`, background `rgba(255, 255, 255, 0.08)`, hover `rgba(255, 255, 255, 0.14)`.

---

### 3. Aniq-UI System Deconstruction (`02-aniq-dashboard.png` & Live Demo)

#### 3.1 12-Column Responsive Bento Grid Architecture
```
Desktop (≥ 1280px): 12-Column Grid | Gutter: 20px | Margin: 24px
+---------------------------------------------------------------------------------------------------+
| Col 1-4: KPI Card 1       | Col 5-8: KPI Card 2         | Col 9-12: KPI Card 3                    |
| Revenue $84.3K (Sparkline)| Customers 12.8K (Sparkline) | Velocity 48.2K (Mini Bars)              |
+---------------------------------------------------------------------------------------------------+
| Col 1-4: Target Progress  | Col 5-8: Donut Gauge        | Col 9-12: Conversion Gauge              |
| Target $23.0K (Slider)    | Goal 72% ($36K)             | Rate 4.9% (Circle Ring)                 |
+---------------------------------------------------------+-----------------------------------------+
| Col 1-8: Primary Analytics Chart Area (Bar / Area)      | Col 9-12: Recent Activity / Live Stream |
+---------------------------------------------------------+-----------------------------------------+
| Col 1-12: Comprehensive Tabular Event Queue                                                       |
+---------------------------------------------------------------------------------------------------+
```

#### 3.2 Dual-Theme Semantic Inversion
- In the Aniq-UI template, dark mode and light mode share identical structural padding and component geometries, altering only the surface tokens:
  - Dark Surface 1 (`#0D0F17`) ↔ Light Surface 1 (`#FFFFFF`).
  - Dark Surface 2 (`#161926`) ↔ Light Surface 2 (`#F8FAFC`).
  - Dark Border (`rgba(255, 255, 255, 0.07)`) ↔ Light Border (`#E2E8F0`).
  - Dark Text (`#F8FAFC`) ↔ Light Text (`#0F172A`).
  - Accent Teal (`#14B8A6`) remains consistent across both themes with adjusted lightness contrast.

---

### 4. Mathematical Spacing & Dimensional Tokens

| Token Name | Pixel Value | REM Value | Primary Application |
| :--- | :--- | :--- | :--- |
| `spacing-0.5` | `2px` | `0.125rem` | Badge padding, indicator offsets |
| `spacing-1` | `4px` | `0.25rem` | Icon gaps, micro chip margins |
| `spacing-1.5` | `6px` | `0.375rem` | Badge internal horizontal padding |
| `spacing-2` | `8px` | `0.5rem` | Card internal element separation |
| `spacing-3` | `12px` | `0.75rem` | Input field vertical padding, small card gap |
| `spacing-4` | `16px` | `1.0rem` | Standard table cell padding, card inner margins |
| `spacing-5` | `20px` | `1.25rem` | Bento grid gutter width |
| `spacing-6` | `24px` | `1.5rem` | Outer page container padding |
| `spacing-8` | `32px` | `2.0rem` | Section breaks, hero header margins |
| `spacing-12` | `48px` | `3.0rem` | Empty state vertical wells |

---

### 5. Component Border Radii Scale

| Token Name | Radius Value | Component Type |
| :--- | :--- | :--- |
| `radius-sm` | `4px` | Small tags, micro badges, tooltips |
| `radius-md` | `8px` | Checkboxes, table thumbnail images, dropdown items |
| `radius-lg` | `10px` | Navigation menu item tiles, pagination buttons |
| `radius-xl` | `12px` | Input fields, search bars, nested callout cards |
| `radius-2xl` | `16px` | Outer Bento cards, Contextual Detail Drawer, modal dialogs |
| `radius-full` | `9999px` | Avatars, status pill badges, primary action buttons, filter tabs |

---

### 6. Anti-Pattern Guard (Defensive Design Rules)

1. **NO Pure Pitch White `#FFFFFF` for Large Dark-Mode Surfaces:** All text on dark surfaces uses `#F8FAFC` (98% lightness) or `#E2E8F0` to prevent visual halation and eye fatigue.
2. **NO Hard 100% Black `#000000` Card Surfaces:** Card containers must sit on elevated obsidian charcoal (`#0D0F17`, `#161926`) so that subtle 1px specular borders remain distinct against the canvas.
3. **NO Modal Traps for Record Inspection:** Any inspection of post details, analytics, or approvals must utilize the slide-over 32% Contextual Detail Drawer. Full-screen blocking modals are strictly restricted to destructive confirmation alerts (e.g. "Delete Workspace").
4. **NO Jarring 0ms Transitions:** Interactive elements must implement `transition: all 150ms cubic-bezier(0.16, 1, 0.3, 1)` for smooth hover and focus responses.
5. **NO Horizontal Table Overflow on Mobile:** Tables on viewports `< 768px` must gracefully adapt into vertical stacked cards or horizontally swipeable carousels.
