import type { Config } from '@netlify/functions';
import { env, isSupabaseConfigured } from '../../server/src/config/env.js';
import { jobReaper } from '../../server/src/scheduler/jobReaper.js';
import { publishingEngine } from '../../server/src/scheduler/publishingEngine.js';
import { logger } from '../../server/src/utils/logger.js';

/**
 * Netlify Scheduled Function (runs every 5 minutes UTC).
 * Reaps stale publishing leases and atomically claims & dispatches due posts via Supabase RPC.
 */
export default async function handler(request: Request) {
  const workerId = `netlify-cron-${Date.now()}`;
  logger.info('Netlify scheduled cron worker tick initiated', {
    workerId,
    timestamp: new Date().toISOString(),
    url: request.url,
  });

  if ((env.NODE_ENV === 'production' || process.env.NETLIFY === 'true') && !isSupabaseConfigured()) {
    logger.error('Scheduler misconfigured: Supabase credentials missing in production runtime', { workerId });
    return new Response(
      JSON.stringify({
        success: false,
        workerId,
        errorCode: 'SCHEDULER_DATABASE_UNCONFIGURED',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    // 1. Reap orphaned publishing leases (>10m) before claiming fresh due posts
    const reaperResult = await jobReaper.reapStalePublishingJobsAsync();

    // 2. Atomically claim up to 5 due posts via SQL RPC (FOR UPDATE SKIP LOCKED)
    const claimedPosts = await publishingEngine.claimScheduledPosts(workerId, 5, 120);

    // 3. Dispatch claimed posts concurrently, passing each claimed snapshot cleanly
    const settled = await Promise.allSettled(
      claimedPosts.map((post) => publishingEngine.dispatchPost(post.id, workerId, { claimedPost: post }))
    );

    const outcomes = settled.map((res, idx) => {
      const postId = claimedPosts[idx]?.id;
      if (res.status === 'fulfilled') {
        return { postId, status: res.value.overallStatus, success: res.value.success };
      }
      return {
        postId,
        status: 'ERROR',
        success: false,
        error: res.reason instanceof Error ? res.reason.message : String(res.reason),
      };
    });

    const hasInfrastructureErrors = settled.some((res) => res.status === 'rejected');

    return new Response(
      JSON.stringify({
        success: !hasInfrastructureErrors,
        workerId,
        reaper: reaperResult,
        claimedCount: claimedPosts.length,
        dispatchedCount: outcomes.filter((o) => o.status === 'PUBLISHED').length,
        outcomes,
        executedAt: new Date().toISOString(),
      }),
      {
        status: hasInfrastructureErrors ? 500 : 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    logger.error('Netlify scheduled cron worker error', { workerId, error });
    return new Response(
      JSON.stringify({
        success: false,
        workerId,
        errorCode: 'SCHEDULER_EXECUTION_FAILED',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

// Scheduled cron expression: runs every 5 minutes (UTC)
export const config: Config = {
  schedule: '*/5 * * * *',
};
