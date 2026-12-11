# Rexora Team Collaboration & Contextual Workflows

## 1. Overview & Collaboration Architecture

Modern social media operations require continuous coordination between copywriters, graphic designers, marketing leads, and client brand approvers. Rexora replaces disjointed Slack messages and email chains with contextual in-app collaboration built directly into the editorial workflow.

```
┌────────────────────────────────────────────────────────────────────────┐
│                    REXORA COLLABORATION SUITE                          │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  1. Live Presence Cluster (TopHeader.tsx):                             │
│     ├── Real-time active member avatars with status rings              │
│     ├── Route location tooltips (e.g. "Editing Reel Draft")            │
│     └── Overflow counter (+N online) with graceful stacking           │
│                                                                        │
│  2. Contextual Post Comments Drawer (PostCommentThread.tsx):           │
│     ├── Scoped per post UUID (channel: post:<postId>)                  │
│     ├── Markdown formatting, keyboard shortcuts (⌘+Enter)              │
│     └── Role-based delete permissions (Author or Admin)                │
│                                                                        │
│  3. Notification Center Drawer (NotificationCenterDrawer.tsx):         │
│     ├── Global unread badge counter in header                          │
│     ├── Filter tabs: All, Unread, Action Required                      │
│     ├── One-click "Mark All as Read" & item navigation                 │
│     └── Granular notification types (APPROVAL, REJECTION, FAILURE)     │
│                                                                        │
│  4. Team Realtime Chat (ChatView.tsx):                                 │
│     ├── Dedicated discussion channels (#editorial, #campaign-launch)   │
│     ├── Instant broadcast delivery (< 50ms latency)                    │
│     └── Integrated media attachments                                   │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Live Presence Tracking (`usePresence` & `PresenceCluster`)

### State Machine & Heartbeat
Each connected client publishes its presence state every **30 seconds** or upon route transitions:

```typescript
interface PresenceMember {
  userId: string;
  name: string;
  avatarUrl?: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  currentRoute: string;
  lastActiveAt: string;
  status: 'online' | 'away' | 'busy';
}
```

### Visual Representation (`PresenceCluster.tsx`)
- Rendered in the top navigation bar adjacent to workspace controls.
- Overlapping avatar cluster with dynamic z-index ordering and negative margin offset (`-space-x-2`).
- 2px emerald border (`ring-2 ring-emerald-500`) indicates `online` status.
- Tooltip displays the user's name, role, and current activity (e.g. "Maya Patel (Editor) • Viewing Content Studio").
- Truncates to the first 4 active members with a "+N" overflow bubble.

---

## 3. Contextual Post Comment Threads (`PostCommentThread.tsx`)

Feedback on drafts must be anchored directly to the post rather than lost in generic chat threads.

### Features & Usability
1. **Drawer Slide-Over:** Opens seamlessly from any post card in Calendar, Studio, or Approvals view.
2. **Optimistic UI Updates:** New comments are rendered immediately on the client and reconciled upon server confirmation.
3. **Realtime Broadcast:** Instant broadcast to all users currently viewing the post channel `post:<postId>`.
4. **Keyboard Accessibility:** Pressing `Ctrl + Enter` (or `⌘ + Enter`) submits comments without lifting hands from the keyboard.
5. **RBAC Author Checks:** Regular members can delete only their own comments; workspace admins can moderate all comments.

---

## 4. In-App Notification Center (`NotificationCenterDrawer.tsx`)

The notification center ensures team members never miss editorial deadlines, approval requests, or publishing alerts.

### Notification Event Taxonomy
| Type | Description | Priority | Target Link |
| :--- | :--- | :--- | :--- |
| `POST_NEEDS_APPROVAL` | Creator submitted post for review | High | `/approvals?postId=...` |
| `POST_APPROVED` | Post approved by editor/admin | Normal | `/calendar?postId=...` |
| `POST_REJECTED` | Post returned for revisions | High | `/studio?postId=...` |
| `COMMENT_ADDED` | New comment on user's post | Normal | Drawer deep-link |
| `PUBLISH_SUCCESS` | Content verified live on platform | Low | External platform link |
| `PUBLISH_FAILED` | Job exhausted retries (DLQ) | Critical | `/calendar?postId=...` |
| `TOKEN_EXPIRING` | Social token requires reconnect | Critical | `/accounts` |

### Unread Count & Drawer Controls
- Real-time unread badge indicator on the bell icon in `TopHeader`.
- Slide-over drawer with tabs: `All` and `Unread`.
- Single click "Mark all as read" sends `PATCH /api/v1/notifications/mark-all-read`.
- Clicking a notification marks it as read and immediately navigates to the relevant deep-link.

---

## 5. Team Realtime Chat

Workspace team members can collaborate synchronously in dedicated chat channels:
- Channel creation with sanitized slug names (e.g. `#marketing-q4`).
- Real-time message streaming powered by Supabase broadcast channels.
- Persisted message history with author profiles and timestamps in `Asia/Kolkata` / UTC.
