# REXORA — UI Component Inventory & Design System Mapping

**Audit Date:** 2026-11-29  
**Source:** `src/components/`, `src/features/`, `src/app/`

---

## 1. Primitive Design System (`src/components/ui/`)

| Component | File | Role & Pattern |
| :--- | :--- | :--- |
| `Avatar` | `src/components/ui/avatar.tsx` | Workspace member & profile avatars with initials fallback |
| `Badge` | `src/components/ui/badge.tsx` | Status (`default`, `outline`, semantic status badges) |
| `Button` | `src/components/ui/button.tsx` | `default`, `outline`, `ghost`, `destructive`, `sm/md/lg` sizing |
| `Card`, `StatisticCard` | `src/components/ui/card.tsx` | Bento grid containers + monospace `StatisticCard` delta KPI tiles |
| `Drawer` | `src/components/ui/drawer.tsx` | Slide-over panel primitive |
| `Dropdown` | `src/components/ui/dropdown.tsx` | Radix dropdown menus for row & header actions |
| `EmptyState`, `ErrorState` | `src/components/ui/empty-state.tsx`, `error-state.tsx` | Consistent empty/error placeholders with recovery actions |
| `Input`, `Textarea` | `src/components/ui/input.tsx`, `textarea.tsx` | Token-styled form controls with focus rings |
| `Modal`, `Pagination`, `Skeleton`, `Table`, `Toast`, `Tooltip` | `src/components/ui/*.tsx` | Core tables, async feedback, loading skeletons, and Radix tooltips |

## 2. Layout, Navigation & Specialized Modules

| Component | File | Enhancement Planned (M3 / M6) |
| :--- | :--- | :--- |
| `AppShellLayout` | `src/app/layouts/AppShellLayout.tsx` | Responsive shell + skip link + sticky contextual drawer |
| `Sidebar` | `src/components/layout/Sidebar.tsx` | Reorganized 5-group nav (`Workspace`, `Publishing`, `Assets` + `Creative Studio`, `Collaboration`, `Management`) |
| `TopHeader` | `src/components/layout/TopHeader.tsx` | Workspace switcher, `Cmd+K` trigger, theme toggle, user auth/sandbox badge & sign-out |
| `CommandPalette` | `src/components/layout/CommandPalette.tsx` | Global keyboard quick-jump across all views & Quick Create |
| `DevicePreviewSimulator` | `src/components/composer/DevicePreviewSimulator.tsx` | Multi-platform YouTube, Instagram, Facebook live preview |
| `MediaPickerModal` | `src/components/media/MediaPickerModal.tsx` | Bridge between Media Library / Creative Studio assets & Content Studio |
| `PostCommentThread`, `PresenceCluster`, `NotificationCenterDrawer` | `src/components/collaboration/*.tsx` | Approval threads, online team presence, notification drawer |
