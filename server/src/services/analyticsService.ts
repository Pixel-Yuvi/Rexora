export interface AnalyticsSummary {
  totalReach: number;
  totalImpressions: number;
  totalEngagements: number;
  avgEngagementRate: number;
  audienceGrowth: number;
  period: string;
}

export interface AnalyticsTrendPoint {
  date: string;
  youtube: number;
  instagram: number;
  facebook: number;
  total: number;
}

export class AnalyticsService {
  async getSummary(_workspaceId: string): Promise<AnalyticsSummary> {
    return {
      totalReach: 84320,
      totalImpressions: 142580,
      totalEngagements: 12840,
      avgEngagementRate: 4.9,
      audienceGrowth: 480,
      period: 'last_30_days',
    };
  }

  async getTrends(_workspaceId: string, days = 7): Promise<AnalyticsTrendPoint[]> {
    const points: AnalyticsTrendPoint[] = [];
    const now = Date.now();

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      const dateStr = d.toISOString().split('T')[0];
      const yt = Math.floor(2500 + Math.sin(i) * 800 + Math.random() * 400);
      const ig = Math.floor(1800 + Math.cos(i) * 500 + Math.random() * 300);
      const fb = Math.floor(800 + Math.random() * 200);

      points.push({
        date: dateStr,
        youtube: yt,
        instagram: ig,
        facebook: fb,
        total: yt + ig + fb,
      });
    }

    return points;
  }

  async getPlatformBreakdown(_workspaceId: string): Promise<Record<string, { share: number; reach: number; engagement: number }>> {
    return {
      youtube: { share: 48, reach: 42000, engagement: 5.2 },
      instagram: { share: 36, reach: 31000, engagement: 4.8 },
      facebook: { share: 16, reach: 11320, engagement: 3.4 },
    };
  }
}

export const analyticsService = new AnalyticsService();
