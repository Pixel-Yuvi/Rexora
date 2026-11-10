import { publishingEngine } from '../scheduler/publishingEngine.js';
import { jobReaper } from '../scheduler/jobReaper.js';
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
        workerIds.map((wId) => publishingEngine.claimNextScheduledPost(wId))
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
      const fbAccount = db.socialAccounts.find((a) => a.platform === 'facebook' && a.workspaceId === testWorkspaceId)!;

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
});
