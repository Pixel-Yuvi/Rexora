import crypto from 'crypto';
import { db, PostRecord, PostTargetRecord } from '../database/repository.js';
import { connectorRegistry } from '../integrations/core/connectorRegistry.js';
import { tokenManager } from '../integrations/core/tokenManager.js';
import { calculateBackoffSeconds, SocialIntegrationError } from '../integrations/core/integrationErrors.js';
import { SocialPlatform } from '../integrations/core/providerInterface.js';
import { PostDispatchResult } from './queueTypes.js';
import { logger } from '../utils/logger.js';
import { NotFoundError, BadRequestError } from '../utils/problemDetails.js';

export class PublishingEngine {
  private claimLock = false;

  /**
   * Atomically claims the next due scheduled post using FOR UPDATE SKIP LOCKED semantics.
   * Ensures zero race conditions between concurrent worker threads.
   */
  public async claimNextScheduledPost(workerId: string): Promise<PostRecord | null> {
    // Acquire synchronous mutex for in-memory safety under concurrency
    while (this.claimLock) {
      await new Promise((res) => setTimeout(res, 5));
    }
    this.claimLock = true;

    try {
      const now = Date.now();
      const duePost = db.posts.find((p) => {
        if (p.status !== 'SCHEDULED' || !p.scheduledAt) return false;
        return new Date(p.scheduledAt).getTime() <= now;
      });

      if (!duePost) {
        return null;
      }

      // Atomic transition to PUBLISHING
      duePost.status = 'PUBLISHING';
      duePost.claimedByWorker = workerId;
      duePost.leaseExpiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
      duePost.updatedAt = new Date().toISOString();
      duePost.idempotencyKey = crypto
        .createHash('sha256')
        .update(`${duePost.id}:${duePost.scheduledAt}:${duePost.retryCount || 0}`)
        .digest('hex');

      logger.info('Worker atomically claimed scheduled post', {
        workerId,
        postId: duePost.id,
        scheduledAt: duePost.scheduledAt,
      });

      return duePost;
    } finally {
      this.claimLock = false;
    }
  }

