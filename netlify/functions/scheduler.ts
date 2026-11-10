import type { Config } from '@netlify/functions';
import { jobReaper } from '../../server/src/scheduler/jobReaper.js';
import { publishingEngine } from '../../server/src/scheduler/publishingEngine.js';
import { logger } from '../../server/src/utils/logger.js';

/**
 * Netlify Scheduled Background Function
 * Periodically reaps orphaned publishing leases and processes scheduled jobs.
 */
export default async function handler(request: Request) {
  logger.info('Netlify scheduled cron worker tick initiated', {
    timestamp: new Date().toISOString(),
    url: request.url,
  });

  try {
    // 1. Run stale lease reaper to self-heal orphaned worker jobs
    const reaperResult = jobReaper.reapStalePublishingJobs();

    // 2. Claim up to 5 due posts atomically
    const claimedPosts = await publishingEngine.claimScheduledPosts('netlify-cron-worker', 5);

    // 3. Dispatch claimed posts concurrently
    const dispatchResults = await Promise.allSettled(
      claimedPosts.map((post) => publishingEngine.dispatchPost(post.id, 'netlify-cron-worker'))
    );

    return new Response(
      JSON.stringify({
        success: true,
        reaper: reaperResult,
        claimedCount: claimedPosts.length,
        dispatchedCount: dispatchResults.length,
        executedAt: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    logger.error('Netlify scheduled cron worker error', { error });
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : String(error),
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
