# REXORA — Realtime Collaboration, Chat & Notifications Audit

**Audit Date:** 2026-11-11  
**Components Audited:** `ChatPage.tsx`, `NotificationsPage.tsx`, `ActivityLogPage.tsx`, `TeamPage.tsx`, `ApprovalsPage.tsx`, `src/hooks/*`, `src/components/collaboration/*`, `server/src/routes/{comment,notification,chat}Routes.ts`, `server/src/controllers/{comment,chat,notification}Controller.ts`, `server/src/services/{comment,chat,notification,realtime}Service.ts`, `supabase/migrations/20261110000003_row_level_security.sql`.

---

## 1. Frontend Collaboration Behavior (`src/`)

- **Local Demo Store & Auto-Bot:** On live `https://rexora-app.netlify.app`:
  - `ChatPage.tsx` renders `#general`, `#campaign-winter-26`, `#client-approvals`, DMs, and reactions using `useDemoStore()` (`localStorage`) alongside an explicit **`Auto-Bot Active`** banner triggering simulated teammate replies after `1.4s`.
  - `NotificationsPage.tsx` and `NotificationCenterDrawer.tsx` display 6 pre-seeded alerts (`2` unread) stored in `localStorage`.
  - `ApprovalsPage.tsx`, `ActivityLogPage.tsx`, and `TeamPage.tsx` mutate browser `localStorage` only.
- **No Live WebSocket Sync Active:** None of the deployed UI pages connect to live Express collaboration endpoints or active Supabase Realtime WebSocket channels for cross-user multi-session sync.

---

## 2. Backend & SQL RLS Collaboration Audit

| Capability | Express Endpoints (`server/`) | Storage / Realtime Backing | Identified Defects |
| :--- | :--- | :--- | :--- |
| **Post Comments** | `GET/POST /api/v1/posts/:postId/comments`, `DELETE /posts/:postId/comments/:commentId` | In-memory `db.comments`; calls `realtimeService` broadcast | **1.** `commentRoutes` uses `:postId` so `rbacGuard.ts` ignores route param check (`req.params.id`) and trusts `X-Workspace-ID` header for RBAC (mitigated in `commentService` by matching `p.workspaceId === workspaceId`). **2.** SQL RLS `comments_insert_member` permits `viewer` role to insert via Supabase client, inconsistent with Express `['owner','admin','editor']` guard. |
| **Team Chat Channels & Messages** | `GET/POST /api/v1/chat/channels`, `GET/POST /api/v1/chat/channels/:channelId/messages` | In-memory `db.chatChannels` & `db.chatMessages` | **HIGH SECURITY FLAW (Private Channel Bypass):** Neither `chatService.ts` nor SQL RLS (`chat_channels_select_member`, `chat_messages_select_member` in `003` L297–314) enforces `isPrivate` / `is_private` or channel membership. Any workspace member can list/read/post to private channels, and no `chat_channel_members` table exists. |
| **Notifications** | `GET /api/v1/notifications`, `PATCH /:id/read`, `POST /read-all` | In-memory `db.notifications` | Non-persistent in serverless; lost on cold starts. |
| **Team Directory & Activity Trail** | `GET /api/v1/workspaces/:id/members` | In-memory `db.members` | `workspaceService.listMembers` (`L74–75`) hardcodes member emails (`'owner@example.com'` or `'team@rexora.io'`); `updateMemberRole` has no Express route; **no API route exists for `activity_logs` or `tasks`**. |
