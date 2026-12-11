# Rexora Realtime Collaboration Architecture

## 1. Overview & System Mission

Rexora's Realtime Collaboration Architecture provides sub-second multi-user synchronization across distributed team workspaces. It empowers social media teams, content creators, and brand managers to co-author posts, review drafts, conduct live editorial discussions, and observe team presence without encountering race conditions, state drift, or stale views.

The realtime engine is designed on top of **Supabase Realtime (WebSockets)** with scoped channel topologies, strict RBAC authorization checks, and defensive memory leak prevention on the React client.

---

## 2. Channel Topologies & Scoping

To guarantee complete multi-tenant isolation and prevent unauthorized data leakage across workspaces, all Realtime channels are strictly partitioned by cryptographic UUID namespaces:

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                         SUPABASE REALTIME CHANNELS                           │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. Workspace Channel:                                                       │
│     workspace:<workspaceId>                                                  │
│     ├── Post status lifecycle events (post:status_changed, post:published)  │
│     ├── Member presence heartbeats (presence:state)                          │
│     └── System & editorial notifications (notification:new)                 │
│                                                                              │
│  2. Contextual Post Channel:                                                 │
│     post:<postId>                                                            │
│     ├── Comment thread updates (comment:created, comment:deleted)            │
│     ├── Live post field locks & editor presence                              │
│     └── Editorial approval state changes (post:approved, post:rejected)      │
│                                                                              │
│  3. Team Chat Channel:                                                       │
│     chat:<channelId>                                                         │
│     ├── Peer-to-peer and team messages (message:new)                         │
│     └── Typing indicators (chat:typing)                                      │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Channel Authorization Guard

Before a client can subscribe to any channel:
1. The client must authenticate with a valid JWT Bearer token signed by the platform.
2. The server-side channel dispatcher verifies that the requesting user's `userId` holds an active membership in the target `workspaceId`.
3. If an unauthorized tenant attempts to eavesdrop on a foreign workspace channel, the socket handshake is rejected with `403 Forbidden`.

---

## 3. Communication Primitives: Broadcast vs. Presence vs. Postgres Changes

Rexora employs three distinct Realtime primitives based on latency requirements and durability needs:

| Primitive | Latency | Durability | Use Cases in Rexora |
| :--- | :--- | :--- | :--- |
| **Broadcast** | `< 50ms` | Ephemeral (in-memory) | Instant comment additions, notifications, status change broadcasts, typing events |
| **Presence** | `< 100ms` | CRDT State Sync | Active workspace members, post viewing indicators, online/away status clusters |
| **Postgres Changes** | `< 250ms` | High (WAL-backed) | Background publishing queue updates, database-driven synchronization fallback |

```mermaid
sequenceDiagram
    autonumber
    actor Alice as Alice (Content Creator)
    participant ClientA as Alice Browser (React)
    participant Server as Rexora Express API
    participant DB as PostgreSQL Database
    participant RT as Supabase Realtime Service
    actor Bob as Bob (Approver)
    participant ClientB as Bob Browser (React)

    Alice->>ClientA: Submits post comment
    ClientA->>Server: POST /api/v1/posts/:id/comments
    Server->>DB: INSERT into post_comments
    DB-->>Server: 201 Created (id: c_123)
    Server->>RT: broadcast("post:p_456", "comment:created", payload)
    Server->>RT: broadcast("workspace:w_789", "notification:new", notifPayload)
    Server-->>ClientA: 201 Created (HTTP Response)
    RT-->>ClientA: "comment:created" event (Optimistic confirmation)
    RT-->>ClientB: "comment:created" event
    ClientB->>Bob: Renders new comment & notification badge
```

---

## 4. WebSocket Lifecycle, Reconnection & Heartbeats

### Heartbeat & Ping Interval
- The client WebSocket maintains a persistent ping/pong cycle with a **30-second heartbeat interval**.
- If no pong frame is received within 10 seconds, the socket enters the `DISCONNECTED` state.

### Reconnection Strategy
The client implements exponential backoff with randomized jitter to prevent "thundering herd" reconnection storms during network glitches or server restarts:

$$\text{Delay}(n) = \min(30000, 1000 \times 2^n) + \text{random}(0, 1000)\text{ ms}$$

Where $n$ is the consecutive reconnection attempt counter (capped at 5 attempts before notifying the user of degraded network connectivity).

---

## 5. Defensive Memory Leak Prevention on the Frontend

In complex Single Page Applications (SPAs) with rapid route transitions, unmanaged WebSocket subscriptions create severe memory leaks, duplicate event handlers, and phantom background state updates.

Rexora enforces strict lifecycle cleanup using custom React hooks:

### Hook Pattern: `useRealtime`
```typescript
// src/hooks/useRealtime.ts
export function useRealtime<T = unknown>(
  channelName: string,
  event: string,
  callback: (payload: T) => void
): void {
  const savedCallback = useRef(callback);
  savedCallback.current = callback;

  useEffect(() => {
    let isSubscribed = true;
    const client = getRealtimeClient();
    const channel = client.channel(channelName);

    channel
      .on('broadcast', { event }, (payload) => {
        if (isSubscribed) {
          savedCallback.current(payload.payload as T);
        }
      })
      .subscribe();

    return () => {
      isSubscribed = false;
      channel.unsubscribe();
      client.removeChannel(channel);
    };
  }, [channelName, event]);
}
```

### Key Safety Invariants:
1. **Dynamic Ref Wrapping:** `savedCallback.current = callback` prevents stale closure traps without triggering unneeded channel re-subscriptions when the parent component re-renders.
2. **Synchronous Teardown:** `channel.unsubscribe()` and `client.removeChannel(channel)` execute on component unmount, ensuring zero orphaned WebSocket listeners.
3. **Cancellation Flag:** `isSubscribed = false` guarantees that pending microtasks or in-flight async frames cannot mutate state on unmounted React components.

---

## 6. Realtime Event Taxonomy

The following event types are standardized across the platform:

| Channel Namespace | Event Key | Payload Schema | Action Triggered |
| :--- | :--- | :--- | :--- |
| `workspace:<id>` | `post:status_changed` | `{ postId, status, actorId, updatedAt }` | Updates post card in Calendar and Studio |
| `workspace:<id>` | `notification:new` | `{ id, type, title, body, link, createdAt }` | Increments notification drawer unread counter |
| `workspace:<id>` | `presence:state` | `{ userId, name, avatar, currentRoute, status }` | Updates top header `PresenceCluster` |
| `post:<id>` | `comment:created` | `{ id, postId, author, content, createdAt }` | Appends comment to `PostCommentThread` |
| `post:<id>` | `comment:deleted` | `{ id, postId }` | Removes comment from thread with slide transition |
| `chat:<id>` | `message:new` | `{ id, channelId, sender, content, createdAt }` | Appends message to active chat transcript |
