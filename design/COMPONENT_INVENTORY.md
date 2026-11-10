# REXORA — MASTER COMPONENT INVENTORY CATALOG
## Authoritative UI Component Library, Anatomy, Variants, and Design System Contracts

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-09  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 02  

---

## 1. Executive Overview

This component inventory defines the atomic, molecular, and organism-level UI components required to build Rexora. Every component adheres to:
- **Obsidian Dark Surface Tokens:** Base canvas `#090A0F`, Card `#0D0F17`, Well `#161926`, Active `#1F2438`.
- **Specular Border Standards:** `1px solid rgba(255, 255, 255, 0.07)` default; `rgba(20, 184, 166, 0.45)` focused.
- **Brand Accents:** Teal `#14B8A6`, Emerald `#10B981`, Crimson `#DC2626` (from Universal Bull Logo horns).
- **Dual-Theme Parity:** Semantic CSS variable bindings enabling zero-flash inversion to Studio Light theme.

---

## 2. Component Taxonomy & Inventory

### 2.1 Shell & Navigation Organisms

| Component ID | Component Name | Props / Variants | Reference Archetype | Description |
| :--- | :--- | :--- | :--- | :--- |
| **`SHELL-01`** | `AppShell` | `sidebarCollapsed: boolean`, `drawerOpen: boolean` | `01-primary` & `02-aniq` | Top-level layout container organizing the fixed Sidebar, sticky Header, main scrollable Bento viewport, and slide-over Detail Drawer. |
| **`NAV-01`** | `Sidebar` | `collapsed: boolean`, `onToggle: () => void` | `01-primary` Sidebar | 240px expanded / 68px collapsed rail. Features top profile block, search well (`⌘F`), navigation item list with active left indicator, and bottom promo card. |
| **`NAV-02`** | `HeaderBar` | `breadcrumbs: Breadcrumb[]`, `workspace: Workspace` | `01-primary` Header | 64px sticky bar containing breadcrumb trail, quick action pills (`[+ New Post]`), global command bar (`⌘K`), language selector, theme toggle, and notification bell. |
| **`NAV-03`** | `NavItem` | `icon: LucideIcon`, `label: string`, `badge?: number`, `active: boolean` | `01-primary` Nav Item | 44px height tile. Active state features `#161926` background, bold white text, and a `3px × 24px` vertical indicator bar pinned to the left margin. |
| **`NAV-04`** | `WorkspaceSwitcher` | `workspaces: Workspace[]`, `active: Workspace` | Linear & Rexora Spec | Dropdown tile displaying workspace icon, client brand name, and fast tenant switching trigger (`⌘W`). |
| **`NAV-05`** | `TabGroup` | `tabs: Tab[]`, `activeTab: string`, `variant: 'capsule' \| 'line'` | `01-primary` Filter Tabs | Segmented capsule pill controls for status filtering (`All`, `Scheduled`, `In Review`, `Published`, `Failed`). |

---

### 2.2 Contextual Inspection Drawer (The 32% Panel)

| Component ID | Component Name | Props / Variants | Reference Archetype | Description |
| :--- | :--- | :--- | :--- | :--- |
| **`DRAWER-01`** | `ContextualDetailDrawer` | `isOpen: boolean`, `onClose: () => void`, `width?: number` | `01-primary` Right Drawer | Persistent 340px right panel (desktop sticky, mobile slide-over sheet). Features close `✕`, action dropdown `Mark as ▾`, and contextual inspector tabs. |
| **`DRAWER-02`** | `DrawerHeader` | `title: string`, `actions: ActionItem[]` | `01-primary` `ORD-AA908233` | Monospace/bold record title (`POST-84920`), status badge pill, and action icons (Print, More `...`). |
| **`DRAWER-03`** | `MetadataKeyValueGrid` | `items: { label: string, value: ReactNode }[]` | `01-primary` Order Spec | Two-column clean grid (left label `#64748B`, right value `#F8FAFC`) displaying author, date, target channels, and approval state. |
| **`DRAWER-04`** | `EmbeddedCreativeCard` | `post: Post`, `media: MediaAsset` | `01-primary` Black Jacket Card | Inner `#161926` well with media thumbnail, post snippet, and estimated reach / engagement score. |
| **`DRAWER-05`** | `AuditTrailTimeline` | `events: AuditEvent[]` | Linear / FinTech Spec | Vertical chronological stepper showing state transitions with user avatar, timestamp, and action description. |

---

### 2.3 Bento Grid & Analytics Molecules

