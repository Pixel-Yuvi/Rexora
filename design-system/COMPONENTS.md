# REXORA — COMPLETE COMPONENT DESIGN SPECIFICATIONS
## Comprehensive Anatomies, Variants, Interaction States, and Accessibility Standards for All UI Elements

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 03  
**Skills Reference:** `ui-ux-pro-max`, `web-design-guidelines`, `accessibility`  

---

## 1. Navigation Components

### 1.1 Sidebar Navigation (`NAV-Sidebar`)
- **Purpose:** Primary vertical routing rail organizing top-level app views, workspace switching, and user settings.
- **Appearance:** Ultra-deep surface `#030809` on dark / `#EDF4F2` on light. Fixed `100vh` left rail with a subtle 1px border `#1B3231`.
- **Dimensions:** Expanded width `240px` / Collapsed icon rail `68px`.
- **States:**
  - *Active Item:* Background `#101E1F`, text `#F5FAF9`, with a `3px × 24px` vertical indicator bar pinned to the outer left margin in radiant teal `#23C7AD`.
  - *Inactive Item:* Text `#92A8A4`, hover background `rgba(35, 199, 173, 0.08)`, active text `#F5FAF9`.
  - *Notification Pill Badge:* Height `20px`, min-width `20px`, padding `0 6px`, background `#E65C69`, text white 11px font-bold, `rounded-full`.
- **Accessibility:** Semantic `<nav aria-label="Main Navigation">`, `aria-current="page"` on the active link. Full keyboard navigation via `Tab` and `Arrow` keys.

### 1.2 Top Header Bar (`NAV-Header`)
- **Purpose:** Contextual operational header displaying breadcrumbs, quick CTAs, command search, theme toggle, and notification bell.
- **Appearance:** Height `64px`, sticky top `0`, background `#05090B/80` with `backdrop-blur-md`, border-bottom `1px solid #1B3231`.
- **Components:**
  - Breadcrumbs: Home icon + hierarchy path (`Dashboard > Content Studio > Edit`).
  - Search Bar: Height `40px`, background `#101E1F`, keyboard shortcut pill `⌘K`.
  - Action Pills: Secondary `[Export Report]`, Primary `[+ New Post]`.
  - Telemetry Pill: All systems operational green pulse dot.
  - Controls: Language dropdown, Theme toggle, Notification bell with unread badge, User profile avatar.

---

## 2. Surfaces & Containers

### 2.1 Standard Bento Card (`SURF-BentoCard`)
- **Purpose:** Foundational content container for dashboard widgets, statistics, and tables.
- **Appearance:** Dark charcoal-teal surface `#0A1415`, 1px perimeter border `#1B3231`, `rounded-2xl` (16px) corner radius.
- **Variants:**
  - *Standard:* Clean flat surface with subtle specular border.
  - *Interactive / Clickable:* Hover elevates `translateY(-2px)`, shadow increases, border illuminates to `rgba(35, 199, 173, 0.35)`.
  - *Accented / Callout:* Perimeter incorporates a gradient border (`rgba(35, 199, 173, 0.4)` to `rgba(5, 9, 11, 0)`).

### 2.2 Contextual Inspection Drawer (`SURF-DetailDrawer`)
- **Purpose:** Persistent 32% slide-over panel displaying comprehensive post telemetry, live mobile simulators, and audit logs without unmounting underlying tables.
- **Appearance:** Width `340px` (desktop), height `calc(100vh - 80px)`, sticky top `80px`, background `#0A1415`, border-left `1px solid #1B3231`, `rounded-2xl` (16px) margins.
- **Controls:** Header title (`POST-84920`), close button `✕`, action dropdown `Mark as ▾`, metadata key-value grid, and primary action footer.

---

## 3. Form Inputs & Controls

### 3.1 Text Input Field (`INPUT-TextField`)
- **Purpose:** Text entry for post titles, usernames, emails, and workspace names.
- **Dimensions:** Height `42px` (standard), padding `0 14px`, border-radius `12px` (`rounded-xl`).
- **Appearance:** Background `#101E1F`, border `1px solid #1B3231`, text `#F5FAF9`, placeholder `#4D6663`.
- **States:**
  - *Hover:* Border `#2D5250`.
  - *Focused:* Border `#23C7AD`, ring `0 0 0 3px rgba(35, 199, 173, 0.20)`.
  - *Error:* Border `#E65C69`, ring `0 0 0 3px rgba(230, 92, 105, 0.20)`, red error text below.
  - *Disabled:* Opacity `0.4`, cursor `not-allowed`.

