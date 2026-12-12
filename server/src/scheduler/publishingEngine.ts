import crypto from 'crypto';
import { db, PostRecord } from '../database/repository.js';
import { env, isSupabaseConfigured } from '../config/env.js';
import { getSupabaseAdmin } from '../integrations/supabase.js';
import { connectorRegistry } from '../integrations/core/connectorRegistry.js';
import { tokenManager } from '../integrations/core/tokenManager.js';
import {
  calculateBackoffSeconds,
  SocialIntegrationError,
} from '../integrations/core/integrationErrors.js';
import { SocialPlatform } from '../integrations/core/providerInterface.js';
import { PostDispatchResult } from './queueTypes.js';
import { logger } from '../utils/logger.js';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/problemDetails.js';

export interface SchedulerSupabaseClient {
  rpc: (
    fn: string,
    params?: Record<string, unknown>,
  ) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
  from: (table: string) => any;
}

export interface ClaimOptions {
  supabaseClient?: SchedulerSupabaseClient;
}

interface SqlPostRow {
  id: string;
  workspace_id: string;
  author_id: string;
  title?: string | null;
  content: string;
  status: PostRecord['status'];
  scheduled_at?: string | null;
  published_at?: string | null;
  target_platforms?: string[] | null;
  media_ids?: string[] | null;
  tags?: string[] | null;
  retry_count?: number | null;
  max_retries?: number | null;
  error_message?: string | null;
  claimed_by_worker?: string | null;
  lease_expires_at?: string | null;
  created_at: string;
  updated_at: string;
}

