# REXORA — FRONTEND ARCHITECTURE SPECIFICATION
## Single Page Application Architecture, Directory Anatomy, State Hierarchy, and Layout Engine

**Document Version:** 1.0.0  
**Generated Date:** 2026-11-10  
**Status:** Approved Architectural Contract  
**Governing Prompt:** Ground State Prompt 05  
**Runtime:** React 19 + TypeScript 5.7 + Vite 6 + Tailwind CSS 3.4  

---

## 1. Architectural Philosophy & Stack Rationale

Rexora's frontend architecture is built as a high-velocity, low-latency Single Page Application (SPA) designed to serve multi-brand marketing agencies and content creators.

### Core Stack Decisions
- **React 19 (`^19.0.0`):** Latest React concurrency, compiler-friendly primitives, and strict type safety.
- **Vite 6 (`^6.1.0`):** Sub-second Hot Module Replacement (HMR) and optimized Rollup code-splitting chunks.
- **TypeScript 5.7 (`^5.7.3`):** Strict typechecking (`noEmit`, `noUnusedLocals`, `noUncheckedIndexedAccess`) with zero `any` exports.
- **Tailwind CSS 3.4 (`^3.4.17`):** Semantic design tokens mapped 1:1 with CSS custom properties for instant dark/light theme switching.
- **Radix UI Primitives:** Headless, unstyled accessible components (Dialog, DropdownMenu, Tooltip, Switch, Checkbox).
- **Lucide React (`^1.16.0`):** Consistent 24px/16px vector stroke iconography.
- **Recharts (`^2.15.1`):** Vector-rendered SVG data telemetry for area charts, bar charts, and sparklines.

---

## 2. Directory Tree & Spatial Architecture

The codebase adheres to a clean, feature-oriented structure with strict separation between UI presentation, layout shells, domain services, and mock adapters:

```
src/
├── app/
│   ├── App.tsx                     # Root application coordinator
│   ├── layouts/
│   │   ├── AppShellLayout.tsx      # Master shell (Header + Sidebar + Viewport + Drawer + MobileNav)
│   │   └── PublicLayout.tsx        # Unauthenticated split-screen layout
│   ├── providers/
│   │   ├── ThemeProvider.tsx       # Dark/Light theme sync with .dark document class
│   │   ├── WorkspaceProvider.tsx   # Multi-tenant scoping & switcher state (⌘W)
│   │   ├── QueryProvider.tsx       # TanStack Query Client cache manager
│   │   └── index.tsx               # AppProviders composite
│   └── routes/
│       ├── index.tsx               # React Router v7 configuration mapping all routes
│       ├── ErrorBoundary.tsx       # RFC 7807 error boundary interceptor
│       └── NotFound.tsx            # Accessible 404 handler
│
├── components/
│   ├── ui/                         # Atomic primitives (Radix-backed)
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── textarea.tsx
│   │   ├── badge.tsx
│   │   ├── card.tsx                # Card, CardHeader, CardTitle, StatisticCard
│   │   ├── avatar.tsx
│   │   ├── tooltip.tsx
│   │   ├── dropdown.tsx
│   │   ├── modal.tsx
│   │   ├── drawer.tsx              # 32% Contextual slide-over drawer
│   │   ├── table.tsx               # Dense data grid matching Reference A
│   │   ├── pagination.tsx
│   │   ├── skeleton.tsx
│   │   ├── empty-state.tsx
│   │   ├── error-state.tsx
│   │   ├── toast.tsx               # Toast system with undo
│   │   └── index.ts
│   │
│   └── layout/                     # Persistent application shell components
│       ├── Sidebar.tsx             # Collapsible 240px/68px navigation rail
│       ├── TopHeader.tsx           # Breadcrumbs, CommandPalette trigger, Notifications
│       ├── WorkspaceSwitcher.tsx   # Tenant dropdown (⌘W)
│       ├── CommandPalette.tsx      # Global search modal (⌘K)
│       ├── Breadcrumbs.tsx         # Dynamic path segment tracker
│       ├── ContextualDrawer.tsx    # URL-synchronized (?drawer=) inspector
│       ├── ThemeToggle.tsx         # Dark/Light switcher
│       ├── MobileNav.tsx           # Sticky 60px 5-destination thumb bar
│       └── index.ts
│
├── features/                       # Modular business domain views
│   ├── overview/OverviewPage.tsx   # 4 Bento KPIs, Quick Actions, Publishing Stream
│   ├── analytics/AnalyticsPage.tsx # Audience Reach Velocity & Engagement by Format
│   ├── content/ContentStudioPage.tsx # Multi-channel composer & 9:16 phone simulator
│   ├── calendar/CalendarPage.tsx   # Visual publishing schedule grid
│   ├── approvals/ApprovalsPage.tsx # Review gateway with 1-click sign-off
│   ├── accounts/AccountsPage.tsx   # Social network OAuth connection hub
│   ├── media/MediaLibraryPage.tsx  # Asset vault with storage meters
│   ├── team/TeamPage.tsx           # Team member directory & 2FA statuses
│   ├── chat/ChatPage.tsx           # Real-time team coordination & channels
│   ├── notifications/NotificationsPage.tsx # Alert center with type filters
│   ├── reports/ReportsPage.tsx     # Branded PDF summaries & CSV downloads
│   └── settings/SettingsPage.tsx   # Tabbed branding, timezone, and billing
│
├── hooks/
│   ├── useMediaQuery.ts            # Responsive breakpoint detection
│   ├── useDrawer.ts                # Deep-link search param ?drawer= controller
│   ├── useKeyboardShortcuts.ts     # Global ⌘K, ⌘W, ⌘B shortcut listeners
│   └── index.ts
│
├── lib/
│   └── utils.ts                    # cn() class merging & formatting utilities
│
├── services/                       # Typed service contracts
│   ├── types.ts                    # IWorkspaceService, IPostService, IChannelService, IAnalyticsService
│   └── index.ts                    # Active service singletons
│
├── adapters/
│   └── demo-adapter.ts             # In-memory realistic demo data provider
│
├── styles/
│   └── globals.css                 # CSS custom property tokens & Tailwind layers
│
└── types/                          # Domain TypeScript definitions
    ├── workspace.ts
    ├── posts.ts
    ├── channels.ts
    ├── analytics.ts
    ├── navigation.ts
    ├── theme.ts
    ├── user.ts
    └── index.ts
```

