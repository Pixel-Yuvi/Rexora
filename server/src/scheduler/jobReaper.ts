import { db } from '../database/repository.js';
import { env, isSupabaseConfigured } from '../config/env.js';
import { getSupabaseAdmin } from '../integrations/supabase.js';
import { logger } from '../utils/logger.js';
import { calculateBackoffSeconds } from '../integrations/core/integrationErrors.js';

export interface ReaperSupabaseLike {
  from: (table: string) => any;
}

export interface ReaperResult {
  recoveredCount: number;
  failedCount: number;
}

export class JobReaper {
  private staleThresholdMs: number;

  constructor(staleThresholdMs = 10 * 60 * 1000) {
    this.staleThresholdMs = staleThresholdMs;
  }

  /**
   * Synchronous in-memory reaper kept for legacy/sandbox tests.
   */
  public reapStalePublishingJobs(): ReaperResult {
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
            post.lastError =
              'Publication failed: Timed out after 3 worker attempts without platform response.';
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

  /**
   * Durable Postgres reaper for PRODUCTION serverless/cron ticks; falls back cleanly to
   * in-memory sandbox when Supabase is not configured.
   */
  public async reapStalePublishingJobsAsync(
    supabaseClient?: ReaperSupabaseLike,
  ): Promise<ReaperResult> {
    const useSupabase = Boolean(supabaseClient) || isSupabaseConfigured();
    if (!useSupabase) {
      return this.reapStalePublishingJobs();
    }

    if (
      !supabaseClient &&
      (!env.SUPABASE_SERVICE_ROLE_KEY ||
        env.SUPABASE_SERVICE_ROLE_KEY === 'mock-service-role-key-development')
    ) {
      throw new Error(
        'Invalid scheduler configuration: SUPABASE_SERVICE_ROLE_KEY is required to reap Supabase jobs.',
      );
    }

    const client = supabaseClient || getSupabaseAdmin();
    const nowIso = new Date().toISOString();
    const cutoffIso = new Date(Date.now() - this.staleThresholdMs).toISOString();
    const { data: stuckRows, error } = await client
      .from('posts')
      .select('id, retry_count, max_retries, lease_expires_at, updated_at')
      .eq('status', 'PUBLISHING')
      .lt('updated_at', cutoffIso);

    if (error) {
      throw new Error(
        `Failed to query stale publishing jobs: ${error.message || JSON.stringify(error)}`,
      );
    }

    let recoveredCount = 0;
    let failedCount = 0;

    for (const row of (stuckRows || []) as Array<{
      id: string;
      retry_count?: number;
      max_retries?: number;
      lease_expires_at?: string | null;
    }>) {
      // If active lease exists and is still in the future, never steal from an active worker
      if (row.lease_expires_at && new Date(row.lease_expires_at).getTime() > Date.now()) {
        continue;
      }
      const nextAttempt = (row.retry_count ?? 0) + 1;
      const maxRetries = row.max_retries ?? 3;

      if (nextAttempt < maxRetries) {
        const delaySec = calculateBackoffSeconds(nextAttempt);
        const nextIso = new Date(Date.now() + delaySec * 1000).toISOString();
        const { error: updErr } = await client
          .from('posts')
          .update({
            status: 'SCHEDULED',
            retry_count: nextAttempt,
            scheduled_at: nextIso,
            lease_expires_at: null,
            claimed_by_worker: null,
            error_message: `Execution timed out in PUBLISHING state. Re-queued by reaper with ${delaySec}s backoff.`,
            updated_at: nowIso,
          })
          .eq('id', row.id)
          .eq('status', 'PUBLISHING');
        if (updErr) {
          throw new Error(`Failed to recover stale post ${row.id}: ${updErr.message}`);
        }
        recoveredCount++;
      } else {
        const { error: failErr } = await client
          .from('posts')
          .update({
            status: 'FAILED',
            retry_count: nextAttempt,
            lease_expires_at: null,
            claimed_by_worker: null,
            error_message: `Publication failed: Timed out after ${maxRetries} worker attempts without platform response.`,
            updated_at: nowIso,
          })
          .eq('id', row.id)
          .eq('status', 'PUBLISHING');
        if (failErr) {
          throw new Error(`Failed to mark timed-out post ${row.id} FAILED: ${failErr.message}`);
        }
        failedCount++;
      }
    }

    return { recoveredCount, failedCount };
  }
}

export const jobReaper = new JobReaper();