| Component ID | Component Name | Props / Variants | Reference Archetype | Description |
| :--- | :--- | :--- | :--- | :--- |
| **`BENTO-01`** | `BentoGrid` | `columns: 12`, `gap: 20` | `02-aniq` 12-Col Bento | Responsive 12-column CSS Grid container enforcing standardized gutters and fluid responsive column wrapping. |
| **`BENTO-02`** | `BentoCard` | `colSpan: number`, `rowSpan?: number`, `specular?: boolean` | `02-aniq` Bento Tile | Elevated card surface `#0D0F17` with `1px solid rgba(255, 255, 255, 0.07)` border and rounded-2xl (16px) corners. |
| **`STAT-01`** | `StatCard` | `title: string`, `value: string`, `delta: number`, `sparkline: number[]` | `02-aniq` Revenue \$84.3K Card | Top-line KPI card displaying display metric figure (28px bold), trend percentage badge, and inline SVG sparkline curve. |
| **`STAT-02`** | `CircularDonutGauge` | `percentage: number`, `label: string`, `subtext: string` | `02-aniq` 72% Goal Card | High-contrast circular progress meter with glowing emerald/teal stroke indicating target completion or engagement rate. |
| **`STAT-03`** | `CadenceProgressBar` | `published: number`, `scheduled: number`, `goal: number` | `02-aniq` Target Sales Card | Dual-segment segmented progress bar comparing published content against scheduled queue slots. |

---

### 2.4 Data Tables & Status Display

| Component ID | Component Name | Props / Variants | Reference Archetype | Description |
| :--- | :--- | :--- | :--- | :--- |
| **`TABLE-01`** | `DataTable` | `columns: Column[]`, `data: any[]`, `selectable: boolean` | `01-primary` Master Table | Dense tabular data grid. 52px row height, hover highlight (`#161926`), selectable checkboxes, and responsive card fallback. |
| **`TABLE-02`** | `PostRow` | `post: Post`, `isSelected: boolean`, `onClick: () => void` | `01-primary` Table Row | Data row rendering checkbox, media thumbnail (36px), title snippet, platform badges, scheduled time, and status pill badge. |
| **`BADGE-01`** | `StatusPillBadge` | `status: PostStatus` (`'draft' \| 'scheduled' \| 'published' \| 'failed'`) | `01-primary` Status Pills | Rounded-full capsule badge: `Published` (Emerald text / 12% fill), `Scheduled` (Teal), `Pending` (Amber), `Failed` (Crimson). |
| **`BADGE-02`** | `PlatformBadge` | `platform: 'youtube' \| 'instagram' \| 'facebook'`, `size?: 'sm' \| 'md'` | Buffer / Sprout Spec | Rounded pill or icon chip with platform color (YouTube red, Instagram magenta, Facebook blue). |
| **`PAGIN-01`** | `PaginationBar` | `currentPage: number`, `totalPages: number`, `totalItems: number` | `01-primary` Table Footer | Left-aligned item range ("1 - 14 of 300"), center per-page dropdown `[10 v]`, right numeric page buttons `< 1 2 3 .. 30 >`. |

---

### 2.5 Form Controls & Inputs

| Component ID | Component Name | Props / Variants | Description |
| :--- | :--- | :--- | :--- |
| **`INPUT-01`** | `TextField` | `label: string`, `placeholder: string`, `error?: string` | Height 42px, background `#161926`, border `#282F48`, focus ring teal. |
| **`INPUT-02`** | `SearchInput` | `placeholder: string`, `shortcut?: string` (`⌘K` / `⌘F`) | Height 40px, rounded-xl, background `#161926`, right-aligned monospace keyboard shortcut pill. |
| **`INPUT-03`** | `ComposerTextarea` | `value: string`, `maxLength: number`, `autoExpand: boolean` | Auto-expanding rich textarea (`min-h-[180px]`) with inline character count and hashtag autocompletion. |
| **`INPUT-04`** | `SelectDropdown` | `options: Option[]`, `value: string`, `searchable: boolean` | Floating dropdown with search filter, checkmark indicator, and keyboard focus order. |
| **`INPUT-05`** | `MediaDropzone` | `accept: string[]`, `maxSize: number`, `onDrop: (files) => void` | Drag-and-drop file ingestion zone with animated border dashes, upload progress well, and file format validation. |

---

### 2.6 Buttons & Action Controls

| Component ID | Component Name | Visual Styling | Primary Use |
| :--- | :--- | :--- | :--- |
| **`BTN-01`** | `ButtonPrimary` | Height 40px, background `#14B8A6`, text `#090A0F` bold, hover `#10B981`, rounded-xl or rounded-full | Main page CTAs, "Publish Post", "Save Changes" |
| **`BTN-02`** | `ButtonSecondary` | Height 40px, background `#161926`, border `1px solid rgba(255,255,255,0.1)`, text `#F8FAFC`, hover `#1F2438` | "Export Report", "Filter", "Cancel" |
| **`BTN-03`** | `ButtonDestructive` | Height 40px, background `rgba(239, 68, 68, 0.15)`, border `1px solid #EF4444`, text `#EF4444`, hover `bg-red-500 text-white` | "Delete Post", "Revoke Token", "Emergency Freeze" |
| **`BTN-04`** | `IconButton` | Dimensions 36px $\times$ 36px or 40px $\times$ 40px, rounded-lg, hover background `rgba(255, 255, 255, 0.08)` | Close `✕`, Refresh, Print, More `...`, Theme toggle |

