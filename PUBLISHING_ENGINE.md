# Rexora High-Reliability Publishing Engine & Queue Architecture

## 1. System Mission & Concurrency Guarantees

The **Rexora Publishing Engine** (`server/src/scheduler/publishingEngine.ts`) is the critical operational core responsible for dispatching scheduled posts to target social platforms at the exact scheduled second with zero duplicates, zero lost jobs, and full fault recovery.

### Hard Engineering Invariants
1. **At-Most-Once Network Execution:** No post payload may ever be submitted twice to the same social platform target under any network race condition.
2. **Atomic Worker Claim Mutex:** Horizontally scaled worker instances must never claim or process the same post concurrently.
3. **Multi-Target Resilience:** Failure on one platform (e.g. Instagram rate limit) must never abort dispatches to unaffected platforms (e.g. YouTube or Facebook).

---

## 2. Post Finite State Machine (FSM)

The publishing lifecycle is governed by an unyielding finite state machine:

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Creator drafts content
    DRAFT --> SCHEDULED : Scheduled with target accounts & timestamp
    DRAFT --> PUBLISHING : Immediate manual "Publish Now"
    SCHEDULED --> PUBLISHING : Worker atomically claims post (FOR UPDATE SKIP LOCKED)
    
    state PUBLISHING {
        [*] --> TransmittingMedia
        TransmittingMedia --> PollingContainerStatus
        PollingContainerStatus --> VerifyingPublication
    }

    PUBLISHING --> PUBLISHED : All targets succeeded
    PUBLISHING --> PARTIALLY_PUBLISHED : 1+ targets succeeded, 1+ failed terminally
    PUBLISHING --> SCHEDULED : Transient error & retry limit not exceeded (exponential backoff)
    PUBLISHING --> FAILED : Terminal error OR retry limit (3) exceeded
    
    PUBLISHED --> [*]
    PARTIALLY_PUBLISHED --> [*]
    FAILED --> [*]
```

### State Definitions
- `DRAFT`: Content is being authored or edited; no scheduling lock exists.
- `SCHEDULED`: Post is locked for publication at a specific `scheduled_at` timestamp.
- `PUBLISHING`: Leased by an active worker thread. Row is locked; manual edits are blocked.
- `PUBLISHED`: Verified published across 100% of selected targets with remote platform IDs stored.
- `PARTIALLY_PUBLISHED`: At least one target published successfully, but another failed permanently (e.g. YouTube published, Instagram account disconnected).
- `FAILED`: All targets failed, or non-retryable error encountered.

---

## 3. Atomic Row Claim Query: `FOR UPDATE SKIP LOCKED`

To eliminate distributed race conditions without requiring external Redis locks or Consul clusters, Rexora leverages PostgreSQL's native row-level concurrency primitives:

```sql
-- Atomic Claim Query
WITH claimable AS (
  SELECT id
  FROM posts
  WHERE status = 'SCHEDULED'
    AND scheduled_at <= NOW()
    AND (lease_expires_at IS NULL OR lease_expires_at < NOW())
  ORDER BY scheduled_at ASC
  LIMIT 10
  FOR UPDATE SKIP LOCKED
)
UPDATE posts
SET status = 'PUBLISHING',
    claimed_by_worker = $workerId,
    lease_expires_at = NOW() + INTERVAL '10 minutes',
    updated_at = NOW()
WHERE id IN (SELECT id FROM claimable)
RETURNING *;
```

### Why `SKIP LOCKED` Is Superior
- **Zero Lock Contention:** Rather than waiting on locked rows (which creates query stalls and connection pool exhaustion), workers skip locked rows and immediately grab the next available post batch.
- **ACID Transaction Bound:** The lock is held only for milliseconds during the status update and immediately releases the table lock, retaining only the row-level `lease_expires_at` timestamp.

---

## 4. Idempotency Key Generation

Before submitting any network request, Rexora computes a deterministic SHA-256 idempotency key:

$$\text{IdempotencyKey} = \text{SHA-256}\Big(\text{workspaceId} \,\|\, \text{postId} \,\|\, \text{platform} \,\|\, \text{targetAccountId} \,\|\, \text{scheduledTimestamp}\Big)$$

This key is:
1. Checked against previously executed dispatches in `post_dispatch_logs`.
2. Passed downstream to platforms supporting idempotency headers (e.g. Stripe/Meta client tokens).
3. Used to de-duplicate any incoming webhook verification events.

---

## 5. Multi-Target Dispatch & Partial Success Tracking

When a post targets multiple channels (e.g., YouTube + Instagram + Facebook):
1. **Parallel or Sequential Execution:** The engine executes dispatches per target.
2. **Granular Logging:** Each target's outcome is recorded in `post_dispatch_logs`:
   ```typescript
   interface TargetDispatchLog {
     targetAccountId: string;
     platform: 'youtube' | 'instagram' | 'facebook';
     status: 'SUCCESS' | 'FAILED';
     platformPostId?: string;
     publishedUrl?: string;
     errorMessage?: string;
     attemptNumber: number;
     dispatchedAt: string;
   }
   ```
3. **FSM State Resolution:**
   - If $\text{SuccessCount} = \text{TotalTargets} \rightarrow \textbf{PUBLISHED}$.
   - If $0 < \text{SuccessCount} < \text{TotalTargets} \rightarrow \textbf{PARTIALLY\_PUBLISHED}$.
   - If $\text{SuccessCount} = 0 \rightarrow \textbf{FAILED}$ or $\textbf{SCHEDULED}$ (for retry).

---

## 6. Manual "Publish Now" Endpoint

Users can bypass the queue and force immediate publication via:
- **Route:** `POST /api/v1/posts/:id/publish-now`
- **Behavior:** Verifies caller permissions (`editor` or `admin`), sets post to `PUBLISHING`, acquires an immediate worker lease, and triggers asynchronous publication directly.
