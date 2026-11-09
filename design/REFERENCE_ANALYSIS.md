# REXORA — DESIGN REFERENCE ANALYSIS
## Reverse Engineering Visual Languages, Atmospheric Lighting & Component Geometry

**Generated:** 2026-11-09  
**Target Project:** Rexora-GroundUp  
**Analyzed Assets:** `01-primary-dark-dashboard.png` (Primary) & `02-aniq-dashboard.png` (Secondary)

---

### 1. Executive Synthesis

Rexora's design system represents a disciplined fusion of two proven visual paradigms:
1. **The Primary Dark Dashboard (`01-primary-dark-dashboard.png`):** Provides the *Atmospheric Core* — deep obsidian surfaces (`#090A0F`), subtle emerald/teal radial backlights (`#042F2E`), ultra-clean 1px structural borders (`rgba(255, 255, 255, 0.08)`), high-contrast tabular data presentation, and a persistent right-hand contextual inspection drawer.
2. **The Aniq-UI Dashboard System (`02-aniq-dashboard.png`):** Provides the *Structural Architecture* — 12-column bento grids, KPI metric cards with micro-sparklines, circular progress donuts, balanced white space, and an enterprise dual-theme foundation (dark primary operations shell with seamless light theme adaptability).

---

### 2. Deep Deconstruction: Primary Reference (`01-primary-dark-dashboard.png`)

```
+----------------------------------------------------------------------------------------------------+
|  [Admin Store: Saboor]    |  Order Product  Dashboard > Order Product   | [EN v] [⛶] [💡] [🔔] [Profile] |
+---------------------------+---------------------------------------------+--------------------------+
|  [🔍 Search...        ⌘F]  |  [All] [Active] [Draft] [In transit] ...    |  ORD-AA908233            |
|                           |  [🔍] [⚙] [⠇]              [Export] [+New] |  Payment: [Completed]    |
|  [▦ Dashboard] (Active)   +---------------------------------------------+  Status:  [Completed]    |
|  [📦 Products       ▾]   | [ ] Cargo ID  Item Name  Category  Payment  |  Customer: Fadjrul Falakh|
|  [🧾 Invoice       (16)]  | [ ] ORD-AA... Levis 502  Wearable  [Comp]   |  Ship Date: 2025-02-14   |
|  [✉ Messages       (16)]  | [ ] ORD-AA... Levis 502  Wearable  [Comp]   |  Pickup: 2025-10-17      |
|  [📊 Analytics        +]  | [ ] ORD-AA... Levis 502  Wearable  [Pend]   +--------------------------+
|  [⚙ Settings]             | [ ] ORD-AA... Levis 502  Wearable  [Comp]   |  New (1)                 |
|                           |                                             |  Black Jacket    $890,20 |
|  +---------------------+  |                                             |  Subtotal:       $890,20 |
|  | Discover Features!  |  |                                             |  Discount:           10% |
|  | [Upgrade Now    ->] |  | 1 - 14 of 300  PerPage:[10 v]  < 1 2 3 .. > |  Total:          $720.20 |
|  +---------------------+  +---------------------------------------------+  [See Details]           |
+----------------------------------------------------------------------------------------------------+
```

#### 2.1 Color Palette & Atmospheric Lighting
- **Canvas Base Background:** `#090A0F` (True Obsidian Black).
- **Surface Elevation 1 (Cards, Tables, Panels):** `#0D0F17` (Deep Dark Navy/Charcoal).
- **Surface Elevation 2 (Inputs, Hover states, Inner Wells):** `#161926` with subtle specular borders.
- **Ambient Lighting Glow:** Radial gradient originating behind the main content area: `radial-gradient(ellipse at 50% -20%, rgba(20, 184, 166, 0.15), rgba(9, 10, 15, 0) 70%)`.
- **Card Edge Highlighting:** `1px solid rgba(255, 255, 255, 0.07)` giving crisp container definitions without harsh lines.
- **Status Accent Colors:**
  - Emerald Success: `#10B981` (Completed badge pill text with `rgba(16, 185, 129, 0.12)` fill).
  - Amber/Crimson Warning/Pending: `#EF4444` / `#F59E0B` (Pending status badge).
  - Vibrant Notification Badges: Pill badges `#EA580C` / `#EF4444` with high-contrast white text (`16`).

#### 2.2 Navigation & Sidebar Architecture
- **Sidebar Width:** Fixed 240px expanded (collapsible to 68px icon-only).
- **User Header Block:** Avatar with status dot, User Name (`Saboor`), Role subtitle (`Admin Store`), and subtle collapse caret `<`.
- **Global Search:** Height 40px, rounded-xl, background `#161926`, placeholder text muted `#64748B`, right-aligned keyboard shortcut pill `⌘F`.
- **Active Navigation Indicator:** Vertical pill accent on the left margin (`border-left: 3px solid #FFFFFF` or `#14B8A6`), accompanied by elevated background tile `#161926`.
- **Promo Card Callout:** Pinned at sidebar bottom, rounded-2xl, distinct gradient border, encouraging workspace upgrade with an action arrow.