function mapSqlPostRow(row: SqlPostRow): PostRecord {
  const scheduledAt = row.scheduled_at || row.created_at;
  const retryCount = row.retry_count ?? 0;
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    authorId: row.author_id,
    title: row.title || 'Scheduled Campaign Post',
    content: row.content,
    status: row.status,
    scheduledAt: row.scheduled_at || undefined,
    publishedAt: row.published_at || undefined,
    targetPlatforms: row.target_platforms || [],
    mediaIds: row.media_ids || [],
    tags: row.tags || [],
    retryCount,
    maxRetries: row.max_retries ?? 3,
    lastError: row.error_message || undefined,
    claimedByWorker: row.claimed_by_worker || undefined,
    leaseExpiresAt: row.lease_expires_at || undefined,
    idempotencyKey: crypto
      .createHash('sha256')
      .update(`${row.id}:${scheduledAt}:${retryCount}`)
      .digest('hex'),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class PublishingEngine {
  private claimLock = false;

  private getDurableClient(override?: SchedulerSupabaseClient): SchedulerSupabaseClient | null {
    if (override) return override;
    if (!isSupabaseConfigured()) return null;
    if (
      !env.SUPABASE_SERVICE_ROLE_KEY ||
      env.SUPABASE_SERVICE_ROLE_KEY === 'mock-service-role-key-development'
    ) {
      throw new Error(
        'Invalid scheduler configuration: SUPABASE_SERVICE_ROLE_KEY must be set when Supabase is configured.',
      );
    }
    return getSupabaseAdmin();
  }

  /**
   * Atomically claims up to `batchSize` due scheduled posts.
   * Uses Postgres `claim_next_scheduled_posts` RPC (FOR UPDATE SKIP LOCKED) in production,
   * and an atomic mutex-guarded scan over in-memory store in sandbox/test mode.
   */
  public async claimScheduledPosts(
    workerId: string,
    batchSize = 5,
    leaseSeconds = 120,
    options?: ClaimOptions,
  ): Promise<PostRecord[]> {
    if (!workerId || !workerId.trim()) {
      throw new BadRequestError('Invalid scheduler configuration: workerId is required.');
    }
    const safeBatch = Math.min(Math.max(Math.floor(batchSize), 1), 25);
    const safeLease = Math.min(Math.max(Math.floor(leaseSeconds), 30), 900);

    const supabase = this.getDurableClient(options?.supabaseClient);
    if (supabase) {
      const { data, error } = await supabase.rpc('claim_next_scheduled_posts', {
        p_worker_id: workerId.trim(),
        p_batch_size: safeBatch,
        p_lease_seconds: safeLease,
      });

      if (error) {
        logger.error('Failed to claim scheduled posts via Supabase RPC', {
          workerId,
          error: error.message,
        });
        throw new Error(`Scheduler database failure: ${error.message}`);
      }

      const rows = Array.isArray(data) ? (data as SqlPostRow[]) : [];
      return rows.map(mapSqlPostRow);
    }

    // Fallback atomic claim for local sandbox & unit tests when Supabase is not configured
    while (this.claimLock) {
      await new Promise((res) => setTimeout(res, 5));
    }
    this.claimLock = true;

    try {
      const now = Date.now();
      const claimed: PostRecord[] = [];

      for (const p of db.posts) {
        if (claimed.length >= safeBatch) break;
        if (p.status !== 'SCHEDULED' || !p.scheduledAt) continue;
        const schedMs = new Date(p.scheduledAt).getTime();
        if (Number.isNaN(schedMs) || schedMs > now) continue;
        if (p.leaseExpiresAt && new Date(p.leaseExpiresAt).getTime() > now) continue;

        p.status = 'PUBLISHING';
        p.claimedByWorker = workerId.trim();
        p.leaseExpiresAt = new Date(now + safeLease * 1000).toISOString();
        p.updatedAt = new Date(now).toISOString();
        p.idempotencyKey = crypto
          .createHash('sha256')
          .update(`${p.id}:${p.scheduledAt}:${p.retryCount || 0}`)
          .digest('hex');

        logger.info('Worker atomically claimed scheduled post', {
          workerId,
          postId: p.id,
          scheduledAt: p.scheduledAt,
        });
        claimed.push(p);
      }

      return claimed;
    } finally {
      this.claimLock = false;
    }
  }

  /**
   * Claims a single next due scheduled post (used by local SchedulerWorker daemon & tests).
   */
  public async claimNextScheduledPost(
    workerId: string,
    options?: ClaimOptions,
  ): Promise<PostRecord | null> {
    const claimed = await this.claimScheduledPosts(workerId, 1, 600, options);
    return claimed[0] ?? null;
  }

  /**
   * Executes multi-platform dispatch for a claimed post.
   * Guarantees per-target idempotency, token refresh checks, bounded retries, and durable outcome persistence.
   */
  public async dispatchPost(
    postId: string,
    workerId: string,
    options?: ClaimOptions & { claimedPost?: PostRecord },
  ): Promise<PostDispatchResult> {
    const supabase = this.getDurableClient(options?.supabaseClient);

    let post: PostRecord | undefined = options?.claimedPost;
    let maxRetries = post?.maxRetries ?? 3;

    if (supabase) {
      if (!post) {
        const { data, error } = await supabase
          .from('posts')
          .select('*')
          .eq('id', postId)
          .maybeSingle();
        if (error) {
          throw new Error(`Scheduler database failure loading post ${postId}: ${error.message}`);
        }
        if (data) {
          const sqlRow = data as SqlPostRow;
          maxRetries = sqlRow.max_retries ?? 3;
          post = mapSqlPostRow(sqlRow);
        }
      }
    } else if (!post) {
      post = db.posts.find((p) => p.id === postId);
      maxRetries = post?.maxRetries ?? 3;
    }

    if (!post) {
      throw new NotFoundError(`Post not found for dispatch: ${postId}`);
    }

    logger.info('Beginning post dispatch loop', {
      postId,
      workerId,
      targets: post.targetPlatforms,
    });

    const uniquePlatforms = Array.from(
      new Set(
        post.targetPlatforms.map((platformStr) => platformStr.toLowerCase() as SocialPlatform),
      ),
    );

    const targetResults: PostDispatchResult['targetResults'] = [];
    let hasFailures = false;
    let anyRetryable = false;
    let failureSummary = '';

    for (const platform of uniquePlatforms) {
      let connector;
      try {
        connector = connectorRegistry.get(platform);
      } catch (err) {
        hasFailures = true;
        const msg = err instanceof Error ? err.message : `Unsupported platform ${platform}`;
        failureSummary += `[${platform}: ${msg}] `;
        targetResults.push({ platform, success: false, error: msg, isRetryable: false });
        continue;
      }

      // 1. Locate authorized active social account in workspace
      let account: { id: string; platformAccountId: string; tokenExpiresAt?: string } | undefined;
      if (supabase) {
        const { data: accData, error: accErr } = await supabase
          .from('social_accounts')
          .select('id, platform_account_id, token_expires_at, status')
          .eq('workspace_id', post.workspaceId)
          .eq('platform', platform)
          .eq('status', 'active')
          .limit(1)
          .maybeSingle();
        if (accErr) {
          throw new Error(`Scheduler database failure querying social account: ${accErr.message}`);
        }
        if (accData) {
          account = {
            id: accData.id,
            platformAccountId: accData.platform_account_id,
            tokenExpiresAt: accData.token_expires_at || undefined,
          };
        }
      } else {
        const memAcc = db.socialAccounts.find(
          (a) =>
            a.workspaceId === post!.workspaceId && a.platform === platform && a.status === 'active',
        );
        if (memAcc) {
          account = {
            id: memAcc.id,
            platformAccountId: memAcc.platformAccountId,
            tokenExpiresAt: memAcc.tokenExpiresAt,
          };
        }
      }

      if (!account) {
        const errMsg = `No active connected ${platform} account found in workspace.`;
        targetResults.push({ platform, success: false, error: errMsg, isRetryable: false });
        hasFailures = true;
        failureSummary += `[${platform}: Missing Account] `;
        continue;
      }

      // 2. Check idempotency: skip if this target has already been published
      let existingTarget:
        { id: string; status: string; platformPostId?: string; platformUrl?: string } | undefined;
      if (supabase) {
        const { data: tRow, error: tErr } = await supabase
          .from('post_targets')
          .select('id, status, platform_post_id, platform_url')
          .eq('post_id', post.id)
          .eq('social_account_id', account.id)
          .maybeSingle();
        if (tErr) {
          throw new Error(`Scheduler database failure checking post_targets: ${tErr.message}`);
        }
        if (tRow) {
          existingTarget = {
            id: tRow.id,
            status: tRow.status,
            platformPostId: tRow.platform_post_id || undefined,
            platformUrl: tRow.platform_url || undefined,
          };
        }
      } else {
        const memTarget = db.postTargets.find(
          (t) => t.postId === post!.id && t.socialAccountId === account!.id,
        );
        if (memTarget) existingTarget = memTarget;
      }

      if (existingTarget && existingTarget.status === 'PUBLISHED') {
        logger.info('Skipping already published target (Idempotent Guard)', {
          postId,
          platform,
          platformPostId: existingTarget.platformPostId,
        });
        targetResults.push({
          platform,
          success: true,
          platformPostId: existingTarget.platformPostId,
          platformUrl: existingTarget.platformUrl,
        });
        continue;
      }

      const targetId = existingTarget?.id || crypto.randomUUID();
      if (supabase) {
        const { error: upsErr } = await supabase.from('post_targets').upsert({
          id: targetId,
          post_id: post.id,
          social_account_id: account.id,
          platform,
          status: 'PUBLISHING',
        });
        if (upsErr) {
          throw new Error(
            `Scheduler database failure marking target PUBLISHING: ${upsErr.message}`,
          );
        }
      } else if (!existingTarget) {
        db.postTargets.push({
          id: targetId,
          postId: post.id,
          socialAccountId: account.id,
          platform,
          status: 'PUBLISHING',
          createdAt: new Date().toISOString(),
        });
      } else {
        const memTarget = db.postTargets.find((t) => t.id === targetId);
        if (memTarget) memTarget.status = 'PUBLISHING';
      }

      // 3. Decrypt/refresh credentials, resolve media & publish
      try {
        const tokens = await tokenManager.getDecryptedTokens(account.id);
        let activeAccessToken = tokens.accessToken;

        if (tokenManager.needsRefresh(account.tokenExpiresAt) && tokens.refreshToken) {
          const refreshed = await connector.refreshToken(tokens.refreshToken);
          activeAccessToken = refreshed.accessToken;
          await tokenManager.saveEncryptedTokens({
            accountId: account.id,
            accessToken: refreshed.accessToken,
            refreshToken: refreshed.refreshToken ?? tokens.refreshToken,
            scopes: tokens.scopes,
          });
        }

        let mediaItems: Array<{
          id: string;
          url: string;
          mimeType: string;
          mediaType: 'image' | 'video';
          fileSizeBytes: number;
        }> = [];

        if (post.mediaIds.length > 0) {
          if (supabase) {
            const { data: mediaRows, error: mErr } = await supabase
              .from('media_assets')
              .select('id, public_url, mime_type, media_type, file_size_bytes')
              .in('id', post.mediaIds);
            if (mErr) {
              throw new Error(`Scheduler database failure loading media: ${mErr.message}`);
            }
            type MediaRow = {
              id: string;
              public_url: string;
              mime_type: string;
              media_type: string;
              file_size_bytes: number | string | null;
            };
            mediaItems = ((mediaRows || []) as MediaRow[])
              .filter((m) => m.media_type === 'image' || m.media_type === 'video')
              .map((m) => ({
                id: m.id,
                url: m.public_url,
                mimeType: m.mime_type,
                mediaType: m.media_type as 'image' | 'video',
                fileSizeBytes: Number(m.file_size_bytes || 0),
              }));
          } else {
            mediaItems = post.mediaIds
              .map((mId) => db.media.find((m) => m.id === mId))
              .filter(Boolean)
              .map((m) => ({
                id: m!.id,
                url: m!.publicUrl,
                mimeType: m!.mimeType,
                mediaType: m!.mediaType as 'image' | 'video',
                fileSizeBytes: m!.fileSizeBytes,
              }));
          }
        }

        const publishResult = await connector.publishPost(
          { platformAccountId: account.platformAccountId, accessToken: activeAccessToken },
          {
            postId: post.id,
            workspaceId: post.workspaceId,
            content: post.content,
            title: post.title,
            media: mediaItems,
            tags: post.tags,
            isShortsOrReels: post.tags?.includes('reel') || post.tags?.includes('shorts'),
          },
        );

        if (supabase) {
          const { error: tUpdErr } = await supabase
            .from('post_targets')
            .update({
              status: 'PUBLISHED',
              platform_post_id: publishResult.platformPostId,
              platform_url: publishResult.platformUrl,
              published_at: publishResult.publishedAt,
              error_details: null,
            })
            .eq('id', targetId);
          if (tUpdErr) {
            throw new Error(
              `Scheduler database failure updating target PUBLISHED: ${tUpdErr.message}`,
            );
          }
        } else {
          const memTarget = db.postTargets.find((t) => t.id === targetId);
          if (memTarget) {
            memTarget.status = 'PUBLISHED';
            memTarget.platformPostId = publishResult.platformPostId;
            memTarget.platformUrl = publishResult.platformUrl;
            memTarget.publishedAt = publishResult.publishedAt;
          }
        }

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

        if (supabase) {
          const { error: tErrUpd } = await supabase
            .from('post_targets')
            .update({ status: 'FAILED', error_details: errMsg })
            .eq('id', targetId);
          if (tErrUpd) {
            logger.error('Failed to persist target error status', {
              postId,
              targetId,
              error: tErrUpd.message,
            });
          }
        } else {
          const memTarget = db.postTargets.find((t) => t.id === targetId);
          if (memTarget) {
            memTarget.status = 'FAILED';
            memTarget.errorDetails = errMsg;
          }
        }

        targetResults.push({ platform, success: false, error: errMsg, isRetryable });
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
    const nowIso = new Date().toISOString();

    // 4. Persist overall post transition (never silently mark failed jobs as PUBLISHED)
    if (!hasFailures && targetResults.length > 0) {
      if (supabase) {
        let updQ = supabase
          .from('posts')
          .update({
            status: 'PUBLISHED',
            published_at: nowIso,
            error_message: null,
            claimed_by_worker: null,
            lease_expires_at: null,
            updated_at: nowIso,
          })
          .eq('id', post.id)
          .eq('status', 'PUBLISHING');
        if (post.claimedByWorker) {
          updQ = updQ.eq('claimed_by_worker', workerId);
        }
        const { error: finErr } = await updQ;
        if (finErr) {
          throw new Error(
            `Scheduler database failure finalizing post PUBLISHED: ${finErr.message}`,
          );
        }
      } else {
        post.status = 'PUBLISHED';
        post.publishedAt = nowIso;
        post.lastError = undefined;
        post.claimedByWorker = undefined;
        post.leaseExpiresAt = undefined;
        post.updatedAt = nowIso;
      }

      return {
        postId: post.id,
        success: true,
        overallStatus: 'PUBLISHED',
        targetResults,
        retryCount: post.retryCount || 0,
      };
    }

    if (targetResults.length === 0) {
      hasFailures = true;
      failureSummary = 'No target platforms specified for post.';
    }

    if (anyRetryable && currentAttempts < maxRetries) {
      const delaySeconds = calculateBackoffSeconds(currentAttempts);
      const nextAttemptAt = new Date(Date.now() + delaySeconds * 1000).toISOString();
      const errNote = `Partial failure. Retrying in ${delaySeconds}s: ${failureSummary.trim()}`;

      if (supabase) {
        let retryQ = supabase
          .from('posts')
          .update({
            status: 'SCHEDULED',
            scheduled_at: nextAttemptAt,
            retry_count: currentAttempts,
            error_message: errNote,
            claimed_by_worker: null,
            lease_expires_at: null,
            updated_at: nowIso,
          })
          .eq('id', post.id)
          .eq('status', 'PUBLISHING');
        if (post.claimedByWorker) {
          retryQ = retryQ.eq('claimed_by_worker', workerId);
        }
        const { error: retryErr } = await retryQ;
        if (retryErr) {
          throw new Error(`Scheduler database failure scheduling retry: ${retryErr.message}`);
        }
      } else {
        post.status = 'SCHEDULED';
        post.scheduledAt = nextAttemptAt;
        post.retryCount = currentAttempts;
        post.lastError = errNote;
        post.claimedByWorker = undefined;
        post.leaseExpiresAt = undefined;
        post.updatedAt = nowIso;
      }

      return {
        postId: post.id,
        success: false,
        overallStatus: 'SCHEDULED',
        targetResults,
        retryCount: currentAttempts,
        nextAttemptAt,
        errorMessage: errNote,
      };
    }

    // Terminal failure: SQL `posts.status` CHECK constraint allows 'FAILED' (not 'PARTIALLY_PUBLISHED'),
    // so persist 'FAILED' to SQL while reporting overallStatus accurately for target tracking.
    const anySucceeded = targetResults.some((t) => t.success);
    const terminalStatus: 'PARTIALLY_PUBLISHED' | 'FAILED' = anySucceeded
      ? 'PARTIALLY_PUBLISHED'
      : 'FAILED';
    const finalError =
      failureSummary.trim() || 'Publication failed with no successful target deliveries.';

    if (supabase) {
      let failQ = supabase
        .from('posts')
        .update({
          status: 'FAILED',
          retry_count: currentAttempts,
          error_message: finalError,
          claimed_by_worker: null,
          lease_expires_at: null,
          updated_at: nowIso,
        })
        .eq('id', post.id)
        .eq('status', 'PUBLISHING');
      if (post.claimedByWorker) {
        failQ = failQ.eq('claimed_by_worker', workerId);
      }
      const { error: failUpdErr } = await failQ;
      if (failUpdErr) {
        throw new Error(`Scheduler database failure marking post FAILED: ${failUpdErr.message}`);
      }
    } else {
      post.status = terminalStatus;
      post.retryCount = currentAttempts;
      post.lastError = finalError;
      post.claimedByWorker = undefined;
      post.leaseExpiresAt = undefined;
      post.updatedAt = nowIso;
    }

    return {
      postId: post.id,
      success: anySucceeded,
      overallStatus: terminalStatus,
      targetResults,
      retryCount: currentAttempts,
      errorMessage: finalError,
    };
  }

  /**
   * Manual immediate "Publish Now" endpoint execution.
   */
  public async publishNow(
    workspaceId: string,
    postId: string,
    userId: string,
    actorRole: 'owner' | 'admin' | 'editor' | 'analyst' | 'viewer' = 'owner',
  ): Promise<PostDispatchResult> {
    const workerId = `manual-${userId}`;
    const supabase = this.getDurableClient();
    if (supabase) {
      const { data: wsSettings } = await supabase
        .from('workspace_settings')
        .select('approval_workflow_enabled')
        .eq('workspace_id', workspaceId)
        .maybeSingle();
      const requireApproval = Boolean(wsSettings?.approval_workflow_enabled ?? true);

      const nowIso = new Date().toISOString();
      const leaseIso = new Date(Date.now() + 120 * 1000).toISOString();
      let claimQuery = supabase
        .from('posts')
        .update({
          status: 'PUBLISHING',
          claimed_by_worker: workerId,
          lease_expires_at: leaseIso,
          updated_at: nowIso,
        })
        .eq('id', postId)
        .eq('workspace_id', workspaceId)
        .not('status', 'in', '("PUBLISHING","PUBLISHED")');

      if (requireApproval && actorRole === 'editor') {
        claimQuery = claimQuery.in('status', ['APPROVED', 'SCHEDULED']);
      }

      const { data: claimedRow, error: updErr } = await claimQuery.select('*').maybeSingle();
      if (updErr) {
        throw new Error(`Database error claiming post for publishNow: ${updErr.message}`);
      }
      if (!claimedRow) {
        const { data: existingRow, error: selErr } = await supabase
          .from('posts')
          .select('id, status')
          .eq('id', postId)
          .eq('workspace_id', workspaceId)
          .maybeSingle();
        if (selErr) {
          throw new Error(`Database error loading post for publishNow: ${selErr.message}`);
        }
        if (!existingRow) {
          throw new NotFoundError(`Post ${postId} not found in workspace.`);
        }
        if (existingRow.status === 'PUBLISHING') {
          throw new BadRequestError('Post is currently being published by another worker.');
        }
        if (existingRow.status === 'PUBLISHED') {
          throw new BadRequestError('Post has already been published.');
        }
        if (requireApproval && actorRole === 'editor') {
          throw new ForbiddenError(
            'Workspace approval workflow requires Owner or Admin approval before publishing this post.',
          );
        }
        throw new BadRequestError(`Cannot publish post from status '${existingRow.status}'.`);
      }
      return this.dispatchPost(postId, workerId, {
        claimedPost: mapSqlPostRow(claimedRow as SqlPostRow),
      });
    }

    const post = db.posts.find((p) => p.id === postId && p.workspaceId === workspaceId);
    if (!post) {
      throw new NotFoundError(`Post ${postId} not found in workspace.`);
    }
    const memSettings = db.workspaceSettings.find((s) => s.workspaceId === workspaceId);
    const memRequireApproval = memSettings?.requireApproval ?? true;
    if (
      memRequireApproval &&
      actorRole === 'editor' &&
      post.status !== 'APPROVED' &&
      post.status !== 'SCHEDULED'
    ) {
      throw new ForbiddenError(
        'Workspace approval workflow requires Owner or Admin approval before publishing this post.',
      );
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
