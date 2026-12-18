import { AnalyticsSnapshotRecord, AnalyticsMetricRecord } from '../database/repository.js';
import {
  getAnalyticsRepository,
  getPostRepository,
  getSocialAccountRepository,
} from '../database/persistentRepositories.js';
import { isPersistentStoreRequired } from '../config/env.js';
import { connectorRegistry } from '../integrations/core/connectorRegistry.js';
import { SocialIntegrationError } from '../integrations/core/integrationErrors.js';
import { tokenManager } from '../integrations/core/tokenManager.js';
import { SocialPlatform } from '../integrations/core/providerInterface.js';
import { logger } from '../utils/logger.js';

export interface PostPerformanceLeaderboardItem {
  postId: string;
  title: string;
  platform: SocialPlatform;
  publishedAt: string;
  views: number;
  engagements: number;
  engagementRate: number;
  shares: number;
  comments: number;
}

export class AnalyticsAggregator {
  /**
   * Syncs latest performance metrics across all connected social accounts in the workspace.
   */
  public async syncWorkspaceMetrics(
    workspaceId: string,
  ): Promise<{ syncedAccounts: number; totalImpressions: number }> {
    const accounts = await getSocialAccountRepository().listActiveByWorkspace(workspaceId);
    const analyticsRepo = getAnalyticsRepository();

    let syncedAccounts = 0;
    let totalImpressions = 0;
    let notImplementedError: SocialIntegrationError | null = null;
    const now = new Date();
    const startDate = new Date(now.getTime() - 30 * 86400000).toISOString().split('T')[0];
    const endDate = now.toISOString().split('T')[0];

    for (const account of accounts) {
      try {
        const connector = connectorRegistry.get(account.platform);
        const { accessToken } = await tokenManager.getDecryptedTokens(account.id);

        const metrics = await connector.getAnalytics(
          { platformAccountId: account.platformAccountId, accessToken },
          { platformAccountId: account.platformAccountId, startDate, endDate },
        );

        totalImpressions += metrics.impressions;
        syncedAccounts += 1;

        await analyticsRepo.replaceDailyAccountMetric({
          workspaceId,
          socialAccountId: account.id,
          platform: account.platform,
          views: metrics.views,
          likes: metrics.likes,
          comments: metrics.comments,
          shares: metrics.shares,
          impressions: metrics.impressions,
          clicks: metrics.clicks,
          watchTimeSeconds: metrics.watchTimeSeconds,
          rawPayload: metrics.rawPayload,
          recordedAt: new Date().toISOString(),
        });
      } catch (err) {
        if (err instanceof SocialIntegrationError && err.statusCode === 501) {
          notImplementedError = err;
        }
        logger.warn('Failed to sync metrics for social account', {
          accountId: account.id,
          platform: account.platform,
          err,
        });
      }
    }

    if (syncedAccounts === 0 && notImplementedError) {
      throw notImplementedError;
    }

    await this.generateDailySnapshot(workspaceId);

    return {
      syncedAccounts,
      totalImpressions,
    };
  }

