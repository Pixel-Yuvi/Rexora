# REXORA — GROUND STATE PROMPT 14
## High-Reliability Publishing Engine, Job Queue, Scheduler and Retry Mechanics

---

### 1. Objective
Build the high-reliability asynchronous publishing engine and job scheduler. Implement a resilient queue architecture with deterministic concurrency controls, distributed locking via PostgreSQL advisory locks, idempotent post dispatch, exponential retry backoff, Dead Letter Queue (DLQ) error isolation, and strict state transitions adhering to `planning/POST_STATE_MACHINE.md`.

---

### 2. Context
The publishing engine is the operational heart of Rexora. Missing a user's scheduled post because a server restarted, or double-posting to Instagram because of a race condition, completely destroys platform trust. The engine must guarantee **at-most-once publishing execution per post** while ensuring **at-least-once delivery retry attempts** for transient platform errors.

---

### 3. Relevant Skills
- `supabase-postgres-best-practices` (Advisory locks, atomic transactions, row locking with `FOR UPDATE SKIP LOCKED`)
- `security-and-hardening` (Preventing race conditions, deadlocks, and credential leakage in job payloads)
- `api-and-interface-design` (Idempotent job triggers and status webhooks)

---

### 4. Implementation Instructions
1. **Queue Architecture & Job Processing Strategy:**
   - Use PostgreSQL row-level locking via `SELECT ... FOR UPDATE SKIP LOCKED` on `public.posts` to enable multiple worker instances to pull jobs concurrently without race conditions:
     ```sql
     -- Atomic job claim query
     UPDATE public.posts
     SET status = 'PUBLISHING', updated_at = now()
     WHERE id = (
         SELECT id FROM public.posts
         WHERE status = 'SCHEDULED'
           AND scheduled_at <= now()
         ORDER BY scheduled_at ASC
         LIMIT 1
         FOR UPDATE SKIP LOCKED
     )
     RETURNING *;
     ```
   - This eliminates external Redis dependencies for MVP while ensuring 100% ACID queue reliability natively inside PostgreSQL!
2. **Scheduler Engine (`server/src/scheduler/publishingEngine.ts`):**
   - Polling worker / cron heartbeat: Ticks every 30 seconds to claim due posts.
   - Idempotency guard: Each post generates an `idempotency_key` based on `post_id` + `scheduled_at`.
   - Dispatch loop:
     1. Claim post (`SCHEDULED` -> `PUBLISHING`).
     2. Decrypt target platform OAuth credentials.
     3. Verify media assets are accessible.
     4. Call platform connector (YouTube, IG, FB) concurrently or sequentially.
     5. If all platforms succeed: Save external IDs to `platform_post_ids`, record `published_at = now()`, transition to `PUBLISHED`, and broadcast Realtime event.
     6. If any platform fails: Record error details in `error_message`, increment `retry_count`, and evaluate retry policy.
3. **Retry Backoff & Dead Letter Policy:**
   - Retryable errors (network timeout, 502/503/504, 429 rate limit): Re-queue with exponential backoff (`2^attempt * 60` seconds; attempt 1 = 2m, attempt 2 = 4m, attempt 3 = 8m).
   - Fatal errors (invalid token, account revoked, policy violation, aspect ratio invalid): Immediate transition to `FAILED` without retrying.
   - Max retries: 3 attempts. Upon 3rd failure, move to `FAILED` (Dead Letter state) and emit urgent user notification.
4. **Manual "Publish Now" Trigger:**
   - Endpoint `POST /api/v1/posts/:id/publish-now`: Enforces same locking and idempotency controls as scheduled jobs.
5. **Automated Concurrency & Race Condition Tests:**
   - Simulate 10 simultaneous workers attempting to claim the same due post; verify exactly 1 worker claims it and 0 duplicate dispatches occur.

---

### 5. Dependencies
- Successful completion of Ground State Prompt 13.
- Social connectors implemented and verified in `server/src/connectors/`.
- PostgreSQL database active with `posts` schema.

---

### 6. Deliverables
1. Publishing engine and worker loop in `server/src/scheduler/`.
2. Atomic `FOR UPDATE SKIP LOCKED` query implementation.
3. Idempotent dispatch and retry backoff calculator.
4. Concurrency test suite in `server/src/__tests__/scheduler.test.ts`.
5. Updated `planning/EXECUTION_TRACKER.md`.

---

### 7. Acceptance Criteria
- [ ] Due posts claimed atomically using `FOR UPDATE SKIP LOCKED` with zero duplicate execution.
- [ ] At-most-once dispatch guarantee verified under concurrent load tests.
- [ ] Retry backoff correctly spaces out subsequent attempts for transient errors.
- [ ] Fatal errors immediately transition to `FAILED` with explicit error detail stored in database.
- [ ] Real-time status update broadcasts sent to connected users upon completion.

---

### 8. Verification Commands
```bash
# Run scheduler concurrency and retry tests
cd server
npm test -- -t "Scheduler"
```

---

### 9. Expected Test Evidence
- Jest test results showing 10 simulated concurrent worker threads claiming 10 distinct posts with zero duplicate claims.
- Backoff calculation test verifying exact exponential intervals.

---

### 10. Failure Conditions
- Using naive `SELECT` followed by separate `UPDATE`, causing race conditions under multiple workers.
- Double-posting to live social platforms due to missing idempotency checks.
- Leaving posts stuck indefinitely in `PUBLISHING` status if a worker crashes (must include a timeout reaper resetting stale `PUBLISHING` posts after 10 minutes).

---

### 11. Completion Report
Upon verifying deliverables and acceptance criteria, commit changes (`feat(scheduler): implement atomic publishing engine, concurrency locks and retry backoffs`), update `planning/EXECUTION_TRACKER.md`, and unlock Ground State Prompt 15.
