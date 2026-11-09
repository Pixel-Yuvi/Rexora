# REXORA — GROUND STATE PROMPT 12
## Realtime Collaboration, Live Presence, Post Commenting and Notification Channels

---

### 1. Objective
Implement real-time collaboration features across the Rexora platform using Supabase Realtime (WebSockets). Build collaborative contextual post comment threads, live team presence tracking (seeing which teammate is currently viewing or editing a post), real-time publishing status updates (instant feedback when a scheduled post succeeds or fails), and an in-app notification center.

---

### 2. Context
Modern content creation is inherently collaborative. Agency teams, creators, and brand managers must review drafts, leave contextual revision notes, and approve copy without endless email chains or Slack back-and-forths. Leveraging Supabase Realtime's WebSocket engine provides low-latency live state updates without maintaining custom WebSocket servers or complex socket clustering infrastructure.

---

### 3. Relevant Skills
- `supabase` (Supabase Realtime channels, presence tracking, broadcast events)
- `react-best-practices` (Managing WebSocket subscription lifecycles, memory leak prevention)
- `api-and-interface-design` (Event payload definitions and idempotency)

---

### 4. Implementation Instructions
1. **Realtime Infrastructure Setup:**
   - Enable PostgreSQL replication on `public.activity_logs`, `public.posts`, and `public.post_comments`.
   - Implement channel naming convention: `workspace:<workspaceId>`, `post:<postId>`.
2. **Contextual Post Commenting System:**
   - Table `public.post_comments`: `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`, `post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE`, `author_id UUID REFERENCES public.profiles(id)`, `content TEXT NOT NULL`, `created_at TIMESTAMPTZ DEFAULT now()`.
   - Client component `PostCommentThread.tsx`: Displays threaded feedback with author avatars, timestamps, and optimistic message delivery.
   - Listen to `postgres_changes` on `post_comments` table filtered by `post_id=eq.<id>` to inject incoming comments in real time without refreshing.
3. **Live Team Presence Tracking:**
   - Client hook `usePresence(channelName, userProfile)`:
     - Joins Supabase Realtime channel with `presence` mode.
     - Tracks active users: `{ userId, name, avatar, activeSection, timestamp }`.
     - Displays avatar clusters in the header and on active post cards ("Sarah is currently editing this draft").
     - Cleanly calls `channel.unsubscribe()` on component unmount to prevent zombie presence indicators.
4. **Instant Publishing Notifications & Toast Center:**
   - When the publishing engine updates a post's status (`PUBLISHED` or `FAILED`), broadcast event `post:status_changed` across the workspace channel.
   - Client hook `useNotifications()`: Listens for status changes and triggers accessible toast alerts:
     - Success: "Post 'Q4 Product Launch' was published to YouTube & Instagram!" (Emerald toast).
     - Failure: "Post dispatch failed: Instagram token expired. Click to reconnect." (Crimson toast).
   - In-app notification center drawer with unread counter badge.
5. **Memory Leak & Connection Resilience:**
   - Implement exponential backoff reconnection logic in case of network disconnects.
   - Ensure 100% of channel listeners clean up subscriptions on unmount.

---

### 5. Dependencies
- Successful completion of Ground State Prompt 11.
- Supabase project with Realtime enabled in project settings.
- Working client application with toast provider in `client/`.

---

### 6. Deliverables
1. `post_comments` migration and RLS policies in `supabase/migrations/`.
2. Realtime custom hooks in `client/src/hooks/useRealtime.ts` and `client/src/hooks/usePresence.ts`.
3. `PostCommentThread.tsx` and `PresenceCluster.tsx` UI components.
4. Notification center drawer and toast notification dispatcher.
5. Realtime subscription test harness.
6. Updated `planning/EXECUTION_TRACKER.md`.

---

### 7. Acceptance Criteria
- [ ] New comments appear instantly on other connected clients without page reloads (< 300ms latency).
- [ ] Active presence indicators reflect users entering and leaving specific post views.
- [ ] Publishing events trigger real-time toast notifications with actionable error links.
- [ ] Zero memory leaks or duplicated event listeners when navigating between routes.
- [ ] RLS policies strictly block cross-workspace broadcast eavesdropping.

---

### 8. Verification Commands
```bash
# Verify realtime hooks and comment components exist
Test-Path client\src\hooks\useRealtime.ts
Test-Path client\src\components\collaboration\PostCommentThread.tsx
Test-Path client\src\components\collaboration\PresenceCluster.tsx
```

---

### 9. Expected Test Evidence
- Simulated multi-client test harness confirming broadcast reception across two virtual sessions.
- Clean unmount logs confirming zero active channel leaks after route changes.

---

### 10. Failure Conditions
- Leaving open WebSocket subscriptions on unmounted React components.
- Broadcasting private comments or post changes across unauthorized workspace channels.
- Falling back to polling loops when Realtime is available.

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`feat(collaboration): implement supabase realtime comments, presence tracking and notification center`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 13.
