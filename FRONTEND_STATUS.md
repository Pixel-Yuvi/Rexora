# REXORA — Frontend Audit Status (`src/`)

**Audit Date:** 2026-11-11  
**Stack (per `package.json`):** React `19.0.0`, TypeScript `5.7.3`, Vite `6.1.0`, Tailwind CSS `3.4.17`, React Router DOM `7.1.5`, TanStack Query `5.66.0`, Lucide React `1.16.0`, Motion `12.4.7`, Recharts `2.15.1`, Radix UI primitives.  
**Live Hosted Verification:** Audited read-only via browser subagent across all active routes on `https://rexora-app.netlify.app` (`1440×900`).

---

## 1. Complete Screen & Route Inventory (15 Target Screens / Routes)

`src/features/` implements **14 workspace feature pages** under `/app/:workspaceSlug/*`. Dedicated authentication UI (`src/features/auth/LoginPage.tsx`), onboarding, and `src/pages/*` / `client/src/pages/*` wrappers **do not exist**; visiting `/` redirects immediately to `/app/summit-agency/overview` using an auto-seeded demo session.

| # | Route Path (Live) | Component (`src/features/...`) | Live Render (`1440×900`) | Data Source | Interactive Controls & Gaps |
| :-: | :--- | :--- | :---: | :--- | :--- |
| 0 | `/` (Auth / Root Redirect) | `App.tsx` / `AuthProvider.tsx` (no `LoginPage`) | Redirects to `/app/summit-agency/overview` | `AuthProvider.tsx` L33–36 | **Critical Gap:** Auto-seeds `rexora_user` & `rexora_access_token = 'demo-token-active-session'` in `localStorage`. Zero sign-in form exposed. |
| 1 | `/app/summit-agency/overview` | `OverviewPage.tsx` | **PASS** (H1: `Omnichannel Command & Publishing Overview`) | `useDemoStore()` (`localStorage`) | Renders KPI cards, Recharts charts, upcoming queue & activity. Mocked data only. |
| 2 | `/app/summit-agency/analytics` | `AnalyticsPage.tsx` | **PASS** (H1: `Audience Intelligence & Telemetry`) | `useDemoStore()` | Cards (`1.28M`, `4.62%`, `+8.4%`), velocity chart & top performers. Disconnected from `/api/v1/analytics/*`. |
| 3 | `/app/summit-agency/studio` | `ContentStudioPage.tsx` | **PASS** (H1: `Multi-Channel Content Studio`) | `useDemoStore()` | Multi-channel toggles (UI shows X/LinkedIn labels alongside YT/IG/FB despite backend supporting only YT/IG/FB), live phone simulator. Saves to `localStorage` only. |
| 4 | `/app/summit-agency/posts` | `PostsPage.tsx` | **PASS** (H1: `Omnichannel Posts Repository`) | `useDemoStore()` | Filters (`All Posts 12`, `Published 6`, `Scheduled 4`, `In Review 2`), search, channel pills. |
| 5 | `/app/summit-agency/calendar` | `CalendarPage.tsx` | **PASS** (H1: `Visual Editorial & Dispatch Calendar`) | `useDemoStore()` | Month/Week/Day views, November 2026 dispatch grid, `Asia/Kolkata` timezone. Client state only. |
| 6 | `/app/summit-agency/approvals` | `ApprovalsPage.tsx` | **PASS** (H1: `Multi-Tier Publishing Gate & Approvals`) | `useDemoStore()` | Pending review items (badge `3`), Approve/Request Revision actions mutate `localStorage`. |
| 7 | `/app/summit-agency/accounts` | `AccountsPage.tsx` | **PASS** (H1: `Connected Channels & Accounts`) | `useDemoStore()` | Explicitly displays **`SIMULATION / DEMO MODE`** banner. Simulates OAuth connection in browser storage. |
| 8 | `/app/summit-agency/media` | `MediaLibraryPage.tsx` | **PASS** (H1: `Digital Asset & Media Library`) | `useDemoStore()` | Category tabs (`All 8`, `Images 5`, `Videos 2`, `Graphics 1`), Unsplash previews loaded 200 OK. No Supabase upload used. |
| 9 | `/app/summit-agency/team` | `TeamPage.tsx` | **PASS** (H1: `Team Directory & Access Control`) | `useDemoStore()` | 5 access tiers (`owner`, `admin`, `editor`, `creator`, `viewer`), invite modal & role switcher in browser memory only. *(Note: UI labels `creator`, whereas backend RBAC uses `editor` & `analyst`.)* |
| 10 | `/app/summit-agency/chat` | `ChatPage.tsx` | **PASS** (H1: `Team Collaboration & Dispatch Chat`) | `useDemoStore()` | Channels (`#general`, `#campaign-winter-26`, `#client-approvals`), reactions, **`Auto-Bot Active`** 1.4s fake reply banner. |
| 11 | `/app/summit-agency/notifications` | `NotificationsPage.tsx` | **PASS** (H1: `Alert & Notification Center`) | `useDemoStore()` | Category filters (`All Alerts 6`, `Unread 2`), deep links & mark-all-read in `localStorage`. |
| 12 | `/app/summit-agency/reports` | `ReportsPage.tsx` | **PASS** (H1: `Executive Intelligence & Reports`) | Hardcoded literals + `useDemoStore()` | `ReportsPage.tsx` L21, L46–54 hardcode `"November 1 – November 10, 2026"` & fixed CSV values (`"266,670"`, `"142,800"`, `"84,350"`, `"39,520"`). |
| 13 | `/app/summit-agency/activity` | `ActivityLogPage.tsx` | **PASS** (H1: `Security & Audit Activity Trail`) | `useDemoStore()` | Search, filter & CSV export of mock activity entries; no backend audit endpoint exists. |
| 14 | `/app/summit-agency/settings` | `SettingsPage.tsx` | **PASS** (H1: `Workspace Governance & Settings`) | `useDemoStore()` + `WorkspaceProvider` | Tabs (`General`, `Brand Identity`, `Publishing Policies`, `Danger Zone`), default `Asia/Kolkata (IST +05:30)`, demo reset. Live screenshot verified (`final_step_108.png`). |

