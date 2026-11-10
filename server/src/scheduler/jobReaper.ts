import { db } from '../database/repository.js';
import { logger } from '../utils/logger.js';
import { calculateBackoffSeconds } from '../integrations/core/integrationErrors.js';

export class JobReaper {
  private staleThresholdMs: number;

  constructor(staleThresholdMs = 10 * 60 * 1000) {
    this.staleThresholdMs = staleThresholdMs;
  }

  /**
   * Scans for posts stuck in PUBLISHING state past the timeout threshold.
   * Resets to SCHEDULED if retries remain, or marks FAILED if max retries exceeded.
   */
  public reapStalePublishingJobs(): { recoveredCount: number; failedCount: number } {
    const cutoffTime = Date.now() - this.staleThresholdMs;
    let recoveredCount = 0;
    let failedCount = 0;

    for (const post of db.posts) {
      if (post.status === 'PUBLISHING') {
        const lastUpdated = new Date(post.updatedAt).getTime();
        if (lastUpdated < cutoffTime) {
          const attempts = post.retryCount || 0;
          if (attempts < 3) {
            const delaySec = calculateBackoffSeconds(attempts + 1);
            post.status = 'SCHEDULED';
            post.retryCount = attempts + 1;
            post.scheduledAt = new Date(Date.now() + delaySec * 1000).toISOString();
            post.leaseExpiresAt = undefined;
            post.claimedByWorker = undefined;
            post.lastError = `Execution timed out in PUBLISHING state. Re-queued by reaper with ${delaySec}s backoff.`;
            post.updatedAt = new Date().toISOString();
            recoveredCount++;
            logger.warn('Reaped stale publishing post, reset to SCHEDULED with backoff', {
              postId: post.id,
              attempts: post.retryCount,
              nextScheduledAt: post.scheduledAt,
            });
          } else {
            post.status = 'FAILED';
            post.leaseExpiresAt = undefined;
            post.claimedByWorker = undefined;
            post.lastError = 'Publication failed: Timed out after 3 worker attempts without platform response.';
            post.updatedAt = new Date().toISOString();
            failedCount++;
            logger.error('Stale publishing post exceeded retry limit, marked FAILED', {
              postId: post.id,
            });
          }
        }
      }
    }

    return { recoveredCount, failedCount };
  }
}

export const jobReaper = new JobReaper();
