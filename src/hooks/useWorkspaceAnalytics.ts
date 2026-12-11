'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useDemoStore } from '@/store/demo-store';
import {
  httpAnalyticsService,
  AnalyticsSummaryResponse,
  AnalyticsTrendPointResponse,
  PlatformBreakdownItemResponse,
  AnalyticsLeaderboardItemResponse,
} from '@/adapters/http-api-adapter';
import type { AnalyticsOverview } from '@/types/analytics';

export type DateRangeWindow = '7d' | '30d' | '90d';

export function useWorkspaceAnalytics(range: DateRangeWindow = '30d') {
  const { authMode } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const demo = useDemoStore();

  const [summary, setSummary] = useState<AnalyticsSummaryResponse | null>(null);
  const [trends, setTrends] = useState<AnalyticsTrendPointResponse[]>([]);
  const [breakdown, setBreakdown] = useState<Record<string, PlatformBreakdownItemResponse>>({});
  const [leaderboard, setLeaderboard] = useState<AnalyticsLeaderboardItemResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqSeqRef = useRef(0);

  const isAuthenticated = authMode === 'authenticated';
  const days = range === '90d' ? 90 : range === '30d' ? 30 : 7;

  const refreshAnalytics = useCallback(async () => {
    if (!isAuthenticated || !currentWorkspace?.id) return;
    const reqId = ++reqSeqRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const [sumRes, trendRes, breakdownRes, leaderboardRes] = await Promise.all([
        httpAnalyticsService.getSummary(currentWorkspace.id),
        httpAnalyticsService.getTrends(currentWorkspace.id, days),
        httpAnalyticsService.getBreakdown(currentWorkspace.id),
        httpAnalyticsService.getLeaderboard(currentWorkspace.id, 10),
      ]);
      if (reqId !== reqSeqRef.current) return;
      setSummary(sumRes);
      setTrends(trendRes);
      setBreakdown(breakdownRes);
      setLeaderboard(leaderboardRes);
    } catch (err) {
      if (reqId !== reqSeqRef.current) return;
      setError(err instanceof Error ? err.message : 'Unable to load workspace analytics');
    } finally {
      if (reqId === reqSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, [isAuthenticated, currentWorkspace?.id, days]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshAnalytics();
    } else {
      reqSeqRef.current++;
      setSummary(null);
      setTrends([]);
      setBreakdown({});
      setLeaderboard([]);
      setError(null);
      setIsLoading(false);
    }
  }, [isAuthenticated, refreshAnalytics]);

  const syncWorkspaceMetrics = useCallback(async () => {
    if (!isAuthenticated || !currentWorkspace?.id) return;
    setError(null);
    try {
      await httpAnalyticsService.syncMetrics(currentWorkspace.id);
      await refreshAnalytics();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sync workspace analytics');
    }
  }, [isAuthenticated, currentWorkspace?.id, refreshAnalytics]);

  const liveOverview: AnalyticsOverview = useMemo(() => {
    return {
      totalReach: {
        label: 'Total Reach',
        value: Number(summary?.totalReach ?? 0).toLocaleString(),
        changePercent: 0,
        isPositive: true,
        history: [],
      },
      totalEngagement: {
        label: 'Total Engagement',
        value: Number(summary?.totalEngagements ?? 0).toLocaleString(),
        changePercent: 0,
        isPositive: true,
        history: [],
      },
      postsPublished: {
        label: 'Posts Published',
        value: 0,
        changePercent: 0,
        isPositive: true,
        history: [],
      },
      averageEngagementRate: {
        label: 'Average Engagement Rate',
        value: `${Number(summary?.avgEngagementRate ?? 0)}%`,
        changePercent: 0,
        isPositive: true,
        history: [],
      },
      growthHistory: Array.isArray(trends)
        ? trends.map((t) => ({
            date: t.date,
            youtube: t.youtube,
            instagram: t.instagram,
            facebook: t.facebook,
          }))
        : [],
      platformBreakdown: (['youtube', 'instagram', 'facebook'] as const).map((platform) => ({
        platform,
        reach: breakdown[platform]?.reach || 0,
        engagementRate: breakdown[platform]?.engagement || 0,
        followers: 0,
        postsPublished: 0,
      })),
    };
  }, [summary, trends, breakdown]);

  return {
    analytics: isAuthenticated ? liveOverview : demo.analytics,
    provenance: isAuthenticated ? (summary?.provenance ?? 'unconnected') : 'sandbox_demo',
    breakdown: isAuthenticated ? breakdown : {},
    leaderboard: isAuthenticated ? leaderboard : [],
    isAuthenticated,
    isLoading,
    error,
    refreshAnalytics,
    syncWorkspaceMetrics,
  };
}