---

## 2. Architecture, Adapter & Runtime Findings

1. **Service Layer Bypassed Completely:** `src/services/types.ts` defines `IWorkspaceService`, `IPostService`, `IChannelService`, and `IAnalyticsService`, and `src/adapters/http-api-adapter.ts` exists, **but zero feature pages import `src/services` or `HttpApiAdapter`** — every feature page imports `useDemoStore()` directly (`providers/index.tsx` wraps `<DemoStoreProvider>` at app root).
2. **`WorkspaceProvider.createWorkspace` State Loss Bug (`src/app/providers/WorkspaceProvider.tsx` L49–61):** Creates a workspace object and returns it **without saving it** to React state, `localStorage`, or calling the backend API.
3. **Design System, Accessibility & Responsive Layout:**
   - **Theme & Tokens (`tailwind.config.ts`, `design-system/MASTER.md`):** Semantic CSS custom properties (`--color-background`, `--color-surface`, `--color-primary`, `--color-brand-crimson`), dark/light `darkMode: 'class'`, Inter & JetBrains Mono fonts, channel brand colors (`youtube: #FF0000`, `instagram: #E1306C`, `facebook: #1877F2`).
   - **Accessibility & UX Shell (`AppShellLayout.tsx`, `TopHeader.tsx`, `CommandPalette.tsx`):** Skip link `#main-content`, `<main role="main">`, ARIA labels (`aria-keyshortcuts="Control+K Meta+K"`), React Portal mounting (`createPortal`) for command palette & notification drawer, keyboard `ArrowUp`/`ArrowDown`/`Enter`/`Escape` navigation.
   - **Live Netlify Viewport Verification (`1440×900`):** Across all 14 live routes, `document.documentElement.scrollWidth <= window.innerWidth`, **0 HTTP 4xx/5xx errors** on active navigation (one cold-start `ERR_CONNECTION_RESET` cleared on immediate reload), **0 uncaught JS exceptions**, and **0 React ErrorBoundary triggers**.
   - **Local Build/Lint/Typecheck/Mobile Reflow:** **UNVERIFIED in this session** due to CWD shell blocker; additionally `eslint.config.js` L33 disables `@typescript-eslint/no-explicit-any: 'off'`, and `package.json` `"build"` runs `"vite build"` without `"tsc -b"`.
