import { publishingEngine } from './publishingEngine.js';
import { jobReaper } from './jobReaper.js';
import { logger } from '../utils/logger.js';

export class SchedulerWorker {
  private timer: NodeJS.Timeout | null = null;
  private isRunning = false;
  private isTicking = false;
  private workerId: string;
  private intervalMs: number;

  constructor(intervalMs = 30000) {
    this.intervalMs = intervalMs;
    this.workerId = `worker-${process.pid}-${Math.random().toString(36).slice(2, 8)}`;
  }

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    logger.info('Starting publishing scheduler daemon', {
      workerId: this.workerId,
      intervalMs: this.intervalMs,
    });

    this.timer = setInterval(async () => {
      await this.tick();
    }, this.intervalMs);
  }

  public stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isRunning = false;
    logger.info('Publishing scheduler daemon stopped', { workerId: this.workerId });
  }

  public async tick(): Promise<number> {
    if (this.isTicking) return 0;
    this.isTicking = true;
    try {
      // 1. First reap any stuck jobs (> 10 minutes)
      await jobReaper.reapStalePublishingJobsAsync();

      // 2. Claim and dispatch due scheduled posts safely per post
      let claimedCount = 0;
      const claimedBatch = await publishingEngine.claimScheduledPosts(this.workerId, 5, 120);

      for (const post of claimedBatch) {
        claimedCount++;
        try {
          await publishingEngine.dispatchPost(post.id, this.workerId, { claimedPost: post });
        } catch (postErr) {
          logger.error('Error dispatching claimed scheduled post', {
            postId: post.id,
            err: postErr,
          });
        }
      }

      return claimedCount;
    } catch (err) {
      logger.error('Error occurred during scheduler tick', { err });
      return 0;
    } finally {
      this.isTicking = false;
    }
  }
}

export const schedulerWorker = new SchedulerWorker();
