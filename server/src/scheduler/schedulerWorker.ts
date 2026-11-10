import { publishingEngine } from './publishingEngine.js';
import { jobReaper } from './jobReaper.js';
import { logger } from '../utils/logger.js';

export class SchedulerWorker {
  private timer: NodeJS.Timeout | null = null;
  private isRunning = false;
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
    try {
      // 1. First reap any stuck jobs (> 10 minutes)
      jobReaper.reapStalePublishingJobs();

      // 2. Claim and dispatch due scheduled posts
      let claimedCount = 0;
      let claimedPost = await publishingEngine.claimNextScheduledPost(this.workerId);

      while (claimedPost) {
        claimedCount++;
        await publishingEngine.dispatchPost(claimedPost.id, this.workerId);
        // Continue pulling if more due posts exist
        claimedPost = await publishingEngine.claimNextScheduledPost(this.workerId);
      }

      return claimedCount;
    } catch (err) {
      logger.error('Error occurred during scheduler tick', { err });
      return 0;
    }
  }
}

export const schedulerWorker = new SchedulerWorker();
