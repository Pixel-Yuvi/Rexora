# REXORA — RESPONSIVE UX ARCHITECTURE
## Multi-Device Viewport Breakpoints, Adaptive Layout Blueprints, and Mobile Interaction Alternatives

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 04  

---

## 1. Viewport Breakpoints & Responsive Strategy

Rexora rejects superficial desktop shrinking. Complex social media operations demand distinct interaction paradigms across varying form factors.

```
+----------------------------------------------------------------------------------------------------+
| BREAKPOINT TIERS                                                                                   |
|                                                                                                    |
| 1. Ultrawide / Desktop Large [ ≥ 1440px ]: Maximum information density, persistent 32% drawer     |
| 2. Standard Desktop          [ 1280px - 1439px ]: Full sidebar, 12-col Bento, slide-over drawer   |
| 3. Tablet Landscape          [ 1024px - 1279px ]: Collapsed 68px icon rail, 8-col Bento, drawer    |
| 4. Tablet Portrait           [ 768px - 1023px ]: Hidden sidebar (hamburger), 6-col Bento, modal   |
| 5. Mobile Handheld           [ < 768px ]: Bottom nav bar, 1-col stacked cards, agenda calendar    |
+----------------------------------------------------------------------------------------------------+
```

---

## 2. Desktop Experience (≥ 1280px)

### 2.1 Spatial Anatomy
- **Navigation:** Persistent left sidebar (240px expanded by default, user-collapsible to 68px).
- **Header:** Sticky 64px header with full breadcrumb tree, tenant switcher, global search bar, theme toggle, notifications bell, and profile avatar.
- **Canvas:** 12-column responsive Bento grid with 24px gap tokens.
- **Contextual Inspection Drawer:** Persistent 32% width (`min-width: 440px`, `max-width: 580px`) fixed on the right edge. Allows non-blocking parallel browsing of tables and calendars.
- **Data Grids:** High-density tables displaying 8+ columns (Thumbnail, Post Caption, Target Accounts, Scheduled Time, Status Badge, Engagement, Author, Actions Menu) with sticky headers.

---

## 3. Tablet Experience (768px to 1279px)

### 3.1 Tablet Landscape (1024px – 1279px)
- **Navigation:** Automatically collapses into the 68px icon rail to maximize horizontal canvas width. Tooltips appear on icon hover.
- **Bento Grid:** Reflows from 12 columns to 8 columns. Metric cards span 4 columns (2 cards per row); primary charts span full 8 columns.
- **Contextual Drawer:** Drawer width adjusts to 45% of screen width; renders with a subtle dismissible backdrop to avoid excessive horizontal compression of the main canvas.
- **Data Tables:** Displays 5 core columns (Thumbnail, Caption, Platform Icons, Status, Actions); non-critical columns (Author, Engagement Delta) collapse into expandable row details.

### 3.2 Tablet Portrait (768px – 1023px)
- **Navigation:** Sidebar completely conceals off-canvas; accessible via top-left hamburger menu button in the sticky 56px header.
- **Bento Grid:** Reflows to 6 columns. Metric cards span 3 columns (2 per row); charts stack vertically.
- **Contextual Drawer:** Drawer expands to 65% width with full dimming backdrop (`rgba(5, 9, 11, 0.7)`).
- **Calendar:** Month grid remains accessible with abbreviated single-letter day headers (`M T W T F S S`), but calendar cells render compact status dots rather than full text pills. Tapping a date opens a day-schedule popover.

---

## 4. Mobile Handheld Experience (< 768px)

### 4.1 Mobile Ergonomics & Alternative Interaction Models
Rexora implements dedicated mobile interaction models engineered for thumb ergonomics:

```
+---------------------------------------------------------------------------------+
| MOBILE APPLICATION SHELL (< 768px)                                             |
|                                                                                 |
| [Header 52px] [Logo Mark] [Workspace Switcher ▾]      [Search 🔍] [Avatar]      |
|---------------------------------------------------------------------------------|
| [Viewport Canvas - Vertically Scrollable]                                       |
|                                                                                 |
|  +---------------------------------------------------------------------------+  |
|  | Bento Metric Card (Full-Width Swipeable Carousel)                         |  |
|  +---------------------------------------------------------------------------+  |
|                                                                                 |
|  +---------------------------------------------------------------------------+  |
|  | Card-Based Post Feed (Alternative to Desktop Tabular Grid)                 |  |
|  | [Thumb]  Reel: "Winter drop announcement..."                               |  |
|  |          Scheduled: Nov 14, 18:00 • [IG] [YT] • [Scheduled Badge]         |  |
|  +---------------------------------------------------------------------------+  |
|                                                                                 |
|---------------------------------------------------------------------------------|
| [Sticky Bottom Navigation Bar - Height: 60px]                                  |
| [ ▣ Overview ]   [ ▦ Calendar ]   [ ⊕ Create ]   [ 💬 Chat ]   [ ☰ More ]       |
+---------------------------------------------------------------------------------+
```

### 4.2 Dedicated Mobile Interaction Patterns

#### 1. Bottom Navigation Bar (`BottomNav`)
- Fixed sticky at `bottom: 0`, height 60px with safe-area-inset padding for iOS Home Indicator.
- 5 primary touch destinations:
  1. `Overview` (Cockpit telemetry)
  2. `Calendar` (Chronological Agenda feed)
  3. `Create (+)` (Floating elevated emerald action button in center)
  4. `Chat` (Real-time team messaging)
  5. `More` (Opens slide-up navigation sheet for Media, Accounts, Settings)

#### 2. Tabular Data Reflow: Mobile Post Cards
Desktop tables do not scroll horizontally on mobile. Instead, tables reflow into a clean vertical list of **Swipeable Post Cards**:
- Top Row: Target social platform icons + Status Badge (`Scheduled`, `Draft`, `Pending`).
- Middle Row: Media thumbnail (56x56px rounded) + 2-line caption preview.
- Bottom Row: Scheduled timestamp + Author avatar + 3-dots action trigger.
- Swipe Gestures: Swiping a card left reveals quick-actions: **[Approve]** (green) or **[Delete]** (red).

#### 3. Responsive Calendar: The Chronological Agenda View
A 7-column month grid is unusable on a 390px smartphone screen. On mobile, the Content Calendar automatically transforms into an **Agenda List**:
- Horizontal date scrubber bar at the top (scrollable 7-day pill strip).
- Chronological timeline feed below, grouped by time blocks (*Morning 09:00*, *Afternoon 14:00*, *Evening 18:00*).
- Clear visual gap indicators highlighting days with zero scheduled posts.

#### 4. Mobile Content Studio: Tabbed Screen Model
Desktop Content Studio renders side-by-side authoring and previewing. On mobile, this transforms into a 2-segment segmented control at the top:
- **Tab 1: Compose:** Caption textarea, platform selector pills, media upload button, character counter, AI hook generator.
- **Tab 2: Preview:** Full-screen native smartphone simulator allowing creators to verify how their Reel, Short, or Post will look in the native social feed.

#### 5. Contextual Drawer Transformation: Mobile Bottom Sheet
The desktop 32% slide-over drawer transforms into a draggable **Mobile Bottom Sheet**:
- Slides up from bottom to occupy 90% of viewport height (`height: 90vh`).
- Top pill handle allows dragging down to dismiss.
- Backdrop is darkened (`#05090B/80`), preventing background interactions until dismissed.

#### 6. Touch Target Ergonomics
- All buttons, checkboxes, dropdown triggers, and navigation links have a minimum interactive tap target of **44 × 44 pixels** in accordance with WCAG 2.2 AA (Criterion 2.5.8).
- Critical destructive triggers (e.g. "Delete Post") are positioned with generous 16px margins to prevent accidental fat-finger activation.