#### 2.3 Master Content Area & Data Table Density
- **Header Bar:** Breadcrumb trail (`Dashboard > Order Product`) in muted text (`#64748B`), bold page title (`Order Product`), action group with primary pill button `[+ New Order]` and secondary `[Export Report]`.
- **Filter Bar:** Segmented pill controls for status filtering (`All`, `Active`, `Draft`, `In transit`, `Completed`, `Canceled`), active tab marked by elevated dark surface and sharp contrast.
- **Table Density & Row Rhythm:**
  - Row height: 52px.
  - Alternating subtle hover state (`#161926`).
  - Checkbox selection column with rounded square checkboxes.
  - Item column: 36px circular thumbnail image + Primary title + Muted category subtitle.
  - Status column: Rounded capsule pill badges with uppercase tracking.
- **Pagination Control Bar:** Left-aligned item range ("1 - 14 of 300, Result per page [10 v]"), right-aligned numeric pagination buttons (`< 1 2 3 .. 30 >`).

#### 2.4 Contextual Inspection Drawer (The 32% Panel)
- **Geometry:** Sticky right-hand container occupying ~320px–360px width.
- **Header:** Close button `✕`, Quick action dropdown (`Mark as ▾`), Print icon, Overflow menu `...`.
- **Identifier:** Monospace / High-visibility identifier heading (`ORD-AA908233`).
- **Data Definition Grid:** Two-column key-value layout (Payment, Status, Customer, Recipient, Ship date, Pickup time) with crisp right-aligned values and left-aligned muted labels.
- **Rich Callout Block:** Quote/memo box with rounded borders for order notes ("hopefully safe to the destination").
- **Financial / Breakdown Card:** Embedded sub-card showing selected line items with thumbnail, item title, unit pricing, subtotal, discount calculation (`10%`), and vibrant total in accent emerald (`$720.20`).
- **Primary CTA:** Full-width pill action button `[See Details]`.

---

### 3. Deconstruction: Aniq-UI System (`02-aniq-dashboard.png`)

#### 3.1 Bento Grid Principles
- **Grid Configuration:** 12-column responsive layout with standardized gutters (`16px` mobile, `24px` desktop).
- **Card Hierarchy:**
  - **Tier 1 (Key Performance Indicators):** 3-column split (span-4 each) for top-line metrics:
    - Main figure: Display font, 28px–32px, high legibility.
    - Context label: Small, uppercase or muted sentence case.
    - Inline micro-sparkline or mini bar chart displaying 14-day trajectory.
  - **Tier 2 (Distribution & Retention):** Circular donut chart (`72%` target completion) with breakdown legend.
  - **Tier 3 (Granular Tables & Lists):** Full-width or 8-column span for tabular event queues.

#### 3.2 Dual-Theme Consistency
- Aniq demonstrates seamless adaptability between Dark Obsidian and Warm Studio Light:
  - In dark mode: High contrast borders (`rgba(255, 255, 255, 0.08)`), dark card surfaces (`#0D0F17`).
  - In light mode: Crisp white cards (`#FFFFFF`) with ultra-soft elevation drops (`rgba(0, 0, 0, 0.04)`), muted borders (`#E2E8F0`), and warm tinted backgrounds (`#F8FAFC`).
- Rexora will implement this exact semantic token system to ensure 100% theme fidelity across both modes.

---

### 4. Adaptation to Rexora's Social Operations Domain

| Reference Element (`01-primary` & `02-aniq`) | Rexora Adaptation |
| :--- | :--- |
| **"Cargo ID / Order ID" (`ORD-AA908233`)** | **Post ID / Broadcast ID (`POST-X908233`)** |
| **"Item Name / Wearables"** | **Post Content Snippet + Channel Badges (YouTube, Instagram, Facebook)** |
| **"Route / Jakarta"** | **Target Accounts / Audience Segments** |
| **"Payment: Completed / Pending"** | **Publishing Status: `Published` (Emerald), `Scheduled` (Teal), `Draft` (Slate), `Failed` (Crimson)** |
| **"Right Detail Drawer"** | **Post Inspector Drawer:** Live post preview, approval status, platform character count, media attachments, real-time engagement telemetry (views, likes, shares). |
| **"Admin Store Saboor" Profile** | **Workspace Switcher:** Agency client selector (e.g. "Acme Media Group") with user role badge (`Growth Director`). |
| **"Top Bento Metrics"** | **Aggregated Reach, Total Engagements, Scheduled Queue Count, Channel Health Scores.** |
