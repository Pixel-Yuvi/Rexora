# Rexora Job Recovery, Dead Letter Policy & Self-Healing Architecture

## 1. Failure Modes & Self-Healing Imperative

In production distributed systems, background publishing operations face diverse failure modes:
1. **Worker Container Death:** Out-of-memory (OOM) kills, spot instance terminations, or network socket dropouts mid-upload.
2. **Third-Party Rate Limiting:** Downstream API returns HTTP 429 Too Many Requests or Meta API request limit reached.
3. **Transient Network Partitions:** DNS resolution timeouts, gateway errors (502/504), or SSL handshake stalls.
4. **Permanent Authorization Revocation:** User disconnects their social account or changes passwords.

Rexora incorporates a multi-tiered **Job Recovery & Self-Healing Engine** (`server/src/scheduler/jobReaper.ts`) to ensure no job is lost or permanently stuck.

---

## 2. Stale Lease Reaper Daemon (`JobReaper`)

When a worker claims a post, it sets `status = 'PUBLISHING'` and grants itself a **10-minute lease** (`lease_expires_at = NOW() + INTERVAL '10 minutes'`).
If a worker crashes, the row remains in `PUBLISHING` status, invisible to normal claim queries.

### Reaper Detection Query
The `JobReaper` runs as a background cron daemon every **2 minutes**:

```sql
-- Identify and recover orphaned publishing leases
SELECT id, retry_count, max_retries, scheduled_at
FROM posts
WHERE status = 'PUBLISHING'
  AND lease_expires_at < NOW();
```

### Self-Healing Decision Tree:
```mermaid
flowchart TD
    A["JobReaper checks posts: status = 'PUBLISHING' AND lease_expires_at < NOW()"] --> B{"retry_count < max_retries (3)?"}
    B -- Yes --> C["Increment retry_count (+1)"]
    C --> D["Calculate jittered backoff: t = random(1, min(300, 2 * 2^attempt))"]
    D --> E["Update post: status = 'SCHEDULED', scheduled_at = NOW() + t, lease = NULL"]
    E --> F["Log WARN: Job orphaned and automatically rescheduled"]
    B -- No --> G["Update post: status = 'FAILED', failure_reason = 'Stuck lease exceeded max retries'"]
    G --> H["Move to Dead Letter Queue (DLQ) & broadcast critical alert"]
```

---

## 3. Exponential Backoff with Full Jitter

When a publishing attempt fails due to a retryable error (e.g., HTTP 429, 500, or network timeout), the engine reschedules the post using **Full Jitter Exponential Backoff**:

$$t_{\text{backoff}} = \text{random}\left(1, \, \min(300, \, 2 \times 2^{\text{attempt}})\right)\text{ seconds}$$

### Why Full Jitter Prevents Thundering Herds
Without jitter, multiple jobs hitting rate limits at the same instant all wake up at identical intervals (e.g. exactly 4s, then 8s, then 16s), crashing back into the downstream platform simultaneously.
Full jitter spreads out re-attempts evenly across the entire backoff window, maximizing recovery probability.

| Attempt Number | Base Exponential | Min Delay | Max Delay | Average Wait |
| :--- | :--- | :--- | :--- | :--- |
| **Attempt 1** | $2 \times 2^1 = 4\text{s}$ | 1s | 4s | 2.5s |
| **Attempt 2** | $2 \times 2^2 = 8\text{s}$ | 1s | 8s | 4.5s |
| **Attempt 3** | $2 \times 2^3 = 16\text{s}$ | 1s | 16s | 8.5s |
| **Attempt 4+ (Max)** | $\min(300, 2 \times 2^4) = 32\text{s}$ | 1s | 32s | 16.5s |

---

## 4. Dead Letter Queue (DLQ) & Terminal Failure Policy

Posts that fail **3 consecutive attempts** are permanently routed to the **Dead Letter Queue (DLQ)**:
1. **FSM Transition:** Post status is atomically updated to `FAILED`.
2. **Error Record:** Detailed diagnostic information is written to `posts.last_error`:
   ```json
   {
     "code": "RATE_LIMITED",
     "message": "Instagram Graph API rate limit exceeded (50 publishes / 24h).",
     "failedTarget": "ig_178414000000001",
     "attempts": 3,
     "failedAt": "2026-11-10T08:49:07.635Z"
   }
   ```
3. **Workspace In-App Notification:** A high-priority notification (`type: "PUBLISH_FAILED"`) is delivered to all workspace editors with a direct link to inspect the failure.

---

## 5. Manual Operator Remediation Endpoint

Once an operator fixes the underlying issue (e.g., reconnects an expired social token or shortens caption text), they can trigger immediate reprocessing without waiting:

- **Endpoint:** `POST /api/v1/posts/:id/publish-now`
- **Controller Action:**
  ```typescript
  // Resets retry count, clears lease, and immediately invokes publishingEngine
  await db('posts').where({ id }).update({
    status: 'PUBLISHING',
    retry_count: 0,
    lease_expires_at: new Date(Date.now() + 10 * 60 * 1000)
  });
  publishingEngine.dispatchPost(post, 'manual-override');
  ```