---

## 3. Persistent Shell Contracts

### 3.1 3-Tier Spatial Layout
1. **Collapsible Sidebar (240px / 68px):**
   - Features brand mark, section headers (WORKSPACE, PUBLISHING, SOCIAL, ASSETS, COLLABORATION, MANAGEMENT), glowing active route indicators, and unread badges.
   - When collapsed to 68px, navigation icons remain centered with accessible floating tooltips on hover. Shortcut `⌘B` toggles state.
2. **Sticky Header (Height 64px):**
   - Anchors WorkspaceSwitcher (`⌘W`), dynamic breadcrumbs, Command Palette trigger (`⌘K`), ThemeToggle, Notification Bell with unread pulse, and User Profile menu.
3. **Contextual Slide-Over Drawer (32% Desktop Viewport):**
   - Fixed to the right edge. Synchronized with the URL query parameter `?drawer=entityType-id`. Clicking any post or asset opens details without navigating away from the table or calendar.

---

## 4. Theme & Design Token Architecture

The theme engine operates via semantic CSS custom properties defined in `src/styles/globals.css` and mapped to Tailwind utilities in `tailwind.config.ts`:

- **Dark Theme (Default):** Canvas `#05090B`, Sidebar `#030809`, Surface `#0A1415`, Surface Elevated `#101E1F`, Primary Teal `#23C7AD`, Primary Strong Emerald `#14B88A`, Border `#1B3231`.
- **Light Theme:** Canvas `#F4F8F7`, Sidebar `#EDF4F2`, Surface `#FFFFFF`, Surface Elevated `#F8FCFB`, Primary Teal `#0D9488`, Border `#D1E0DD`.

Theme changes toggle `.dark` on `document.documentElement`, instantly cascading through all UI components without re-rendering component trees.

---

## 5. Reactive Demo Store & State Layer (Prompt 06 Additions)

To enable 100% interactive testing and realistic client-side workflow evaluation prior to backend database connections, Rexora utilizes a reactive demo store:

### 5.1 Architecture & Persistence
- **Store Location:** `src/store/demo-store.tsx`
- **Persistence Key:** `localStorage['rexora_demo_store_v1']`
- **Initial Fixtures (`src/mocks/`):**
  - `workspaces.ts`: 4 enterprise workspaces with `Asia/Kolkata` default timezone.
  - `channels.ts`: Active and disconnected YouTube, Instagram, and Facebook channels.
  - `posts.ts`: 12+ multi-network posts across 6 discrete lifecycle states.
  - `media.ts`: 8 media vault assets with aspect ratios (`16:9`, `9:16`, `1:1`) and file metrics.
  - `team.ts`: 6 team members across 5 RBAC roles.
  - `chat.ts`: 3 internal collaboration channels with real-time response simulation.
  - `notifications.ts`: 6 categorized operational alerts.
  - `activity.ts`: 5 audit log entries.
  - `analytics.ts`: 90-day time-series and demographic distributions.

### 5.2 Interactive Component Features
- **Live Device Simulator (`DevicePreviewSimulator.tsx`):** Renders a physical phone frame with Dynamic Island, network status bar, and real-time live preview toggles for Instagram Reel / Feed, YouTube Shorts / Video, and Facebook Post.
- **Visual Publishing Calendar (`CalendarPage.tsx`):** 35-day grid mapping scheduled posts with platform pills (`🔴 YT`, `🟣 IG`, `🔵 FB`), date-click scheduler modal, and drawer inspection.
- **High-Density Posts Table (`PostsPage.tsx`):** 6 lifecycle status tabs, debounced text search, network filter dropdown, column sorting, bulk row selection, and batch actions.
- **Dual Path Re-Exports:** Direct compatibility re-exports maintained in both `src/pages/*.tsx` and `client/src/pages/*.tsx` for complete verification testing harness interoperability.