---

### 2.7 Live Platform Simulator Shells

| Component ID | Component Name | Description |
| :--- | :--- | :--- |
| **`SIM-01`** | `MobileDeviceShell` | High-fidelity smartphone chassis silhouette (iPhone 16 Pro styling) with dynamic island, volume buttons, and device bezel. |
| **`SIM-02`** | `YouTubeShortsSimulator` | Authentic YouTube Shorts player view: 9:16 vertical video background, right-side action buttons (Like, Dislike, Comment, Share), bottom author chip + sound ticker. |
| **`SIM-03`** | `InstagramReelsSimulator` | Authentic Instagram Reels frame: Header with camera icon, bottom author handle, caption with `...more` truncation, and audio attribution. |
| **`SIM-04`** | `FacebookFeedSimulator` | Authentic Facebook desktop/mobile feed card: Author avatar, timestamp, privacy globe icon, post body, and like/comment/share action bar. |

---

### 2.8 Interactive Domain Pages (Prompt 06 Implementations)

| Component ID | Component Name | Path | Description |
| :--- | :--- | :--- | :--- |
| **`PAGE-01`** | `OverviewPage` | `src/features/overview/OverviewPage.tsx` | Executive Bento Cockpit with 6 KPI stat cards, 90-day Recharts area gradient chart, platform donut chart, upcoming queue cards, channel telemetry, and audit feed. |
| **`PAGE-02`** | `AnalyticsPage` | `src/features/analytics/AnalyticsPage.tsx` | Granular multi-metric reach velocity, demographic breakdown, and platform comparison graphs. |
| **`PAGE-03`** | `ContentStudioPage` | `src/features/content/ContentStudioPage.tsx` | Multi-network post composer with character counters, hashtag chips, scheduler in `Asia/Kolkata`, and live phone simulator (`DevicePreviewSimulator.tsx`). |
| **`PAGE-04`** | `CalendarPage` | `src/features/calendar/CalendarPage.tsx` | 35-day interactive publishing calendar with Month/Week/Day toggles, network-coded pills, date-click modal, and drawer inspection. |
| **`PAGE-05`** | `PostsPage` | `src/features/content/PostsPage.tsx` | High-density post repository table with 6 status tabs, debounced search, network filter, column sorting, bulk checkbox selection, and batch actions. |
| **`PAGE-06`** | `MediaLibraryPage` | `src/features/media/MediaLibraryPage.tsx` | Media Vault asset gallery with aspect ratio badges, upload progress simulation, and asset inspection modal. |
| **`PAGE-07`** | `ApprovalsPage` | `src/features/approvals/ApprovalsPage.tsx` | Multi-tier approval gateway with Pending/Approved/Rejected queues, 1-click Approve & Schedule, and revision modal. |
| **`PAGE-08`** | `AccountsPage` | `src/features/accounts/AccountsPage.tsx` | Channel connection hub with `SIMULATION / DEMO` banner, token health, API scopes, and simulated OAuth consent modal. |
| **`PAGE-09`** | `TeamPage` | `src/features/team/TeamPage.tsx` | Team directory across 5 RBAC roles, 2FA badges, role switcher, and member invitation modal with copyable URL. |
| **`PAGE-10`** | `ChatPage` | `src/features/chat/ChatPage.tsx` | Internal team chat with channel switcher, emoji reactions, message composer, and automated bot responses. |
| **`PAGE-11`** | `ReportsPage` | `src/features/reports/ReportsPage.tsx` | Executive PDF document preview with watermark, CSV download, and native `window.print()` trigger. |
| **`PAGE-12`** | `SettingsPage` | `src/features/settings/SettingsPage.tsx` | Workspace preferences, timezone selector (`Asia/Kolkata`), brand upload, and LocalStorage demo reset modal. |

---

### 2.9 State Management & Modals

| Component ID | Component Name | Path | Description |
| :--- | :--- | :--- | :--- |
| **`STORE-01`** | `DemoStoreProvider` | `src/store/demo-store.tsx` | Reactive React context store backed by `localStorage` (`rexora_demo_store_v1`) providing full CRUD state mutations. |
| **`MODAL-01`** | `MediaPickerModal` | `src/components/media/MediaPickerModal.tsx` | Vault asset picker modal with multi-asset selection and simulated upload. |
| **`DRAWER-01`** | `ContextualDrawer` | `src/components/layout/ContextualDrawer.tsx` | 420px slide-over inspection panel supporting posts, assets, channels, and team members with actionable controls. |
