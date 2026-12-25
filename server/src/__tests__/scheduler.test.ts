// The scheduler suite drives the local simulation path. Production publishing is
// blocked by the provider transport guard unless this flag is set.
process.env.REXORA_ALLOW_SIMULATED_PROVIDER = 'true';

import { publishingEngine } from '../scheduler/publishingEngine.js';
import { jobReaper } from '../scheduler/jobReaper.js';
import { schedulerWorker } from '../scheduler/schedulerWorker.js';
import { connectorRegistry } from '../integrations/core/connectorRegistry.js';
import { SocialIntegrationError } from '../integrations/core/integrationErrors.js';
import { db, PostRecord } from '../database/repository.js';
import { tokenManager } from '../integrations/core/tokenManager.js';

describe('Publishing Engine, Scheduler & Concurrency Control Suite', () => {
  const testWorkspaceId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

  beforeAll(async () => {
    // Ensure mock account credentials exist for testing
    for (const acc of db.socialAccounts) {
      await tokenManager.saveEncryptedTokens({
        accountId: acc.id,
        accessToken: `test_token_${acc.platform}`,
        refreshToken: `test_refresh_${acc.platform}`,
        scopes: [`${acc.platform}.publish`],
      });
    }
  });

  describe('1. Concurrency Locking & FOR UPDATE SKIP LOCKED Semantics', () => {
    it('guarantees atomic claim under 10 concurrent worker threads with zero duplicate execution', async () => {
      // Create 5 distinct scheduled posts due right now
      const now = new Date(Date.now() - 1000).toISOString();
      const testPostIds: string[] = [];

      for (let i = 1; i <= 5; i++) {
        const id = `test-concurrent-post-${i}-${Date.now()}`;
        testPostIds.push(id);
        db.posts.push({
          id,
          workspaceId: testWorkspaceId,
          authorId: '11111111-1111-1111-1111-111111111111',
          title: `Concurrent Test Post #${i}`,
          content: `Automated test post content for concurrency verification #${i}`,
          status: 'SCHEDULED',
          scheduledAt: now,
          targetPlatforms: ['facebook'],
          mediaIds: [],
          tags: ['test'],
          createdAt: now,
          updatedAt: now,
        });
      }

      // Simulate 10 simultaneous workers racing to claim due posts
      const workerIds = Array.from({ length: 10 }, (_, i) => `worker-thread-${i}`);
      const claimedResults = await Promise.all(
        workerIds.map((wId) => publishingEngine.claimNextScheduledPost(wId)),
      );

      const claimedPosts = claimedResults.filter((p): p is PostRecord => p !== null);
      const claimedIds = claimedPosts.map((p) => p.id);

      // Verify that every claimed post is unique (zero duplicate claims!)
      const uniqueClaimedIds = new Set(claimedIds);
      expect(uniqueClaimedIds.size).toBe(claimedIds.length);

      // All 5 posts should have been claimed
      expect(claimedPosts.length).toBe(5);

      // Verify each post transitioned to PUBLISHING
      for (const p of claimedPosts) {
        expect(p.status).toBe('PUBLISHING');
        expect(p.idempotencyKey).toBeDefined();
      }
    });
  });

  describe('2. Idempotent Post Dispatch & Multi-Target Resolution', () => {
    it('dispatches post across multiple social platforms and transitions to PUBLISHED', async () => {
      const postId = `test-dispatch-${Date.now()}`;
      db.posts.push({
        id: postId,
        workspaceId: testWorkspaceId,
        authorId: '11111111-1111-1111-1111-111111111111',
        title: 'Multi-Target Publish Post',
        content: 'Publishing to Facebook and Instagram simultaneously!',
        status: 'PUBLISHING',
        targetPlatforms: ['facebook', 'instagram'],
        mediaIds: [],
        tags: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      // Add dummy image so Instagram validation passes
      const mediaId = `media-${Date.now()}`;
      db.media.push({
        id: mediaId,
        workspaceId: testWorkspaceId,
        storagePath: `workspaces/${testWorkspaceId}/root/test.jpg`,
        publicUrl: 'https://cdn.rexora.io/test.jpg',
        fileName: 'test.jpg',
        mimeType: 'image/jpeg',
        fileSizeBytes: 1024 * 500,
        mediaType: 'image',
        uploaderId: '11111111-1111-1111-1111-111111111111',
        createdAt: new Date().toISOString(),
      });
      const post = db.posts.find((p) => p.id === postId)!;
      post.mediaIds = [mediaId];

      const result = await publishingEngine.dispatchPost(postId, 'worker-1');

      expect(result.success).toBe(true);
      expect(result.overallStatus).toBe('PUBLISHED');
      expect(result.targetResults.length).toBe(2);
      expect(result.targetResults.every((t) => t.success)).toBe(true);

      const updated = db.posts.find((p) => p.id === postId)!;
      expect(updated.status).toBe('PUBLISHED');
      expect(updated.publishedAt).toBeDefined();
    });

    it('enforces idempotency: does not duplicate post if already published on a target', async () => {
      const postId = `test-idempotent-${Date.now()}`;
      const fbAccount = db.socialAccounts.find(
        (a) => a.platform === 'facebook' && a.workspaceId === testWorkspaceId,
      )!;

      // Seed post with FB target already PUBLISHED
      db.postTargets.push({
        id: `target-${Date.now()}`,
        postId,
        socialAccountId: fbAccount.id,
        platform: 'facebook',
        platformPostId: 'fb_existing_12345',
        platformUrl: 'https://facebook.com/fb_page_1092837465/posts/12345',
        status: 'PUBLISHED',
        publishedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      });

      db.posts.push({
        id: postId,
        workspaceId: testWorkspaceId,
        authorId: '11111111-1111-1111-1111-111111111111',
        title: 'Idempotency Test',
        content: 'Should not re-publish to Facebook',
        status: 'PUBLISHING',
        targetPlatforms: ['facebook'],
        mediaIds: [],
        tags: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      const result = await publishingEngine.dispatchPost(postId, 'worker-idempotency');
      expect(result.success).toBe(true);
      expect(result.targetResults[0].platformPostId).toBe('fb_existing_12345');
    });
  });

  describe('3. Stuck Job Reaper & Crash Recovery', () => {
    it('reaps posts stuck in PUBLISHING past 10 minutes and resets to SCHEDULED', () => {
      const oldTime = new Date(Date.now() - 15 * 60 * 1000).toISOString(); // 15 mins ago
      const stuckPostId = `stuck-post-${Date.now()}`;

      db.posts.push({
        id: stuckPostId,
        workspaceId: testWorkspaceId,
        authorId: '11111111-1111-1111-1111-111111111111',
        title: 'Stuck Post',
        content: 'Simulated worker crash',
        status: 'PUBLISHING',
        retryCount: 0,
        targetPlatforms: ['facebook'],
        mediaIds: [],
        tags: [],
        createdAt: oldTime,
        updatedAt: oldTime,
      });

      const { recoveredCount } = jobReaper.reapStalePublishingJobs();
      expect(recoveredCount).toBeGreaterThanOrEqual(1);

      const recovered = db.posts.find((p) => p.id === stuckPostId)!;
      expect(recovered.status).toBe('SCHEDULED');
      expect(recovered.retryCount).toBe(1);
    });

    it('marks post FAILED if it has timed out 3 times without completion', () => {
      const oldTime = new Date(Date.now() - 15 * 60 * 1000).toISOString();
      const fatalStuckId = `fatal-stuck-${Date.now()}`;

      db.posts.push({
        id: fatalStuckId,
        workspaceId: testWorkspaceId,
        authorId: '11111111-1111-1111-1111-111111111111',
        title: 'Fatal Stuck Post',
        content: 'Exceeded max worker attempts',
        status: 'PUBLISHING',
        retryCount: 3,
        targetPlatforms: ['facebook'],
        mediaIds: [],
        tags: [],
        createdAt: oldTime,
        updatedAt: oldTime,
      });

      const { failedCount } = jobReaper.reapStalePublishingJobs();
      expect(failedCount).toBeGreaterThanOrEqual(1);

      const failedPost = db.posts.find((p) => p.id === fatalStuckId)!;
      expect(failedPost.status).toBe('FAILED');
      expect(failedPost.lastError).toContain('Timed out after 3 worker attempts');
    });
  });

  describe('4. Manual "Publish Now" Trigger', () => {
    it('executes immediate publication for a post in draft or scheduled state', async () => {
      const nowPostId = `publish-now-${Date.now()}`;
      db.posts.push({
        id: nowPostId,
        workspaceId: testWorkspaceId,
        authorId: '11111111-1111-1111-1111-111111111111',
        title: 'Breaking News Announcement',
        content: 'Publishing right now without waiting for scheduler window.',
        status: 'DRAFT',
        targetPlatforms: ['facebook'],
        mediaIds: [],
        tags: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      const result = await publishingEngine.publishNow(testWorkspaceId, nowPostId, 'user-sarah');
      expect(result.success).toBe(true);
      expect(result.overallStatus).toBe('PUBLISHED');

      const post = db.posts.find((p) => p.id === nowPostId)!;
      expect(post.status).toBe('PUBLISHED');
    });
  });

  describe('5. Phase A2 Durable Supabase RPC Contract, Failures, Retries & Cron Harness', () => {
    function createSupabaseSchedulerHarness(
      initialPosts: Array<Record<string, unknown>> = [],
      initialTargets: Array<Record<string, unknown>> = [],
    ) {
      const posts = initialPosts.map((p) => ({ ...p }));
      const targets = initialTargets.map((t) => ({ ...t }));
      const socialAccounts = [
        {
          id: 'sa-fb-dur-1',
          workspace_id: testWorkspaceId,
          platform: 'facebook',
          platform_account_id: 'fb_dur_page_1',
          token_expires_at: new Date(Date.now() + 86400_000).toISOString(),
          status: 'active',
        },
      ];
      let forceRpcError: string | null = null;
      let claimMutex = false;

      const client = {
        setRpcError: (msg: string | null) => {
          forceRpcError = msg;
        },
        posts,
        targets,
        async rpc(fn: string, params: Record<string, unknown> = {}) {
          if (fn !== 'claim_next_scheduled_posts') {
            return { data: null, error: { message: `Unknown RPC: ${fn}` } };
          }
          if (forceRpcError) {
            return { data: null, error: { message: forceRpcError } };
          }
          while (claimMutex) await new Promise((r) => setTimeout(r, 2));
          claimMutex = true;
          try {
            const batch = Number(params.p_batch_size || 5);
            const lease = Number(params.p_lease_seconds || 120);
            const workerId = String(params.p_worker_id);
            const nowMs = Date.now();
            const claimed: Array<Record<string, unknown>> = [];
            for (const row of posts) {
              if (claimed.length >= batch) break;
              const schedMs = row.scheduled_at ? new Date(String(row.scheduled_at)).getTime() : 0;
              const leaseMs = row.lease_expires_at
                ? new Date(String(row.lease_expires_at)).getTime()
                : 0;
              if (row.status === 'SCHEDULED' && schedMs <= nowMs && leaseMs <= nowMs) {
                row.status = 'PUBLISHING';
                row.claimed_by_worker = workerId;
                row.lease_expires_at = new Date(nowMs + lease * 1000).toISOString();
                row.updated_at = new Date(nowMs).toISOString();
                claimed.push({ ...row });
              }
            }
            return { data: claimed, error: null };
          } finally {
            claimMutex = false;
          }
        },
        from(table: string) {
          const filters: Array<(r: Record<string, unknown>) => boolean> = [];
          let updatePatch: Record<string, unknown> | null = null;
          let upsertRow: Record<string, unknown> | null = null;
          const rowsRef =
            table === 'posts'
              ? posts
              : table === 'post_targets'
                ? targets
                : table === 'social_accounts'
                  ? socialAccounts
                  : [];

          const executeSelect = () => rowsRef.filter((r) => filters.every((fn) => fn(r)));

          const builder: Record<string, any> = {
            select: () => builder,
            update: (patch: Record<string, unknown>) => {
              updatePatch = patch;
              return builder;
            },
            upsert: async (row: Record<string, unknown>) => {
              upsertRow = row;
              const idx = rowsRef.findIndex((r) => r.id === upsertRow!.id);
              if (idx >= 0) rowsRef[idx] = { ...rowsRef[idx], ...upsertRow };
              else rowsRef.push({ ...upsertRow });
              return { data: [upsertRow], error: null };
            },
            eq: (col: string, val: unknown) => {
              filters.push((r) => r[col] === val);
              if (updatePatch && col === 'id') {
                // defer until await/then
              }
              return builder;
            },
            lt: (col: string, val: string) => {
              filters.push((r) => String(r[col] || '') < val);
              return builder;
            },
            in: (col: string, vals: unknown[]) => {
              filters.push((r) => vals.includes(r[col]));
              return builder;
            },
            limit: () => builder,
            maybeSingle: async () => {
              const matched = executeSelect();
              return { data: matched[0] ?? null, error: null };
            },
            then: (resolve: (val: { data: unknown; error: null }) => void) => {
              if (updatePatch) {
                const matched = executeSelect();
                for (const row of matched) Object.assign(row, updatePatch);
                return resolve({ data: matched, error: null });
              }
              return resolve({ data: executeSelect(), error: null });
            },
          };
          return builder;
        },
      };
      return client;
    }

    it('handles 0, 1, and multiple eligible jobs cleanly via Postgres claim_next_scheduled_posts RPC contract', async () => {
      const due = new Date(Date.now() - 5000).toISOString();
      const emptyHarness = createSupabaseSchedulerHarness([]);
      const none = await publishingEngine.claimScheduledPosts('cron-w1', 5, 120, {
        supabaseClient: emptyHarness,
      });
      expect(none).toEqual([]);

      const multiHarness = createSupabaseSchedulerHarness(
        Array.from({ length: 4 }, (_, i) => ({
          id: `sql-post-${i + 1}`,
          workspace_id: testWorkspaceId,
          author_id: '11111111-1111-1111-1111-111111111111',
          title: `SQL Post ${i + 1}`,
          content: 'Due post',
          status: 'SCHEDULED',
          scheduled_at: due,
          target_platforms: ['facebook'],
          media_ids: [],
          tags: [],
          retry_count: 0,
          max_retries: 3,
          created_at: due,
          updated_at: due,
        })),
      );

      const one = await publishingEngine.claimScheduledPosts('cron-single', 1, 120, {
        supabaseClient: multiHarness,
      });
      expect(one).toHaveLength(1);
      expect(one[0].status).toBe('PUBLISHING');

      // Concurrent invocations over remaining 3 jobs never duplicate
      const races = await Promise.all([
        publishingEngine.claimScheduledPosts('cron-a', 5, 120, { supabaseClient: multiHarness }),
        publishingEngine.claimScheduledPosts('cron-b', 5, 120, { supabaseClient: multiHarness }),
      ]);
      const allRemainingIds = races.flat().map((p) => p.id);
      expect(allRemainingIds).toHaveLength(3);
      expect(new Set(allRemainingIds).size).toBe(3);
    });

    it('rejects invalid worker config and surfaces database RPC failures explicitly', async () => {
      await expect(publishingEngine.claimScheduledPosts('', 5, 120)).rejects.toThrow(
        /workerId is required/,
      );

      const errHarness = createSupabaseSchedulerHarness([]);
      errHarness.setRpcError('connection refused to Supabase RPC');
      await expect(
        publishingEngine.claimScheduledPosts('cron-fail', 5, 120, { supabaseClient: errHarness }),
      ).rejects.toThrow(/Scheduler database failure/);
    });

    it('prevents duplicate publishing via SQL post_targets guard and records FAILED / expired-token failures honestly', async () => {
      const nowIso = new Date().toISOString();
      const dupHarness = createSupabaseSchedulerHarness(
        [
          {
            id: 'sql-dup-post',
            workspace_id: testWorkspaceId,
            author_id: '11111111-1111-1111-1111-111111111111',
            title: 'Already Published Target',
            content: 'Idempotent check',
            status: 'PUBLISHING',
            target_platforms: ['facebook'],
            media_ids: [],
            tags: [],
            retry_count: 0,
            max_retries: 3,
            created_at: nowIso,
            updated_at: nowIso,
          },
          {
            id: 'sql-missing-acc-post',
            workspace_id: testWorkspaceId,
            author_id: '11111111-1111-1111-1111-111111111111',
            title: 'Missing Account Target',
            content: 'Should mark FAILED cleanly',
            status: 'PUBLISHING',
            target_platforms: ['youtube'],
            media_ids: [],
            tags: [],
            retry_count: 0,
            max_retries: 3,
            created_at: nowIso,
            updated_at: nowIso,
          },
        ],
        [
          {
            id: 't-existing-1',
            post_id: 'sql-dup-post',
            social_account_id: 'sa-fb-dur-1',
            platform: 'facebook',
            status: 'PUBLISHED',
            platform_post_id: 'fb_sql_999',
            platform_url: 'https://facebook.com/posts/999',
          },
        ],
      );

      const dupRes = await publishingEngine.dispatchPost('sql-dup-post', 'w-sql', {
        supabaseClient: dupHarness,
      });
      expect(dupRes.success).toBe(true);
      expect(dupRes.targetResults[0].platformPostId).toBe('fb_sql_999');

      // Non-existent connector / missing account fails explicitly and never marks PUBLISHED
      const failRes = await publishingEngine.dispatchPost('sql-missing-acc-post', 'w-sql', {
        supabaseClient: dupHarness,
      });
      expect(failRes.success).toBe(false);
      expect(failRes.overallStatus).toBe('FAILED');
      expect(dupHarness.posts.find((p) => p.id === 'sql-missing-acc-post')?.status).toBe('FAILED');
    });

    it('re-queues retryable provider failures with exponential backoff and reaps stale Supabase leases', async () => {
      const oldIso = new Date(Date.now() - 15 * 60 * 1000).toISOString();
      const retryHarness = createSupabaseSchedulerHarness([
        {
          id: 'sql-retry-post',
          workspace_id: testWorkspaceId,
          author_id: '11111111-1111-1111-1111-111111111111',
          title: 'Rate Limited Post',
          content: 'Should trigger exponential backoff retry',
          status: 'PUBLISHING',
          target_platforms: ['facebook'],
          media_ids: [],
          tags: [],
          retry_count: 0,
          max_retries: 3,
          created_at: oldIso,
          updated_at: new Date().toISOString(),
        },
        {
          id: 'sql-stale-post',
          workspace_id: testWorkspaceId,
          author_id: '11111111-1111-1111-1111-111111111111',
          title: 'Stale SQL Lease',
          content: 'Stuck past 10 minutes',
          status: 'PUBLISHING',
          target_platforms: ['facebook'],
          media_ids: [],
          tags: [],
          retry_count: 1,
          max_retries: 3,
          created_at: oldIso,
          updated_at: oldIso,
        },
      ]);

      await tokenManager.saveEncryptedTokens({
        accountId: 'sa-fb-dur-1',
        accessToken: 'valid_dur_token',
        refreshToken: 'valid_dur_refresh',
      });

      const fbConn = connectorRegistry.get('facebook');
      const origPublish = fbConn.publishPost.bind(fbConn);
      const origRefresh = fbConn.refreshToken.bind(fbConn);
      fbConn.refreshToken = async () => ({
        accessToken: 'test_refreshed_token',
        refreshToken: 'valid_dur_refresh',
        tokenExpiresAt: new Date(Date.now() + 7 * 86400_000),
      });
      fbConn.publishPost = async () => {
        throw new SocialIntegrationError({
          message: 'Upstream 429 rate limited',
          code: 'RATE_LIMITED',
          platform: 'facebook',
          isRetryable: true,
          statusCode: 429,
        });
      };

      try {
        const retryRes = await publishingEngine.dispatchPost('sql-retry-post', 'w-sql', {
          supabaseClient: retryHarness,
        });
        expect(retryRes.success).toBe(false);
        expect(retryRes.overallStatus).toBe('SCHEDULED');
        expect(retryRes.retryCount).toBe(1);
        expect(retryRes.nextAttemptAt).toBeDefined();
        expect(retryHarness.posts.find((p) => p.id === 'sql-retry-post')?.status).toBe('SCHEDULED');
      } finally {
        fbConn.publishPost = origPublish;
        fbConn.refreshToken = origRefresh;
      }

      const reapRes = await jobReaper.reapStalePublishingJobsAsync(retryHarness);
      expect(reapRes.recoveredCount).toBe(1);
      expect(retryHarness.posts.find((p) => p.id === 'sql-stale-post')?.status).toBe('SCHEDULED');
      expect(retryHarness.posts.find((p) => p.id === 'sql-stale-post')?.retry_count).toBe(2);
    });

    it('SchedulerWorker.tick executes durable reaper + claimScheduledPosts without error', async () => {
      const count = await schedulerWorker.tick();
      expect(typeof count).toBe('number');
    });
  });
});
