# REXORA — COMPLETE COMPONENT INVENTORY & API CONTRACTS
## Master Catalog of UI Primitives, Layout Atoms, and Feature Views

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-10  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 05  

---

## 1. Atomic UI Primitives (`src/components/ui/`)

| Component | File Path | Supported Variants & Props | Accessibility Contracts |
| :--- | :--- | :--- | :--- |
| **Button** | `button.tsx` | `variant`: primary, secondary, outline, destructive, ghost, icon<br/>`size`: sm, md, lg, icon<br/>`isLoading`: boolean | Focus-visible ring, disabled state, active press scale (0.98), ARIA spinner |
| **Input** | `input.tsx` | `isSearch`: boolean, `icon`: ReactNode, `error`: string, `type`: text, password, email | Password visibility toggle button with aria-label, error aria-invalid binding |
| **Textarea** | `textarea.tsx` | `error`: string, standard HTML textarea attributes | Integrated error messaging, custom sleek scrollbars |
| **Badge** | `badge.tsx` | `variant`: default (teal), success (emerald), warning (amber), danger (crimson), neutral, outline | Monospace font, uppercase tracking, high-contrast text |
| **Card** | `card.tsx` | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | Elevated borders, subtle specular glow on hover |
| **StatisticCard**| `card.tsx` | `title`, `value`, `changePercent`, `isPositive`, `timeframe`, `icon` | Monospace stat display, trend arrow indicators, accessible percentage text |
| **Avatar** | `avatar.tsx` | `src`, `alt`, `fallback`, `size`: sm (32px), md (40px), lg (48px), xl (64px) | Image onError fallback to uppercase 2-letter initials, decorative circle |
| **Tooltip** | `tooltip.tsx` | `content`: ReactNode, `side`: top, right, bottom, left, `align`: start, center, end | Radix Tooltip primitive, keyboard focus trigger, dismiss on escape |
| **Modal / Dialog**| `modal.tsx` | `Modal`, `ModalTrigger`, `ModalContent`, `ModalHeader`, `ModalTitle`, `ModalFooter` | Radix Dialog, focus trapping, backdrop blur, Escape dismissal, close button |
| **ConfirmationDialog**| `modal.tsx` | `open`, `onOpenChange`, `title`, `description`, `confirmLabel`, `variant`, `onConfirm` | Accessible modal wrapper for destructive actions |
| **Drawer** | `drawer.tsx` | `open`, `onClose`, `title`, `subtitle`, `children`, `footer` | 32% desktop slide-over, 90vh mobile bottom sheet, non-blocking on desktop |
| **Dropdown** | `dropdown.tsx` | Radix DropdownMenu suite: Trigger, Content, Item, CheckboxItem, Separator, Label | Full keyboard navigation (`↑`/`↓`/`Enter`), focus management |
| **Table** | `table.tsx` | `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell` | Sticky header relative to scroll viewport, dense row density, row hover |
| **Pagination** | `pagination.tsx`| `currentPage`, `totalPages`, `onPageChange`, `pageSize`, `totalItems` | Accessible next/prev buttons, item range summary, monospace numbers |
| **Skeleton** | `skeleton.tsx` | `Skeleton`, `BentoSkeleton` | Shimmer wave animation, geometry-matched card placeholders |
| **EmptyState** | `empty-state.tsx`| `icon`, `title`, `description`, `actionLabel`, `onAction` | Centered dashed container, prominent call-to-action button |
| **ErrorState** | `error-state.tsx`| `title`, `message`, `errorCode`, `onRetry` | RFC 7807 alert banner, retry button with refresh icon |
| **Toast** | `toast.tsx` | `useToast()` hook, `ToastProvider`, `ToastCard`, types: success, warning, danger, info | 4000ms auto-dismiss, pause on hover, undo action, `aria-live="polite"` |

---

## 2. Layout & Shell Components (`src/components/layout/`)

| Component | File Path | Key Operational Behaviors |
| :--- | :--- | :--- |
| **Sidebar** | `Sidebar.tsx` | 240px expanded / 68px collapsed icon rail. Lucide icons, active indicator glow (`#23C7AD`), unread counters. Keyboard shortcut `⌘B` toggle. |
| **TopHeader** | `TopHeader.tsx` | Sticky 64px header. Integrates WorkspaceSwitcher, Breadcrumbs, CommandPalette trigger (`⌘K`), ThemeToggle, NotificationBell, and AvatarMenu. |
| **WorkspaceSwitcher** | `WorkspaceSwitcher.tsx` | Dropdown displaying active client workspace, role badge, pending approval count, and workspace switching logic (`⌘W`). |
| **CommandPalette** | `CommandPalette.tsx` | Centered elevated modal (`⌘K`) with real-time fuzzy search filtering across all application modules with instant keyboard navigation. |
| **Breadcrumbs** | `Breadcrumbs.tsx` | Dynamic trail parsing URL path segments (`[Workspace] > [Module] > [Detail]`) with clickable links. |
| **ContextualDrawer** | `ContextualDrawer.tsx` | 32% desktop slide-over drawer connected to `useDrawer()` URL query parameter `?drawer=item-id`. |
| **ThemeToggle** | `ThemeToggle.tsx` | Seamless Dark/Light mode toggle updating `.dark` on `document.documentElement` with Tooltip. |
| **MobileNav** | `MobileNav.tsx` | Fixed sticky bottom bar (<768px) with 5 primary thumb destinations and slide-up "More" menu sheet. |

---

## 3. Feature Route Views (`src/features/`)

| Route Path | Feature Component | Rendered Visual Elements |
| :--- | :--- | :--- |
| `/app/:slug/overview` | `OverviewPage.tsx` | 4 Bento KPI cards, Quick action pills, Recent Publishing Stream data table with drawer triggers |
| `/app/:slug/analytics` | `AnalyticsPage.tsx` | Recharts Audience Reach Area Chart, Format Engagement Bar Chart, date range toggles (7d, 30d, 90d) |
| `/app/:slug/studio` | `ContentStudioPage.tsx` | Channel toggles, Master caption textarea with character counters, AI hook trigger, 9:16 mobile simulator |
| `/app/:slug/calendar` | `CalendarPage.tsx` | 7-column monthly publishing grid with scheduled post pills and time slots |
| `/app/:slug/approvals` | `ApprovalsPage.tsx` | Review cards with post snippets, 1-click Approve (green) / Reject (red) triggers, and drawer inspector |
| `/app/:slug/accounts` | `AccountsPage.tsx` | Channel cards (YouTube, Instagram, Facebook) showing followers, token expiry countdown, and sync triggers |
| `/app/:slug/media` | `MediaLibraryPage.tsx` | 4-column asset grid with video/image badges, dimension tags, storage capacity meter |
| `/app/:slug/team` | `TeamPage.tsx` | Member directory table with role badges, 2FA security status, and invite triggers |
| `/app/:slug/chat` | `ChatPage.tsx` | Embedded team communication channels (`#general`, `#campaign-winter`) with real-time stream |
| `/app/:slug/notifications` | `NotificationsPage.tsx` | Filterable alert feed with category icons and read/unread indicators |
| `/app/:slug/reports` | `ReportsPage.tsx` | Branded client report cards with PDF download triggers |
| `/app/:slug/settings` | `SettingsPage.tsx` | Tabbed workspace configuration (General, Branding, Billing & Quotas) |
