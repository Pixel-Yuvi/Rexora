# Rexora Background Jobs & Worker Daemon Architecture

## 1. Architecture Overview

Rexora executes asynchronous workloads—such as post dispatching, token refresh cycles, video transcoding status polling, and analytics ingestion—via autonomous, stateless background worker daemons (`server/src/scheduler/schedulerWorker.ts`).

The architecture scales horizontally across multiple container instances without requiring a centralized master coordinator.

```
┌────────────────────────────────────────────────────────┐
│               POSTGRESQL CLUSTER (SUPABASE)            │
│               posts table (status, lease)              │
└───────▲───────────────────────▲────────────────▲───────┘
        │                       │                │
   SKIP LOCKED             SKIP LOCKED      SKIP LOCKED
        │                       │                │
┌───────┴─────────┐   ┌─────────┴───────┐   ┌────┴────────────┐
│ Node Worker #1  │   │ Node Worker #2  │   │ Node Worker #3  │
│ (worker-srv-01) │   │ (worker-srv-02) │   │ (worker-srv-03) │
└─────────────────┘   └─────────────────┘   └─────────────────┘
```

---

## 2. Polling Lifecycle & Worker Heartbeat

### Execution Cycle Parameters
- **Polling Loop Interval:** `5,000 ms` (5 seconds).
- **Batch Processing Size:** Up to `10 posts` per tick per worker thread.
- **Worker Lease Duration:** `10 minutes` (`NOW() + INTERVAL '10 minutes'`).
- **Heartbeat Interval:** `30,000 ms` (30 seconds) while actively processing large video uploads.

### Processing Algorithm
```typescript
class SchedulerWorker {
  private isRunning = false;
  private timer: NodeJS.Timeout | null = null;
  private readonly workerId = `worker-${process.pid}-${os.hostname()}`;

  async tick(): Promise<void> {
    try {
      // 1. Atomically claim up to 10 due posts
      const claimedPosts = await publishingEngine.claimScheduledPosts(
        this.workerId,
        10
      );

      // 2. Process claimed posts concurrently
      await Promise.allSettled(
        claimedPosts.map((post) => publishingEngine.dispatchPost(post, this.workerId))
      );
    } catch (err) {
      logger.error('Worker tick error encountered', { error: err, workerId: this.workerId });
    }
  }
}
```

---

## 3. Horizontal Task Distribution

Because worker instances rely on `SELECT ... FOR UPDATE SKIP LOCKED` against the database, the system exhibits the following operational characteristics:
1. **Dynamic Scaling:** You can scale from 1 to 50 worker containers dynamically during peak posting hours (e.g., 09:00 AM – 11:00 AM EST) with zero configuration changes.
2. **Zero Split-Brain Risk:** PostgreSQL acts as the single source of truth; no two workers can claim the same record.
3. **Partition Isolation:** If worker instance #2 crashes mid-execution, worker #1 and worker #3 continue processing without interruption. The crashed job is safely recovered by the `JobReaper` after 10 minutes.

---

## 4. Graceful Shutdown Protocol (`SIGTERM` / `SIGINT`)

When container orchestrators (such as Kubernetes, Docker Swarm, or systemd) deploy updates or scale down instances, workers must terminate cleanly without abandoning in-flight uploads:

```mermaid
sequenceDiagram
    autonumber
    participant Kube as Orchestrator (K8s/Docker)
    participant Worker as Scheduler Worker Daemon
    participant DB as Database (Posts Table)

    Kube->>Worker: Sends SIGTERM signal
    Note over Worker: Sets isRunning = false (Stops claiming new jobs)
    Worker->>Worker: Awaits completion of in-flight active jobs (Max 30s timeout)
    alt All in-flight jobs finish within 30s
        Worker->>DB: Updates completed posts to PUBLISHED/FAILED
        Worker->>Kube: Exits cleanly with code 0
    else Timeout (30s exceeded)
        Worker->>DB: Releases lease (lease_expires_at = NOW())
        Worker->>Kube: Exits with code 0 (Allows other workers to claim)
    end
```

### Shutdown Handler Implementation
```typescript
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received: initiating graceful shutdown of scheduler worker');
  await schedulerWorker.stop();
  await db.destroy();
  process.exit(0);
});
```
