process.env.REXORA_ALLOW_SIMULATED_PROVIDER = 'true';

import { analyticsAggregator } from '../services/analyticsAggregator.js';
import { analyticsService } from '../services/analyticsService.js';
import { db } from '../database/repository.js';
import { tokenManager } from '../integrations/core/tokenManager.js';

describe('Unified Analytics Engine & Multi-Platform Aggregator Suite', () => {
  const testWorkspaceId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

  const originalFetch = global.fetch;

  beforeAll(async () => {
    // Mock YouTube Analytics v2 HTTP call since YouTubeConnector no longer returns fake analytics
    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('youtubeanalytics.googleapis.com/v2/reports')) {
        return new Response(
          JSON.stringify({
            kind: 'youtubeAnalytics#resultTable',
            columnHeaders: [
              { name: 'views' },
              { name: 'estimatedMinutesWatched' },
              { name: 'likes' },
              { name: 'comments' },
              { name: 'shares' },
              { name: 'subscribersGained' },
            ],
            rows: [[1400, 320, 120, 25, 10, 12]],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      throw new Error(`Unexpected unmocked fetch in analytics.test.ts: ${url}`);
    }) as unknown as typeof fetch;

    // Seed encrypted tokens for mock social accounts
    for (const acc of db.socialAccounts) {
      await tokenManager.saveEncryptedTokens({
        accountId: acc.id,
        accessToken: `test_token_${acc.platform}`,
        refreshToken: `test_refresh_${acc.platform}`,
        scopes: [`${acc.platform}.readonly`],
      });
    }
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  describe('1. Cross-Platform Metrics Normalization & Sync', () => {
    it('syncs metrics across connected social accounts and normalizes payloads', async () => {
      const result = await analyticsAggregator.syncWorkspaceMetrics(testWorkspaceId);

      expect(result.syncedAccounts).toBeGreaterThanOrEqual(1);
      expect(result.totalImpressions).toBeGreaterThan(0);

      // Verify records inserted into analytics_metrics table
      const metrics = db.analyticsMetrics.filter((m) => m.workspaceId === testWorkspaceId);
      expect(metrics.length).toBeGreaterThanOrEqual(1);

      for (const m of metrics) {
        expect(['youtube', 'instagram', 'facebook']).toContain(m.platform);
        expect(m.views).toBeGreaterThanOrEqual(0);
        expect(m.impressions).toBeGreaterThanOrEqual(0);
        expect(m.likes).toBeGreaterThanOrEqual(0);
        expect(m.comments).toBeGreaterThanOrEqual(0);
        expect(m.shares).toBeGreaterThanOrEqual(0);
      }
    });

    it('generates unified daily snapshot with platform breakdown', async () => {
      const snapshot = await analyticsAggregator.generateDailySnapshot(testWorkspaceId);

      expect(snapshot.workspaceId).toBe(testWorkspaceId);
      expect(snapshot.periodType).toBe('daily');
      expect(snapshot.totalImpressions).toBeGreaterThan(0);
      expect(snapshot.totalReach).toBeGreaterThan(0);
      expect(snapshot.totalEngagements).toBeGreaterThan(0);
      expect(snapshot.avgEngagementRate).toBeGreaterThan(0);

      // Verify platform breakdown structure
      const breakdown = snapshot.platformBreakdown as Record<string, { impressions: number }>;
      expect(breakdown).toHaveProperty('youtube');
      expect(breakdown).toHaveProperty('instagram');
      expect(breakdown).toHaveProperty('facebook');
    });
  });

  describe('2. Post Performance Leaderboard & Reporting', () => {
    it('ranks top performing posts with calculated engagement rates', async () => {
      const leaderboard = await analyticsAggregator.getTopPerformingPosts(testWorkspaceId, 3);

      expect(leaderboard.length).toBeGreaterThanOrEqual(1);
      const topPost = leaderboard[0];
      expect(topPost).toHaveProperty('postId');
      expect(topPost).toHaveProperty('title');
      expect(topPost).toHaveProperty('platform');
      expect(topPost).toHaveProperty('views');
      expect(topPost).toHaveProperty('engagementRate');
      expect(topPost.views).toBeGreaterThan(0);
      expect(topPost.engagementRate).toBeGreaterThan(0);
    });

    it('analyticsService returns rolling trends with multi-platform series', async () => {
      const trends = await analyticsService.getTrends(testWorkspaceId, 7);

      expect(trends.length).toBe(7);
      for (const day of trends) {
        expect(day).toHaveProperty('date');
        expect(day.youtube).toBeGreaterThan(0);
        expect(day.instagram).toBeGreaterThan(0);
        expect(day.facebook).toBeGreaterThan(0);
        expect(day.total).toBe(day.youtube + day.instagram + day.facebook);
      }
    });
  });
});
