'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDrawer } from '@/hooks/useDrawer';
import { useAuth } from '@/app/providers/AuthProvider';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useDemoStore } from '@/store/demo-store';
import { useWorkspacePosts } from '@/hooks/useWorkspacePosts';
import { useWorkspaceChannels } from '@/hooks/useWorkspaceChannels';
import { useWorkspaceAnalytics } from '@/hooks/useWorkspaceAnalytics';
import { httpActivityService } from '@/adapters/http-api-adapter';
import type { ActivityLogEntry } from '@/mocks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import {
  ArrowUpRight,
  CalendarClock,
  Clock,
  Plus,
  RefreshCw,
  Scissors,
  ShieldCheck,
} from 'lucide-react';
import { AnimatedTabs } from '@/components/ui/MotionPrimitives';
import { AnimeCounter, useAnimeStagger } from '@/lib/motion';
import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const OverviewPage: React.FC = () => {
  const { openDrawer } = useDrawer();
  const { authMode } = useAuth();
  const { activity: demoActivity } = useDemoStore();
  const { currentWorkspace } = useWorkspace();
  const { posts } = useWorkspacePosts();
  const { channels, syncChannel } = useWorkspaceChannels();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d');
  const { analytics, provenance } = useWorkspaceAnalytics(timeRange);
  const { addToast } = useToast();
  const router = useRouter();

  const isAuthenticated = authMode === 'authenticated';
  const [liveActivity, setLiveActivity] = useState<ActivityLogEntry[]>([]);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  useAnimeStagger(pageRef, '[data-anime-stagger]', []);

  useEffect(() => {
    if (!isAuthenticated || !currentWorkspace?.id) {
      setLiveActivity([]);
      return;
    }
    let cancelled = false;
    httpActivityService
      .listActivity(currentWorkspace.id, 5)
      .then((rows) => {
        if (!cancelled) setLiveActivity(rows);
      })
      .catch(() => {
        if (!cancelled) setLiveActivity([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, currentWorkspace?.id]);

  const upcomingPosts = posts.filter((p) => p.status === 'scheduled').slice(0, 4);

  const rangeFactor = isAuthenticated
    ? 1
    : timeRange === '7d'
      ? 1
      : timeRange === '30d'
        ? 1.18
        : 1.36;
  const growthData = analytics.growthHistory.map((pt) => ({
    ...pt,
    youtube: Math.round(pt.youtube * rangeFactor),
    instagram: Math.round(pt.instagram * rangeFactor),
    facebook: Math.round(pt.facebook * rangeFactor),
  }));

  const ytFollowers = channels
    .filter((c) => c.platform === 'youtube')
    .reduce((acc, c) => acc + c.followersCount, 0);
  const igFollowers = channels
    .filter((c) => c.platform === 'instagram')
    .reduce((acc, c) => acc + c.followersCount, 0);
  const fbFollowers = channels
    .filter((c) => c.platform === 'facebook')
    .reduce((acc, c) => acc + c.followersCount, 0);
  const rawTotalFollowers = ytFollowers + igFollowers + fbFollowers;
  const totalFollowers = isAuthenticated ? rawTotalFollowers : Math.max(1, rawTotalFollowers);

  const channelShares = isAuthenticated
    ? [
        { name: 'YouTube', value: ytFollowers, color: '#1B4D42' },
        { name: 'Instagram', value: igFollowers, color: '#B8864B' },
        { name: 'Facebook', value: fbFollowers, color: '#5B7686' },
      ]
    : [
        { name: 'YouTube', value: ytFollowers || 142800, color: '#1B4D42' },
        { name: 'Instagram', value: igFollowers || 84350, color: '#B8864B' },
        { name: 'Facebook', value: fbFollowers || 39520, color: '#5B7686' },
      ];

  const activeChannelsCount = channels.filter((c) => c.status === 'active').length;
  const activity = isAuthenticated ? liveActivity : demoActivity;

  const handleSync = async (channelId: string, handle: string) => {
    setIsSyncing(channelId);
    try {
      await syncChannel(channelId);
      addToast({
        type: 'success',
        title: 'Channel Synchronized',
        message: `Telemetry and tokens updated for ${handle}.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Sync Failed',
        message: err instanceof Error ? err.message : `Unable to sync ${handle}.`,
      });
    } finally {
      setIsSyncing(null);
    }
  };

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Header Row — Clear Hierarchy + Primary Action */}
      <div
        data-anime-stagger
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <h1 className="font-heading text-3xl sm:text-[2.1rem] font-normal tracking-[-0.025em] text-foreground">
            Workspace overview
          </h1>
          <p className="text-sm text-muted mt-0.5">
            {currentWorkspace.name} · {currentWorkspace.timezone || 'Asia/Kolkata'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/app/${currentWorkspace.slug}/calendar`)}
            className="gap-1.5"
          >
            <CalendarClock className="h-3.5 w-3.5" />
            <span>Calendar Queue</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/app/${currentWorkspace.slug}/studio`)}
            className="gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Post</span>
          </Button>
          <Button
            size="sm"
            onClick={() => router.push(`/app/${currentWorkspace.slug}/creative-studio`)}
            className="gap-1.5"
          >
            <Scissors className="h-3.5 w-3.5" />
            <span>Clip Short</span>
          </Button>
        </div>
      </div>

      {/* Unified Metric Hairline Band */}
      <section
        data-anime-stagger
        aria-label="Workspace Key Metrics"
        className="rounded-2xl border border-border/90 bg-surface/90 backdrop-blur-md shadow-[0_18px_50px_-24px_rgba(0,0,0,0.65)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border/80"
      >
        <div className="p-4 sm:p-5 space-y-1">
          <div className="text-xs text-muted font-medium">Total Net Reach</div>
          <div className="flex items-baseline justify-between gap-2">
            <div className="font-heading text-2xl font-bold tracking-tight text-foreground">
              <AnimeCounter value={String(analytics.totalReach.value)} />
            </div>
            <span className="text-xs font-mono text-success">
              {isAuthenticated
                ? provenance === 'live_synced'
                  ? 'LIVE'
                  : 'UNCONNECTED'
                : `+${analytics.totalReach.changePercent}%`}
            </span>
          </div>
          <div className="text-xs text-muted">
            {isAuthenticated && provenance === 'unconnected'
              ? 'Sync connected channels for metrics'
              : '30-day cumulative delivery'}
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-1">
          <div className="text-xs text-muted font-medium">Total Audience</div>
          <div className="flex items-baseline justify-between gap-2">
            <div className="font-heading text-2xl font-bold tracking-tight text-foreground">
              <AnimeCounter
                value={
                  totalFollowers >= 1000
                    ? `${(totalFollowers / 1000).toFixed(1)}K`
                    : String(totalFollowers)
                }
              />
            </div>
            <span className="text-xs font-mono text-success">
              {isAuthenticated ? `${channels.length} linked` : '+5.2%'}
            </span>
          </div>
          <div className="text-xs text-muted">Across {channels.length} connected properties</div>
        </div>

        <div className="p-4 sm:p-5 space-y-1">
          <div className="text-xs text-muted font-medium">Engagement Rate</div>
          <div className="flex items-baseline justify-between gap-2">
            <div className="font-heading text-2xl font-bold tracking-tight text-foreground">
              <AnimeCounter value={String(analytics.averageEngagementRate.value)} />
            </div>
            <span className="text-xs font-mono text-success">
              {isAuthenticated ? 'SYNCED' : `+${analytics.averageEngagementRate.changePercent}%`}
            </span>
          </div>
          <div className="text-xs text-muted">
            {analytics.totalEngagement.value} total interactions
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-1">
          <div className="text-xs text-muted font-medium">Dispatch &amp; Health</div>
          <div className="flex items-baseline justify-between gap-2">
            <div className="font-heading text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {upcomingPosts.length} Queued
            </div>
            <span className="text-xs font-mono text-primary">
              {activeChannelsCount}/{channels.length} live
            </span>
          </div>
          <div className="text-xs text-muted">
            {channels.length === 0
              ? 'No channels connected yet'
              : channels.length - activeChannelsCount > 0
                ? `${channels.length - activeChannelsCount} channel needs attention`
                : 'All OAuth tokens healthy'}
          </div>
        </div>
      </section>

      {/* Primary Asymmetric Workspace Focus */}
      <div data-anime-stagger className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-8 border-border bg-surface">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border/70">
            <div>
              <CardTitle className="text-base font-semibold">Audience Reach Trajectory</CardTitle>
              <p className="text-xs text-muted mt-0.5">
                Daily reach distribution by channel ({timeRange.toUpperCase()} window)
              </p>
            </div>
            <AnimatedTabs
              value={timeRange}
              onChange={setTimeRange}
              options={[
                { id: '7d', label: <span className="font-mono uppercase">7D</span> },
                { id: '30d', label: <span className="font-mono uppercase">30D</span> },
                { id: '90d', label: <span className="font-mono uppercase">90D</span> },
              ]}
            />
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sageReach" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1B4D42" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#1B4D42" stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="slateReach" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B8864B" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#B8864B" stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="deepSageReach" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5B7686" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#5B7686" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.7} />
                  <XAxis
                    dataKey="date"
                    stroke="var(--color-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--color-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      borderRadius: '10px',
                      color: 'var(--color-foreground)',
                      fontSize: '12px',
                      boxShadow: '0 10px 28px -12px rgba(28, 26, 23, 0.16)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="youtube"
                    name="YouTube"
                    stroke="#1B4D42"
                    strokeWidth={2.25}
                    fillOpacity={1}
                    fill="url(#sageReach)"
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="instagram"
                    name="Instagram"
                    stroke="#B8864B"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#slateReach)"
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="facebook"
                    name="Facebook"
                    stroke="#5B7686"
                    strokeWidth={1.75}
                    fillOpacity={1}
                    fill="url(#deepSageReach)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-border/60 text-xs font-mono">
              {channelShares.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-muted">{item.name}</span>
                  <span className="text-foreground font-semibold tabular-nums">
                    {(item.value / 1000).toFixed(1)}k (
                    {totalFollowers > 0 ? Math.round((item.value / totalFollowers) * 100) : 0}%)
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Scheduled Queue + Tools */}
        <Card className="lg:col-span-4 border-border bg-surface flex flex-col justify-between">
          <CardHeader className="pb-3 border-b border-border/70 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <span>Next Dispatches</span>
              </CardTitle>
              <p className="text-xs text-muted mt-0.5">Inspect queued posts or jump to tools</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push(`/app/${currentWorkspace.slug}/calendar`)}
              className="text-xs gap-1 text-primary px-2"
            >
              <span>All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Button>
          </CardHeader>

          <CardContent className="pt-0 flex-1 flex flex-col justify-between divide-y divide-border/70">
            <div className="divide-y divide-border/70">
              {upcomingPosts.length === 0 ? (
                <p className="text-xs text-muted font-mono py-8 text-center">
                  Queue is currently clear.
                </p>
              ) : (
                upcomingPosts.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => openDrawer(post.id)}
                    className="w-full text-left py-3.5 px-1 hover:bg-surface-elevated/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors space-y-1.5 group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {post.targetChannels.map((c) => (
                          <Badge
                            key={c.channelId}
                            variant="outline"
                            className="text-[11px] font-mono px-1.5 py-0 border-border text-muted"
                          >
                            {c.platform === 'youtube'
                              ? 'YT'
                              : c.platform === 'instagram'
                                ? 'IG'
                                : 'FB'}
                          </Badge>
                        ))}
                      </div>
                      <span className="text-xs font-mono text-primary tabular-nums">
                        {post.scheduledAt
                          ? new Date(post.scheduledAt).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Queued'}
                      </span>
                    </div>
                    <p className="text-[13px] text-foreground font-medium line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                      {post.masterCaption}
                    </p>
                  </button>
                ))
              )}
            </div>

            <div className="pt-3 divide-y divide-border/60">
              <button
                type="button"
                onClick={() => router.push(`/app/${currentWorkspace.slug}/creative-studio`)}
                className="w-full py-2.5 flex items-center justify-between text-xs hover:text-primary transition-colors group"
              >
                <span className="flex items-center gap-2 font-medium text-foreground group-hover:text-primary">
                  <Scissors className="w-3.5 h-3.5 text-primary" />
                  <span>Open Creative Studio Video Clipper</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-muted group-hover:text-primary" />
              </button>
              <button
                type="button"
                onClick={() => router.push(`/app/${currentWorkspace.slug}/admin`)}
                className="w-full py-2.5 flex items-center justify-between text-xs hover:text-primary transition-colors group"
              >
                <span className="flex items-center gap-2 font-medium text-foreground group-hover:text-primary">
                  <ShieldCheck className="w-3.5 h-3.5 text-warning" />
                  <span>Owner &amp; Admin Access Control</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-muted group-hover:text-primary" />
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Connected Channels & Activity Stream */}
      <div data-anime-stagger className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5 border-border bg-surface">
          <CardHeader className="pb-3 border-b border-border/70">
            <CardTitle className="text-base font-semibold">Connected Channel Status</CardTitle>
            <p className="text-xs text-muted">OAuth token health and manual telemetry sync</p>
          </CardHeader>
          <CardContent className="pt-0 divide-y divide-border/70">
            {channels.length === 0 ? (
              <p className="text-xs text-muted font-mono py-8 text-center">
                No channels linked. Visit Connected Accounts to connect YouTube, Instagram, or
                Facebook.
              </p>
            ) : (
              channels.map((chan) => (
                <div key={chan.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {chan.avatarUrl ? (
                      <img
                        src={chan.avatarUrl}
                        alt={chan.displayName}
                        className="w-8 h-8 rounded-full object-cover border border-border shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary/15 border border-border flex items-center justify-center text-[10px] font-bold text-primary shrink-0">
                        {chan.platform.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-foreground truncate">
                        {chan.handle}
                      </div>
                      <div className="text-xs font-mono text-muted tabular-nums">
                        {chan.followersCount.toLocaleString()} followers
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-xs font-mono ${
                        chan.status === 'active' ? 'text-success' : 'text-warning'
                      }`}
                    >
                      {chan.status === 'active' ? 'Healthy' : 'Attention'}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleSync(chan.id, chan.handle)}
                      disabled={isSyncing === chan.id}
                      className="p-1.5 rounded-lg hover:bg-surface-elevated text-muted hover:text-primary transition-colors"
                      aria-label={`Sync ${chan.handle}`}
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isSyncing === chan.id ? 'animate-spin text-primary' : ''}`}
                      />
                    </button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7 border-border bg-surface">
          <CardHeader className="pb-3 border-b border-border/70">
            <CardTitle className="text-base font-semibold">Recent Team Activity</CardTitle>
            <p className="text-xs text-muted">Audit events and workspace actions</p>
          </CardHeader>
          <CardContent className="pt-0 divide-y divide-border/70">
            {activity.length === 0 ? (
              <p className="text-xs text-muted font-mono py-8 text-center">
                No recent audit events recorded.
              </p>
            ) : (
              activity.slice(0, 5).map((act) => (
                <div key={act.id} className="py-3 flex items-start gap-3 text-xs">
                  {act.actorAvatar ? (
                    <img
                      src={act.actorAvatar}
                      alt={act.actorName}
                      className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-surface-elevated border border-border flex items-center justify-center text-[9px] font-bold text-primary shrink-0 mt-0.5">
                      {act.actorName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <div className="text-foreground leading-snug">
                      <span className="font-semibold text-primary">{act.actorName}</span>{' '}
                      <span className="text-muted">{act.description}</span>
                    </div>
                    <div className="text-xs font-mono text-muted">{act.timestamp}</div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
