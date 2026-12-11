# REXORA — Phase B Frontend Integration Matrix

**Audit & Integration Date:** 2026-12-06  
**Active Architecture:** Next.js `15.5.29` App Router + React `19.0.0` + Express `4.22.3` API (`src/app/api/[[...slug]]/route.ts`)  
**Persistence Policy:** Authenticated sessions (`authMode === 'authenticated'`) route workspace, profile, posts, and calendar operations through live REST endpoints (`HttpWorkspaceService`, `HttpPostService`, `authService`) and **never** use `useDemoStore` for production persistence. Interactive sandbox (`authMode === 'demo_sandbox'`) remains strictly isolated in client `DemoStore`.

---

## 1. Feature-by-Feature Frontend Persistence Matrix (17 Routes)

| Route / Page | Source File | Phase B Persistence Status | Target API Endpoints Connected | Remaining Demo-Store Dependency |
| :--- | :--- | :---: | :--- | :--- |
| **`/login`** | [`src/features/auth/LoginPage.tsx`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/features/auth/LoginPage.tsx) | **LIVE API + COOKIE AUTH** | `GET /api/v1/auth/providers`, `POST /auth/sign-in`, `/sign-up`, `/magic-link`, `/password-reset`, `/oauth/:provider` | None (Explicit `"Enter Interactive Demo Sandbox"` sets `sessionStorage` flag only; zero forged JWT tokens) |
| **`/auth/callback`** | [`src/features/auth/AuthCallbackPage.tsx`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/features/auth/AuthCallbackPage.tsx) | **LIVE API + RECOVERY** | `POST /auth/oauth/exchange`, `/auth/supabase/session`, `/auth/password-update` | None |
| **`/pending-approval`** | [`src/features/auth/PendingApprovalPage.tsx`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/features/auth/PendingApprovalPage.tsx) | **LIVE API** | `GET /auth/me`, `POST /auth/sign-out` | None |
| **Workspace Shell & Switcher** | [`WorkspaceProvider.tsx`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/app/providers/WorkspaceProvider.tsx), [`WorkspaceSwitcher.tsx`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/components/layout/WorkspaceSwitcher.tsx) | **LIVE API IN AUTH MODE** | `GET /api/v1/workspaces`, `POST /api/v1/workspaces` | `demo_sandbox` only |
| **Profile Menu & Customizer** | [`TopHeader.tsx`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/components/layout/TopHeader.tsx), [`ProfileCustomizerModal.tsx`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/components/profile/ProfileCustomizerModal.tsx) | **PARTIAL LIVE API** | `PATCH /api/v1/auth/profile` (saves `fullName`, non-data `avatarUrl`) | Avatar frames/banners (`bannerPreset`, `avatarEffect`) remain client `localStorage` cosmetic styles |
| **Admin Control Gate** | [`AdminControlPage.tsx`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/features/admin/AdminControlPage.tsx) | **LIVE API** | `GET /workspaces/:id/admin/overview`, `/approve`, `/reject`, `/permissions`, `/policy` | Sandbox fallback in `demo_sandbox` |
| **Content Studio (`/studio`)** | [`ContentStudioPage.tsx`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/features/content/ContentStudioPage.tsx) | **LIVE VERTICAL SLICE** | `GET/POST /api/v1/posts`, `GET/PATCH /api/v1/posts/:id` (`useWorkspacePosts`), `POST /ai/free-agent` | Media picker library & Clipper media handoff still reference demo/client assets until Phase C Media wiring |
| **Posts Queue (`/posts`)** | [`PostsPage.tsx`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/features/content/PostsPage.tsx) | **LIVE VERTICAL SLICE** | `GET /api/v1/posts`, `POST /:id/approve`, `DELETE /:id`, `POST /posts`, `?postId=` Studio edit link | `demo_sandbox` only |
| **Calendar (`/calendar`)** | [`CalendarPage.tsx`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/features/calendar/CalendarPage.tsx) | **LIVE VERTICAL SLICE** | `GET /api/v1/posts`, `POST /api/v1/posts`, `PATCH /api/v1/posts/:id` (drag-and-drop & quick schedule) | `demo_sandbox` only |
| **Contextual Post Drawer** | [`ContextualDrawer.tsx`](file:///C:/Users/Yuvraj/Desktop/Project/Rexora/src/components/layout/ContextualDrawer.tsx) | **LIVE VERTICAL SLICE (Posts)** | `useWorkspacePosts()` (`approvePost`, `deletePost`) | Media/channel/team inspection tabs stay demo-backed (Phase C) |
| **Overview (`/overview`)** | `src/features/overview/OverviewPage.tsx` | **DEMO-BACKED (Phase C)** | None directly wired yet | `useDemoStore` |
| **Analytics (`/analytics`)** | `src/features/analytics/AnalyticsPage.tsx` | **DEMO-BACKED (Phase C/D)** | None directly wired yet | `useDemoStore` |
| **Accounts (`/accounts`)** | `src/features/accounts/AccountsPage.tsx` | **DEMO-BACKED (Phase D)** | None directly wired yet | `useDemoStore` |
| **Media Library (`/media`)** | `src/features/media/MediaLibraryPage.tsx` | **DEMO-BACKED (Phase C)** | None directly wired yet | `useDemoStore` |
| **Creative Studio (`/creative-studio`)** | `src/features/creative/CreativeStudioPage.tsx` | **CLIENT WASM / DEMO HANDOFF** | Client `@ffmpeg/core` WASM | Handoff saves into `useDemoStore` media pool (Phase C storage upload) |
| **Approvals (`/approvals`)** | `src/features/approvals/ApprovalsPage.tsx` | **DEMO-BACKED (Phase C)** | *(Posts approval works from `/posts` & Drawer via real API)* | Dedicated page uses `useDemoStore` |
| **Team (`/team`)** | `src/features/team/TeamPage.tsx` | **DEMO-BACKED (Phase C)** | *(Invite/Member APIs hardened in backend)* | Page UI still uses `useDemoStore` |
| **Chat (`/chat`)** | `src/features/chat/ChatPage.tsx` | **DEMO-BACKED (Phase C)** | None directly wired yet | `useDemoStore` |
| **Notifications (`/notifications`)** | `src/features/notifications/NotificationsPage.tsx` | **DEMO-BACKED (Phase C)** | None directly wired yet | `useDemoStore` |
| **Activity Log (`/activity`)** | `src/features/activity/ActivityLogPage.tsx` | **DEMO-BACKED (Phase C)** | Backend `GET /workspaces/:id/activity` live | Page UI still uses `useDemoStore` |
| **Reports (`/reports`)** | `src/features/reports/ReportsPage.tsx` | **DEMO-BACKED (Phase C)** | None directly wired yet | `useDemoStore` |
| **Settings (`/settings`)** | `src/features/settings/SettingsPage.tsx` | **THEME LIVE / SETTINGS DEMO** | Theme engine (`localStorage`) | Workspace settings checkboxes use `useDemoStore` (Phase C) |
