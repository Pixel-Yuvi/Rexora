# REXORA — Real SaaS Implementation Status Report

**Last Verified:** 2026-12-08  
**Architecture Stack:** Next.js 15 App Router + React 19 + TypeScript + Express 4 + Supabase (Auth, PostgreSQL, RLS, Storage, Realtime)

---

## 1. Backend Persistence & Real-Data Enforcement (`server/src/`)

| Domain | Previous State | Current Verified Implementation |
| :--- | :--- | :--- |
| **Chat** (`chatService.ts`, `chatController.ts`) | Volatile `db.chatChannels` / `db.chatMessages` arrays + external default avatar | **Persisted** via `SupabaseChatRepository` (`chat_channels`, `chat_messages`, profile author resolution) in `persistentRepositories.ts` with `InMemoryChatTestRepository` for isolated Jest runs. |
| **Notifications** (`notificationService.ts`, `notificationController.ts`) | Volatile `db.notifications` array | **Persisted** via `SupabaseNotificationRepository` (`notifications` table with per-user read/unread counts) + Realtime broadcasts. |
| **Social Accounts & OAuth** (`socialAccountService.ts`, `socialAuthController.ts`) | Volatile `db.socialAccounts` + permissive fallback to mock client IDs | **Persisted** via `SupabaseSocialAccountRepository` (`social_accounts`) + AES-256-GCM `encrypted_social_tokens`. Requires real `GOOGLE_CLIENT_ID`/`SECRET` or `META_APP_ID`/`SECRET` when `isPersistentStoreRequired()` is active. |
| **Analytics & Aggregator** (`analyticsService.ts`, `analyticsAggregator.ts`) | Baseline fake numbers (`94250`, `158400`, `* 42000`, `Math.sin`, `Math.random`) | **Persisted** via `SupabaseAnalyticsRepository` (`analytics_metrics`, `analytics_snapshots`). Returns honest `0`s + `provenance: 'unconnected'` when no metrics exist instead of synthetic numbers. |
| **AI Studio** (`aiAssistantService.ts`, `aiAssistantController.ts`) | `/assist` read volatile `db.workspaceSettings` & returned heuristic text | Reads workspace `brand_voice` from `workspaceRepository.getSettings()`, calls live OFM (`nvidia/nemotron-3.5-lightning:free`) when configured (`provenance: 'llm_live'`), and isolates tests deterministically. |
| **Rexora Product MCP** (`mcpRoutes.ts`, `rexoraMcpHandler.ts`) | Not implemented | **Implemented** JSON-RPC 2.0 endpoint (`POST /api/v1/mcp`) protected by `authMiddleware` + `requireRole` exposing workspace-scoped `list_posts`, `create_draft_post`, `list_channels`, `get_analytics_summary`, `list_media` (verified by `mcp.test.ts`). |

---

## 2. Frontend Live SaaS Wiring & Dual-Mode Isolation (`src/`)

All authenticated workspace modules route strictly through Express HTTP APIs (`src/adapters/http-api-adapter.ts`) while preserving `authMode === 'demo_sandbox'` strictly for sandbox previewers:

- **`OverviewPage.tsx`:** Uses `useWorkspacePosts`, `useWorkspaceChannels`, `useWorkspaceAnalytics`, and `httpActivityService` (`0` synthetic channel shares or fake activity when unconnected).
- **`AnalyticsPage.tsx` & `ReportsPage.tsx`:** Uses `useWorkspaceAnalytics`, `useWorkspacePosts`, and `useWorkspaceChannels`; removes hardcoded `1.42M Reach`, `785,000`, `DEMOGRAPHIC_DATA`, `18.4K`, and `Sandbox Demo Data` labels in authenticated mode.
- **`AccountsPage.tsx`:** Uses `useWorkspaceChannels`; initiates real OAuth PKCE redirect or displays backend credential requirements clearly (`empty state` when no accounts are linked).
- **`ChatPage.tsx`:** Uses `useWorkspaceChat`; creates/lists real channels & messages in Postgres and removes the `1.4s Auto-Bot` fake reply widget in authenticated mode.
- **`NotificationsPage.tsx`, `NotificationCenterDrawer.tsx`, `TopHeader.tsx`, `PresenceCluster.tsx`:** Unified through `useNotifications` (backed by `httpNotificationService`) and `usePresence` using authenticated user identity instead of hardcoded demo avatars (`Kshitij`, `Utkarsh`, `the owner`).
- **`CreativeStudioPage.tsx` & `localAutoClipperWebCodecs.ts`:** Pure MIT **WebCodecs + Canvas2D + `mp4-muxer`** MP4 clipping/reframe/transitions/chasing-subtitle burn-in pipeline (zero GPL `@ffmpeg/core` dependency).