### 3.2 Rich Composer Textarea (`INPUT-Textarea`)
- **Purpose:** Multi-channel post copy editor with character counters and hashtag autocompletion.
- **Dimensions:** Min-height `180px`, line-height `1.5`, padding `16px`, border-radius `16px` (`rounded-2xl`).
- **Features:** Platform-aware character countdown meter, hashtag chip suggestions, emoji picker popover.

### 3.3 File Upload Dropzone (`INPUT-Dropzone`)
- **Purpose:** Direct multipart file ingestion into Supabase Storage.
- **Appearance:** Dashed border `2px dashed #1B3231`, hover border `#23C7AD`, background `#0A1415/60`, height `160px`.
- **States:**
  - *Drag-Over:* Animated glowing dash stroke, background `rgba(35, 199, 173, 0.08)`.
  - *Uploading:* Displays file thumbnail, animated progress bar (0% to 100%), cancel upload trigger.

---

## 4. Buttons & Actions

| Button Component | Visual Styling | Hover State | Active / Pressed | Primary Application |
| :--- | :--- | :--- | :--- | :--- |
| **`BTN-Primary`** | Height 40px, background `#23C7AD`, text `#05090B` font-bold 14px, `rounded-xl` | Background `#14B88A`, specular glow `0 4px 16px rgba(35,199,173,0.3)` | `scale(0.98)` | Primary CTAs, "Publish Now", "Save Post" |
| **`BTN-Secondary`** | Height 40px, background `#101E1F`, border `1px solid #1B3231`, text `#F5FAF9` | Background `#172A2B`, border `#2D5250` | `scale(0.98)` | "Export Report", "Filter", "Cancel" |
| **`BTN-Destructive`**| Height 40px, background `rgba(230,92,105,0.12)`, border `1px solid #E65C69`, text `#E65C69` | Background `#E65C69`, text `#FFFFFF` | `scale(0.98)` | "Delete Post", "Revoke Token", "Freeze" |
| **`BTN-Icon`** | 36px $\times$ 36px or 40px $\times$ 40px, rounded-lg, hover background `rgba(255,255,255,0.08)` | Lift, color `#23C7AD` | `scale(0.95)` | Close `✕`, Print, More `...`, Theme toggle |

---

## 5. Data Display & Tables

### 5.1 Dense Data Table (`DATA-Table`)
- **Row Height:** `52px` standard row, `40px` uppercase header row.
- **Cell Padding:** `0 16px`.
- **Alternating Hover:** Background `#101E1F` with smooth `150ms` transition.
- **Components per Row:** Checkbox (18px), Media thumbnail (36px rounded-lg), Title snippet, Platform badges, Scheduled timestamp (Mono 12px), Status pill badge.

### 5.2 Status Pill Badges (`DATA-StatusBadge`)
- **Height:** `24px`, padding `0 10px`, `rounded-full`, uppercase tracking-wider 11px font-bold.
- **`Published`:** Text `#20C878`, background `rgba(32, 200, 120, 0.12)`.
- **`Scheduled`:** Text `#23C7AD`, background `rgba(35, 199, 173, 0.12)`.
- **`Pending Approval`:** Text `#EBAF54`, background `rgba(235, 175, 84, 0.12)`.
- **`Failed`:** Text `#E65C69`, background `rgba(230, 92, 105, 0.12)`.

---

## 6. Overlays & Collaboration

### 6.1 Modal Dialog (`OVERLAY-Modal`)
- **Backdrop:** Frosted blur overlay `rgba(5, 9, 11, 0.85)` with `backdrop-blur-md`.
- **Modal Container:** Centered card `#0A1415`, border `1px solid #1B3231`, shadow `0 24px 48px -12px rgba(0, 0, 0, 0.85)`.
- **Focus Trap:** Traps focus inside modal; `Escape` restores focus to triggering element.

### 6.2 Collaboration Comments & Presence (`COLLAB-Comment`)
- **Presence Dot:** 8px circular indicator with green pulse on active team avatars.
- **Internal Note Bubble:** Yellow-tinted well (`rgba(235, 175, 84, 0.08)`) with border `rgba(235, 175, 84, 0.25)` distinguishing private agency notes from public replies.
