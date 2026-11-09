export interface MetricSparkline {
  label: string;
  value: string | number;
  changePercent: number;
  isPositive: boolean;
  history: number[];
}

export interface PlatformMetric {
  platform: 'youtube' | 'instagram' | 'facebook';
  followers: number;
  reach: number;
  engagementRate: number;
  postsPublished: number;
}

export interface AnalyticsOverview {
  totalReach: MetricSparkline;
  totalEngagement: MetricSparkline;
  postsPublished: MetricSparkline;
  averageEngagementRate: MetricSparkline;
  platformBreakdown: PlatformMetric[];
  growthHistory: Array<{
    date: string;
    youtube: number;
    instagram: number;
    facebook: number;
  }>;
}