  /**
   * Computes and persists unified snapshot for the current day.
   */
  public async generateDailySnapshot(
    workspaceId: string,
    accessToken?: string,
  ): Promise<AnalyticsSnapshotRecord> {
    const todayStr = new Date().toISOString().split('T')[0];
    const periodStart = `${todayStr}T00:00:00.000Z`;
    const periodEnd = `${todayStr}T23:59:59.999Z`;

    const recentMetrics: AnalyticsMetricRecord[] = accessToken
      ? await getAnalyticsRepository().listMetrics(
          workspaceId,
          `${todayStr}T00:00:00.000Z`,
          accessToken,
        )
      : await getAnalyticsRepository().listMetricsForWorker(
          workspaceId,
          `${todayStr}T00:00:00.000Z`,
        );

    let reach = 0;
    let impressions = 0;
    let engagements = 0;

    const breakdown: Record<string, { reach: number; impressions: number; engagements: number }> = {
      youtube: { reach: 0, impressions: 0, engagements: 0 },
      instagram: { reach: 0, impressions: 0, engagements: 0 },
      facebook: { reach: 0, impressions: 0, engagements: 0 },
    };

    for (const m of recentMetrics) {
      impressions += m.impressions;
      const metricReach = m.views > 0 ? m.views : Math.round(m.impressions * 0.75);
      reach += metricReach;
      const eng = m.likes + m.comments + m.shares;
      engagements += eng;

      if (breakdown[m.platform]) {
        breakdown[m.platform].impressions += m.impressions;
        breakdown[m.platform].reach += metricReach;
        breakdown[m.platform].engagements += eng;
      }
    }

    const avgEngagementRate =
      impressions > 0 ? parseFloat(((engagements / impressions) * 100).toFixed(2)) : 0;

    return getAnalyticsRepository().upsertDailySnapshot({
      workspaceId,
      periodType: 'daily',
      periodStart,
      periodEnd,
      totalReach: reach,
      totalImpressions: impressions,
      totalEngagements: engagements,
      avgEngagementRate,
      audienceGrowth: 0,
      platformBreakdown: breakdown,
      recordedAt: new Date().toISOString(),
    });
  }

  /**
   * Retrieves top performing published posts ranked by total engagement and views.
   */
  public async getTopPerformingPosts(
    workspaceId: string,
    limit = 5,
    accessToken?: string,
  ): Promise<PostPerformanceLeaderboardItem[]> {
    const [{ rows: published }, metrics] = await Promise.all([
      getPostRepository().listByWorkspace(
        workspaceId,
        { statuses: ['PUBLISHED'], limit: 50 },
        accessToken,
      ),
      getAnalyticsRepository().listMetrics(workspaceId, undefined, accessToken),
    ]);

    const items = published.map((p) => {
      const postMetrics = metrics.filter((m) => m.postId === p.id);
      const primaryPlatform = (p.targetPlatforms[0] || 'instagram') as SocialPlatform;

      let views = postMetrics.reduce((acc, m) => acc + m.views, 0);
      let likes = postMetrics.reduce((acc, m) => acc + m.likes, 0);
      let comments = postMetrics.reduce((acc, m) => acc + m.comments, 0);
      let shares = postMetrics.reduce((acc, m) => acc + m.shares, 0);

      // In local test sandbox (when post-level webhook metrics have not been ingested separately),
      // derive deterministic attribution from synced platform metrics rather than random jitter.
      if (views === 0 && !isPersistentStoreRequired()) {
        const platformMetrics = metrics.filter((m) => m.platform === primaryPlatform);
        const totalPlatformViews = platformMetrics.reduce((acc, m) => acc + m.views, 0);
        const totalPlatformLikes = platformMetrics.reduce((acc, m) => acc + m.likes, 0);
        const totalPlatformComments = platformMetrics.reduce((acc, m) => acc + m.comments, 0);
        const totalPlatformShares = platformMetrics.reduce((acc, m) => acc + m.shares, 0);
        const divisor = Math.max(1, published.length);
        views = Math.round(totalPlatformViews / divisor);
        likes = Math.round(totalPlatformLikes / divisor);
        comments = Math.round(totalPlatformComments / divisor);
        shares = Math.round(totalPlatformShares / divisor);
      }

      const engagements = likes + comments + shares;
      const rate = views > 0 ? parseFloat(((engagements / views) * 100).toFixed(2)) : 0;

      return {
        postId: p.id,
        title: p.title || 'Untitled Post',
        platform: primaryPlatform,
        publishedAt: p.publishedAt || p.createdAt,
        views,
        engagements,
        engagementRate: rate,
        shares,
        comments,
      };
    });

    return items.sort((a, b) => b.views - a.views || b.engagements - a.engagements).slice(0, limit);
  }
}

export const analyticsAggregator = new AnalyticsAggregator();
