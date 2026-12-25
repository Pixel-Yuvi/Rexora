'use client';

import React, { useRef, useState } from 'react';
import { useDrawer } from '@/hooks/useDrawer';
import { useWorkspacePosts } from '@/hooks/useWorkspacePosts';
import { useWorkspaceChannels } from '@/hooks/useWorkspaceChannels';
import { useWorkspaceAnalytics, DateRangeWindow } from '@/hooks/useWorkspaceAnalytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { EmptyState } from '@/components/ui/empty-state';
import { DEMOGRAPHIC_DATA } from '@/mocks/analytics';
import { useToast } from '@/components/ui/toast';
import { useAnimeStagger } from '@/lib/motion';
import { Download, Users, Sparkles, Clock, RefreshCw } from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const AnalyticsPage: React.FC = () => {
  const { openDrawer } = useDrawer();
  const { addToast } = useToast();
  const { posts } = useWorkspacePosts();
  const { channels } = useWorkspaceChannels();

  const [activeTab, setActiveTab] = useState<'combined' | 'youtube' | 'instagram' | 'facebook'>(
    'combined',
  );
  const [dateRange, setDateRange] = useState<DateRangeWindow>('30d');
  const [isSyncingMetrics, setIsSyncingMetrics] = useState(false);

  const { analytics, provenance, breakdown, leaderboard, isAuthenticated, syncWorkspaceMetrics } =
    useWorkspaceAnalytics(dateRange);

  const pageRef = useRef<HTMLDivElement>(null);
  useAnimeStagger(pageRef, '[data-anime-stagger]', [activeTab]);

  const publishedPosts = posts
    .filter((p) => p.status === 'published' || p.likesCount)
    .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));

  const liveReachForTab =
    activeTab === 'combined'
      ? analytics.totalReach.value
      : (breakdown[activeTab]?.reach ?? 0).toLocaleString();

  const liveEngagementRateForTab =
    activeTab === 'combined'
      ? analytics.averageEngagementRate.value
      : `${breakdown[activeTab]?.engagement ?? 0}%`;

  const handleSyncMetrics = async () => {
    setIsSyncingMetrics(true);
    try {
      await syncWorkspaceMetrics();
      addToast({
        type: 'success',
        title: 'Metrics Synchronized',
        message: 'Analytics snapshot refreshed from connected workspace channels.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Analytics Sync Failed',
        message: err instanceof Error ? err.message : 'Unable to sync metrics.',
      });
    } finally {
      setIsSyncingMetrics(false);
    }
  };

  const handleExportCsv = () => {
    const headers = 'Post ID,Author,Platform,Status,Likes,Comments,Views,Created At\n';
    const rows = publishedPosts
      .map(
        (p) =>
          `"${p.id}","${p.authorName}","${p.targetChannels[0]?.platform || 'all'}","${p.status}",${p.likesCount || 0},${p.commentsCount || 0},${p.viewsCount || 0},"${p.createdAt}"`,
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `rexora-analytics-${activeTab}-${dateRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'Report Downloaded',
      message: `Exported ${publishedPosts.length} posts to CSV format.`,
    });
  };

  return (
    <div ref={pageRef} className="space-y-6">
      <div
        data-anime-stagger
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground font-heading">
              Cross-Network Analytics Intelligence
            </h1>
            <Badge
              variant="outline"
              className="border-primary/40 text-primary font-mono text-[10px]"
            >
              {isAuthenticated
                ? provenance === 'live_synced'
                  ? 'LIVE SYNCED POSTGRES'
                  : 'UNCONNECTED CHANNELS'
                : 'SANDBOX TELEMETRY'}
            </Badge>
          </div>
          <p className="text-xs text-muted font-mono mt-0.5">
            {isAuthenticated
              ? `Live workspace telemetry across connected channels (${dateRange.toUpperCase()} window)`
              : `Simulated agency telemetry across YouTube, Instagram, and Facebook (${dateRange.toUpperCase()} window)`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-surface p-1 rounded-lg border border-border">
            {(['7d', '30d', '90d'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setDateRange(r)}
                className={`px-3 py-1 rounded-md text-xs font-mono font-medium uppercase transition-colors ${
                  dateRange === r
                    ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                Last {r}
              </button>
            ))}
          </div>

          {isAuthenticated && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => void handleSyncMetrics()}
              disabled={isSyncingMetrics}
              className="gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingMetrics ? 'animate-spin' : ''}`} />
              Sync Metrics
            </Button>
          )}

          <Button size="sm" variant="outline" onClick={handleExportCsv} className="gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Network Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-1 overflow-x-auto no-scrollbar">
        {[
          {
            id: 'combined' as const,
            label: 'Combined Omnichannel',
            badge: isAuthenticated ? `${analytics.totalReach.value} Reach` : '1.42M Reach',
          },
          {
            id: 'youtube' as const,
            label: 'YouTube Deep-Dive',
            badge: isAuthenticated
              ? `${channels.filter((c) => c.platform === 'youtube').length} Linked`
              : '142.8K Subs',
          },
          {
            id: 'instagram' as const,
            label: 'Instagram Deep-Dive',
            badge: isAuthenticated
              ? `${channels.filter((c) => c.platform === 'instagram').length} Linked`
              : '84.3K Followers',
          },
          {
            id: 'facebook' as const,
            label: 'Facebook Deep-Dive',
            badge: isAuthenticated
              ? `${channels.filter((c) => c.platform === 'facebook').length} Linked`
              : '39.5K Page Fans',
          },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-2 rounded-xl text-xs font-medium transition-all flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-primary/10 border border-primary text-primary font-semibold shadow-xs'
                : 'bg-surface border border-transparent text-muted hover:text-foreground'
            }`}
          >
            <span>{tab.label}</span>
            <span className="text-[10px] font-mono opacity-80">({tab.badge})</span>
          </button>
        ))}
      </div>

      {/* Metric Band */}
      <section
        data-anime-stagger
        aria-label="Channel Telemetry Metrics"
        className="rounded-xl border border-border bg-surface grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border"
      >
        <div className="p-4 sm:p-5 space-y-1">
          <div className="text-xs text-muted font-medium">Aggregated Net Reach</div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-heading text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {isAuthenticated
                ? liveReachForTab
                : activeTab === 'youtube'
                  ? '785,000'
                  : activeTab === 'instagram'
                    ? '462,000'
                    : activeTab === 'facebook'
                      ? '181,500'
                      : String(analytics.totalReach.value)}
            </span>
            {!isAuthenticated && (
              <span className="text-xs font-mono text-success tabular-nums">
                +{analytics.totalReach.changePercent}%
              </span>
            )}
          </div>
          <div className="text-xs text-muted">vs previous {dateRange.toUpperCase()} window</div>
        </div>

        <div className="p-4 sm:p-5 space-y-1">
          <div className="text-xs text-muted font-medium">Audience Engagements</div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-heading text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {isAuthenticated
                ? String(analytics.totalEngagement.value)
                : activeTab === 'youtube'
                  ? '42,400'
                  : activeTab === 'instagram'
                    ? '31,800'
                    : activeTab === 'facebook'
                      ? '10,120'
                      : String(analytics.totalEngagement.value)}
            </span>
            {!isAuthenticated && (
              <span className="text-xs font-mono text-success tabular-nums">
                +{analytics.totalEngagement.changePercent}%
              </span>
            )}
          </div>
          <div className="text-xs text-muted">Interactions across posts &amp; reels</div>
        </div>

        <div className="p-4 sm:p-5 space-y-1">
          <div className="text-xs text-muted font-medium">Avg Engagement Rate</div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-heading text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {isAuthenticated
                ? liveEngagementRateForTab
                : activeTab === 'youtube'
                  ? '5.40%'
                  : activeTab === 'instagram'
                    ? '6.20%'
                    : activeTab === 'facebook'
                      ? '2.80%'
                      : String(analytics.averageEngagementRate.value)}
            </span>
            {!isAuthenticated && (
              <span className="text-xs font-mono text-success tabular-nums">
                +{analytics.averageEngagementRate.changePercent}%
              </span>
            )}
          </div>
          <div className="text-xs text-muted">Normalized per impression</div>
        </div>

        <div className="p-4 sm:p-5 space-y-1">
          <div className="text-xs text-muted font-medium">Total Publications</div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-heading text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {publishedPosts.length}
            </span>
            <span className="text-xs font-mono text-primary tabular-nums">
              {posts.filter((p) => p.status === 'scheduled').length} queued
            </span>
          </div>
          <div className="text-xs text-muted">Published + queued dispatches</div>
        </div>
      </section>

      {/* Charts Grid */}
      <div data-anime-stagger className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 border-border bg-surface">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">
              Net Reach &amp; Impressions Velocity
            </CardTitle>
            <p className="text-xs text-muted font-mono">Daily cumulative views across channels</p>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={analytics.growthHistory}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    stroke="var(--color-muted)"
                    fontSize={11}
                    fontFamily="monospace"
                    tickLine={false}
                  />
                  <YAxis
                    stroke="var(--color-muted)"
                    fontSize={11}
                    fontFamily="monospace"
                    tickLine={false}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-surface-elevated)',
                      borderColor: 'var(--color-border)',
                      borderRadius: '10px',
                      color: 'var(--color-foreground)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey={
                      activeTab === 'youtube'
                        ? 'youtube'
                        : activeTab === 'instagram'
                          ? 'instagram'
                          : activeTab === 'facebook'
                            ? 'facebook'
                            : 'youtube'
                    }
                    name="Views & Reach"
                    stroke="var(--color-primary)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#areaGradient)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5 border-border bg-surface">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Platform Engagement Split</CardTitle>
            <p className="text-xs text-muted font-mono">Reach vs Engagement distribution</p>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.platformBreakdown}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <XAxis
                    dataKey="platform"
                    stroke="var(--color-muted)"
                    fontSize={11}
                    fontFamily="monospace"
                    tickLine={false}
                  />
                  <YAxis
                    width={42}
                    stroke="var(--color-muted)"
                    fontSize={11}
                    fontFamily="monospace"
                    tickLine={false}
                    tickFormatter={(v: number) =>
                      v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)
                    }
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-surface-elevated)',
                      borderColor: 'var(--color-border)',
                      borderRadius: '10px',
                      color: 'var(--color-foreground)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="reach"
                    name="Net Reach"
                    fill="var(--color-primary)"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="followers"
                    name="Followers"
                    fill="var(--color-accent-warm)"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sandbox-only vs Authenticated Demographics / Insights */}
      {isAuthenticated ? (
        <Card className="border-border bg-surface">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>Workspace Signal Status</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <EmptyState
              title={
                provenance === 'live_synced'
                  ? 'Live channel metrics synced'
                  : 'Audience demographics require connected OAuth insights'
              }
              description="Connect your YouTube, Instagram, or Facebook accounts and click Sync Metrics to ingest real audience reach, impressions, and post engagement."
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <div data-anime-stagger className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-5 border-primary/30 bg-surface">
              <CardHeader className="pb-2 border-b border-border/60">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span>Your Weekly Takeaway (Sandbox)</span>
                </CardTitle>
                <p className="text-xs text-muted font-mono">
                  Simulated signal preview for sandbox exploration
                </p>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-border">
                <div className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      Top Channel Momentum
                    </div>
                    <div className="text-xs text-muted mt-0.5">
                      YouTube Shorts led organic reach (+18.4% WoW)
                    </div>
                  </div>
                  <Badge variant="success" className="text-[10px] font-mono tabular-nums">
                    +18.4%
                  </Badge>
                </div>
                <div className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-primary shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-foreground">
                        Best Window: 18:00–20:30 IST
                      </div>
                      <div className="text-xs text-muted mt-0.5">
                        6.2% engagement lift on 9:16 vertical cuts
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-[10px] font-mono text-primary border-primary/40"
                  >
                    PEAK
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-7 border-border bg-surface">
              <CardHeader className="pb-2 border-b border-border/60">
                <CardTitle className="text-sm font-semibold">
                  Optimal Posting Heatmap (7D Peak Matrix)
                </CardTitle>
                <p className="text-xs text-muted font-mono">Sandbox posting activity windows</p>
              </CardHeader>
              <CardContent className="pt-4 space-y-2">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, dIdx) => (
                  <div
                    key={day}
                    className="grid grid-cols-12 items-center gap-1.5 text-[10px] font-mono"
                  >
                    <span className="col-span-1 text-muted">{day}</span>
                    {Array.from({ length: 11 }).map((_, slotIdx) => {
                      const weight = ((dIdx * 3 + slotIdx * 5) % 10) / 10;
                      const bgClass =
                        weight >= 0.8
                          ? 'bg-primary shadow-specular-teal'
                          : weight >= 0.5
                            ? 'bg-primary/50'
                            : weight >= 0.25
                              ? 'bg-primary/20'
                              : 'bg-surface-elevated';
                      return (
                        <div
                          key={slotIdx}
                          title={`${day} ${String(8 + slotIdx).padStart(2, '0')}:00`}
                          className={`h-4 rounded-sm border border-border/40 ${bgClass}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Card className="border-border bg-surface">
              <CardHeader className="pb-2 border-b border-border/60">
                <CardTitle className="text-xs font-semibold uppercase font-mono text-muted flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-primary" />
                  <span>Age Demographics</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-3 space-y-2.5">
                {DEMOGRAPHIC_DATA.ageGroups.map((item) => (
                  <div key={item.group} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-muted">{item.group}</span>
                      <span className="font-semibold text-foreground">{item.percentage}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-border bg-surface">
              <CardHeader className="pb-2 border-b border-border/60">
                <CardTitle className="text-xs font-semibold uppercase font-mono text-muted">
                  Top Geographic Markets
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-3 space-y-3">
                {DEMOGRAPHIC_DATA.topCountries.map((c) => (
                  <div key={c.country} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{c.flag}</span>
                      <span className="text-foreground font-medium">{c.country}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <div className="w-20 h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-400 rounded-full"
                          style={{ width: `${c.percentage * 2}%` }}
                        />
                      </div>
                      <span className="text-foreground font-semibold w-8 text-right">
                        {c.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-border bg-surface">
              <CardHeader className="pb-2 border-b border-border/60">
                <CardTitle className="text-xs font-semibold uppercase font-mono text-muted">
                  Gender Distribution
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-3 space-y-4">
                <div className="w-full h-4 rounded-full overflow-hidden flex">
                  <div style={{ width: '58%' }} className="bg-primary" title="Male: 58%" />
                  <div style={{ width: '39%' }} className="bg-info" title="Female: 39%" />
                  <div style={{ width: '3%' }} className="bg-amber-400" title="Other: 3%" />
                </div>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Male
                    </span>
                    <span className="font-semibold text-foreground">58%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-info" /> Female
                    </span>
                    <span className="font-semibold text-foreground">39%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Non-binary / Other
                    </span>
                    <span className="font-semibold text-foreground">3%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Top Performing Content Leaderboard */}
      <Card className="border-border bg-surface overflow-hidden">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">
            Top Performing Content Leaderboard
          </CardTitle>
          <p className="text-xs text-muted font-mono">
            Ranked by impressions and audience engagement
          </p>
        </CardHeader>
        <CardContent className="p-0">
          {isAuthenticated ? (
            leaderboard.length === 0 ? (
              <div className="p-6 text-center text-xs font-mono text-muted">
                No published post metrics recorded yet.
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-surface-elevated/60">
                  <TableRow>
                    <TableHead className="w-12 text-center font-mono">#</TableHead>
                    <TableHead>Post Title &amp; Channel</TableHead>
                    <TableHead className="w-28 text-right">Views</TableHead>
                    <TableHead className="w-28 text-right">Engagements</TableHead>
                    <TableHead className="w-24 text-center">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaderboard.slice(0, 5).map((item, idx) => (
                    <TableRow
                      key={item.postId}
                      className="hover:bg-surface-elevated/40 transition-colors"
                    >
                      <TableCell className="text-center font-mono font-bold text-muted">
                        0{idx + 1}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-foreground line-clamp-1">
                            {item.title}
                          </p>
                          <Badge variant="outline" className="text-[10px] font-mono px-1 py-0">
                            {item.platform.toUpperCase()}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold text-emerald-400 text-xs">
                        {item.views.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-foreground">
                        {item.engagements.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openDrawer(item.postId)}
                          className="text-xs text-primary hover:bg-primary/10"
                        >
                          Inspect
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          ) : (
            <Table>
              <TableHeader className="bg-surface-elevated/60">
                <TableRow>
                  <TableHead className="w-12 text-center font-mono">#</TableHead>
                  <TableHead className="w-16">Preview</TableHead>
                  <TableHead>Post Caption &amp; Channels</TableHead>
                  <TableHead className="w-28 text-right">Reach / Views</TableHead>
                  <TableHead className="w-24 text-right">Likes</TableHead>
                  <TableHead className="w-24 text-right">Comments</TableHead>
                  <TableHead className="w-24 text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {publishedPosts.slice(0, 5).map((post, index) => (
                  <TableRow
                    key={post.id}
                    className="hover:bg-surface-elevated/40 transition-colors"
                  >
                    <TableCell className="text-center font-mono font-bold text-muted">
                      0{index + 1}
                    </TableCell>
                    <TableCell>
                      {post.thumbnailUrl ? (
                        <img
                          src={post.thumbnailUrl}
                          alt="thumb"
                          className="w-10 h-10 rounded-md object-cover border border-border"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-md border border-dashed border-border flex items-center justify-center text-[9px] font-mono text-muted">
                          TEXT
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-foreground line-clamp-1">
                          {post.masterCaption}
                        </p>
                        <div className="flex items-center gap-1.5">
                          {post.targetChannels.map((c) => (
                            <Badge
                              key={c.channelId}
                              variant="outline"
                              className="text-[10px] font-mono px-1 py-0"
                            >
                              {c.platform.toUpperCase()}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-emerald-400 text-xs">
                      {post.viewsCount?.toLocaleString() || '14.2K'}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-foreground">
                      {post.likesCount?.toLocaleString() || '890'}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-foreground">
                      {post.commentsCount || 12}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openDrawer(post.id)}
                        className="text-xs text-primary hover:bg-primary/10"
                      >
                        Inspect
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