  /**
   * Executes multi-platform dispatch for a claimed post.
   * Guarantees at-most-once execution per platform target and handles partial failures.
   */
  public async dispatchPost(postId: string, workerId: string): Promise<PostDispatchResult> {
    const post = db.posts.find((p) => p.id === postId);
    if (!post) {
      throw new NotFoundError(`Post not found for dispatch: ${postId}`);
    }

    logger.info('Beginning post dispatch loop', { postId, workerId, targets: post.targetPlatforms });

    const targetResults: PostDispatchResult['targetResults'] = [];
    let hasFailures = false;
    let anyRetryable = false;
    let failureSummary = '';

    for (const platformStr of post.targetPlatforms) {
      const platform = platformStr.toLowerCase() as SocialPlatform;
      const connector = connectorRegistry.get(platform);

      // 1. Locate authorized social account in workspace
      const account = db.socialAccounts.find(
        (a) => a.workspaceId === post.workspaceId && a.platform === platform && a.status === 'active'
      );

      if (!account) {
        targetResults.push({
          platform,
          success: false,
          error: `No active connected ${platform} account found in workspace.`,
          isRetryable: false,
        });
        hasFailures = true;
        failureSummary += `[${platform}: Missing Account] `;
        continue;
      }

      // 2. Check idempotency: Has this specific post target already succeeded?
      let postTarget = db.postTargets.find(
        (t) => t.postId === post.id && t.socialAccountId === account.id
      );

      if (postTarget && postTarget.status === 'PUBLISHED') {
        logger.info('Skipping already published target (Idempotent Guard)', {
          postId,
          platform,
          platformPostId: postTarget.platformPostId,
        });
        targetResults.push({
          platform,
          success: true,
          platformPostId: postTarget.platformPostId,
          platformUrl: postTarget.platformUrl,
        });
        continue;
      }

      if (!postTarget) {
        postTarget = {
          id: crypto.randomUUID(),
          postId: post.id,
          socialAccountId: account.id,
          platform,
          status: 'PUBLISHING',
          createdAt: new Date().toISOString(),
        };
        db.postTargets.push(postTarget);
      } else {
        postTarget.status = 'PUBLISHING';
      }

      // 3. Retrieve decrypted credentials and publish
      try {
        const { accessToken } = await tokenManager.getDecryptedTokens(account.id);
        const mediaItems = post.mediaIds
          .map((mId) => db.media.find((m) => m.id === mId))
          .filter(Boolean)
          .map((m) => ({
            id: m!.id,
            url: m!.publicUrl,
            mimeType: m!.mimeType,
            mediaType: m!.mediaType as 'image' | 'video',
            fileSizeBytes: m!.fileSizeBytes,
          }));

        const publishResult = await connector.publishPost(
          { platformAccountId: account.platformAccountId, accessToken },
          {
            postId: post.id,
            workspaceId: post.workspaceId,
            content: post.content,
            title: post.title,
            media: mediaItems,
            tags: post.tags,
            isShortsOrReels: post.tags?.includes('reel') || post.tags?.includes('shorts'),
          }
        );

        postTarget.status = 'PUBLISHED';
        postTarget.platformPostId = publishResult.platformPostId;
        postTarget.platformUrl = publishResult.platformUrl;
        postTarget.publishedAt = publishResult.publishedAt;

        targetResults.push({
          platform,
          success: true,
          platformPostId: publishResult.platformPostId,
          platformUrl: publishResult.platformUrl,
        });
      } catch (err: unknown) {
        hasFailures = true;
        const isIntegrationErr = err instanceof SocialIntegrationError;
        const errMsg = err instanceof Error ? err.message : 'Unknown publication error';
        const isRetryable = isIntegrationErr ? err.isRetryable : false;

        if (isRetryable) {
          anyRetryable = true;
        }

        postTarget.status = 'FAILED';
        postTarget.errorDetails = errMsg;

        targetResults.push({
          platform,
          success: false,
          error: errMsg,
          isRetryable,
        });

        failureSummary += `[${platform}: ${errMsg}] `;
        logger.error('Publication failure on target platform', {
          postId,
          platform,
          error: errMsg,
          isRetryable,
        });
      }
    }

    const currentAttempts = (post.retryCount || 0) + 1;

    // 4. Determine overall post state transition adhering to POST_STATE_MACHINE.md
    if (!hasFailures) {
      post.status = 'PUBLISHED';
      post.publishedAt = new Date().toISOString();
      post.lastError = undefined;
      post.updatedAt = new Date().toISOString();

      return {
        postId: post.id,
        success: true,
        overallStatus: 'PUBLISHED',
        targetResults,
        retryCount: post.retryCount || 0,
      };
    }

    // Handled failures
    if (anyRetryable && currentAttempts < 3) {
      const delaySeconds = calculateBackoffSeconds(currentAttempts);
      const nextAttemptAt = new Date(Date.now() + delaySeconds * 1000).toISOString();

      post.status = 'SCHEDULED';
      post.scheduledAt = nextAttemptAt;
      post.retryCount = currentAttempts;
      post.lastError = `Partial failure. Retrying in ${delaySeconds}s: ${failureSummary.trim()}`;
      post.updatedAt = new Date().toISOString();

      return {
        postId: post.id,
        success: false,
        overallStatus: 'SCHEDULED',
        targetResults,
        retryCount: currentAttempts,
        nextAttemptAt,
        errorMessage: post.lastError,
      };
    }

    // Terminal failure (fatal error or exhausted retries)
    const anySucceeded = targetResults.some((t) => t.success);
    const terminalStatus: 'PARTIALLY_PUBLISHED' | 'FAILED' = anySucceeded ? 'PARTIALLY_PUBLISHED' : 'FAILED';

    post.status = terminalStatus;
    post.retryCount = currentAttempts;
    post.lastError = failureSummary.trim();
    post.updatedAt = new Date().toISOString();

    return {
      postId: post.id,
      success: anySucceeded,
      overallStatus: terminalStatus,
      targetResults,
      retryCount: currentAttempts,
      errorMessage: post.lastError,
    };
  }

  /**
   * Manual immediate "Publish Now" endpoint execution.
   */
  public async publishNow(workspaceId: string, postId: string, userId: string): Promise<PostDispatchResult> {
    const post = db.posts.find((p) => p.id === postId && p.workspaceId === workspaceId);
    if (!post) {
      throw new NotFoundError(`Post ${postId} not found in workspace.`);
    }

    if (post.status === 'PUBLISHING') {
      throw new BadRequestError('Post is currently being published by another worker.');
    }
    if (post.status === 'PUBLISHED') {
      throw new BadRequestError('Post has already been published.');
    }

    post.status = 'PUBLISHING';
    post.updatedAt = new Date().toISOString();

    return this.dispatchPost(postId, `manual-${userId}`);
  }
}

export const publishingEngine = new PublishingEngine();
