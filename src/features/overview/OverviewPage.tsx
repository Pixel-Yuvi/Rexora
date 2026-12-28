'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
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
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { AlertCircle, ArrowUpRight, RefreshCw } from 'lucide-react';
import { AnimatedTabs } from '@/components/ui/MotionPrimitives';
import { AnimeCounter, useAnimeStagger } from '@/lib/motion';
import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const CHANNEL_DOT: Record<string, string> = {
  youtube: 'bg-primary',
  instagram: 'bg-accent-warm',
  facebook: 'bg-muted',
};

export const OverviewPage: React.FC = () => {
  const { openDrawer } = useDrawer();
  const { authMode, isOwnerOrAdmin } = useAuth();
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

  const upcomingPosts = posts.filter((p) => p.status === 'scheduled').slice(0, 5);
  const pendingApprovals = posts.filter((p) => p.status === 'pending_approval').length;
  const attentionChannels = channels.filter((c) => c.status !== 'active').length;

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
  const totalFollowers = ytFollowers + igFollowers + fbFollowers;

  const channelShares = isAuthenticated
    ? [
        { name: 'YouTube', value: ytFollowers, swatch: 'var(--color-primary)' },
        { name: 'Instagram', value: igFollowers, swatch: 'var(--color-accent-warm)' },
        { name: 'Facebook', value: fbFollowers, swatch: 'var(--color-muted)' },
      ]
    : [
        { name: 'YouTube', value: ytFollowers || 142800, swatch: 'var(--color-primary)' },
        { name: 'Instagram', value: igFollowers || 84350, swatch: 'var(--color-accent-warm)' },
        { name: 'Facebook', value: fbFollowers || 39520, swatch: 'var(--color-muted)' },
      ];
  const shareDenominator = Math.max(
    1,
    channelShares.reduce((sum, item) => sum + item.value, 0),
  );
  // Largest-remainder rounding so legend shares always sum to exactly 100%
  const rawShares = channelShares.map((item) => (item.value / shareDenominator) * 100);
  const floorShares = rawShares.map((v) => Math.floor(v));
  let remainder = 100 - floorShares.reduce((a, b) => a + b, 0);
  rawShares
    .map((v, i) => ({ i, frac: v - (floorShares[i] ?? 0) }))
    .sort((a, b) => b.frac - a.frac)
    .forEach(({ i }) => {
      if (remainder > 0) {
        floorShares[i] = (floorShares[i] ?? 0) + 1;
        remainder -= 1;
      }
    });
  const channelSharesWithPct = channelShares.map((item, idx) => ({
    ...item,
    pct: floorShares[idx] ?? 0,
  }));

  const activeChannelsCount = channels.filter((c) => c.status === 'active').length;
  const activity = isAuthenticated ? liveActivity : demoActivity;
  const base = `/app/${currentWorkspace.slug}`;

  const handleSync = async (channelId: string, handle: string) => {
    setIsSyncing(channelId);
    try {
      await syncChannel(channelId);
      addToast({
        type: 'success',
        title: 'Channel synchronized',
        message: `Updated telemetry for ${handle}.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Sync failed',
        message: err instanceof Error ? err.message : `Unable to sync ${handle}.`,
      });
    } finally {
      setIsSyncing(null);
    }
  };

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Page header — calm UI typeface, no duplicate primary CTA */}
      <div
        data-anime-stagger
        className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            Overview
          </h1>
          <p className="mt-1 text-[13px] text-muted">
            {currentWorkspace.name} · {currentWorkspace.timezone || 'Asia/Kolkata'}
            {!isAuthenticated ? ' · Sample data' : ''}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`${base}/calendar`)}
          >
            Calendar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`${base}/creative-studio`)}
          >
            Creative studio
          </Button>
        </div>
      </div>

      {/* Q1: Performance summary — 4 compact number-only metrics */}
      <section
        data-anime-stagger
        aria-label="Key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-[13px] text-muted">Total reach</p>
          <p className="mt-2 text-[28px] font-medium leading-none tracking-[-0.02em] text-foreground tabular-nums">
            <AnimeCounter value={String(analytics.totalReach.value)} />
          </p>
          <p className="mt-2 text-xs text-muted">
            {isAuthenticated
              ? provenance === 'live_synced'
                ? 'Synced from channels'
                : 'Connect channels for live reach'
              : `+${analytics.totalReach.changePercent}% vs prior ${timeRange}`}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-[13px] text-muted">Audience</p>
          <p className="mt-2 text-[28px] font-medium leading-none tracking-[-0.02em] text-foreground tabular-nums">
            <AnimeCounter
              value={
                totalFollowers >= 1000
                  ? `${(totalFollowers / 1000).toFixed(1)}k`
                  : String(totalFollowers)
              }
            />
          </p>
          <p className="mt-2 text-xs text-muted">
            {channels.length} connected {channels.length === 1 ? 'account' : 'accounts'}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-[13px] text-muted">Engagement rate</p>
          <p className="mt-2 text-[28px] font-medium leading-none tracking-[-0.02em] text-foreground tabular-nums">
            <AnimeCounter value={String(analytics.averageEngagementRate.value)} />
          </p>
          <p className="mt-2 text-xs text-muted">
            {isAuthenticated
              ? `${analytics.totalEngagement.value} interactions`
              : `+${analytics.averageEngagementRate.changePercent}% vs prior ${timeRange}`}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-[13px] text-muted">Needs attention</p>
          <p className="mt-2 text-[28px] font-medium leading-none tracking-[-0.02em] text-foreground tabular-nums">
            {pendingApprovals + attentionChannels}
          </p>
          <p className="mt-2 text-xs text-muted">
            {pendingApprovals} pending {pendingApprovals === 1 ? 'review' : 'reviews'} ·{' '}
            {attentionChannels} channel {attentionChannels === 1 ? 'alert' : 'alerts'}
          </p>
        </div>
      </section>

      {/* Main row: Q1 dominant chart (8 cols) + Q2 upcoming queue (4 cols) */}
      <div data-anime-stagger className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Reach trajectory</CardTitle>
              <p className="mt-0.5 text-xs text-muted">
                Daily views by channel over the last {timeRange}
              </p>
            </div>
            <AnimatedTabs
              value={timeRange}
              onChange={setTimeRange}
              options={[
                { id: '7d', label: '7d' },
                { id: '30d', label: '30d' },
                { id: '90d', label: '90d' },
              ]}
            />
          </CardHeader>

          <CardContent className="pt-5 space-y-5">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ngJadeLead" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--color-border)"
                    opacity={0.75}
                  />
                  <XAxis
                    dataKey="date"
                    stroke="var(--color-muted)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--color-muted)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val: number) => `${(val / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-surface-elevated)',
                      borderColor: 'var(--color-border)',
                      borderRadius: '8px',
                      color: 'var(--color-foreground)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="youtube"
                    name="YouTube"
                    stroke="var(--color-primary)"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#ngJadeLead)"
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="instagram"
                    name="Instagram"
                    stroke="var(--color-accent-warm)"
                    strokeWidth={1.5}
                    fill="transparent"
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="facebook"
                    name="Facebook"
                    stroke="var(--color-muted)"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    fill="transparent"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center gap-6 border-t border-border pt-4 text-xs">
              {channelSharesWithPct.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: item.swatch }}
                    aria-hidden="true"
                  />
                  <span className="text-muted">{item.name}</span>
                  <span className="font-mono text-foreground tabular-nums">
                    {(item.value / 1000).toFixed(1)}k
                  </span>
                  <span className="font-mono text-muted tabular-nums">
                    {item.pct}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col xl:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border pb-4">
            <div className="min-w-0">
              <CardTitle>Upcoming queue</CardTitle>
              <p className="mt-0.5 text-xs text-muted">Next scheduled posts</p>
            </div>
            <Link
              href={`${base}/calendar`}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-primary hover:text-primary-strong transition-colors"
            >
              <span>View all</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between p-0">
            {upcomingPosts.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
                <p className="text-sm text-secondary">Nothing scheduled yet</p>
                <p className="mt-1 text-xs text-muted">Draft a post in Content studio to fill the queue</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {upcomingPosts.map((post) => (
                  <li key={post.id}>
                    <button
                      type="button"
                      onClick={() => openDrawer(post.id)}
                      className="w-full px-5 py-3.5 text-left transition-colors hover:bg-surface-elevated/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
                        <span className="flex items-center gap-1.5 text-muted">
                          {post.targetChannels.slice(0, 3).map((c) => (
                            <span key={c.channelId} className="inline-flex items-center gap-1">
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${CHANNEL_DOT[c.platform] ?? 'bg-muted'}`}
                                aria-hidden="true"
                              />
                              <span className="capitalize">{c.platform}</span>
                            </span>
                          ))}
                        </span>
                        <span className="shrink-0 font-mono text-muted tabular-nums">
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
                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-foreground">
                        {post.masterCaption}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Q3: Needs attention / Account health + Recent activity */}
      <div data-anime-stagger className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
            <div>
              <CardTitle>Connected accounts</CardTitle>
              <p className="mt-0.5 text-xs text-muted">
                {activeChannelsCount} of {channels.length} healthy
              </p>
            </div>
            <Link
              href={`${base}/accounts`}
              className="text-xs font-medium text-primary hover:text-primary-strong transition-colors"
            >
              Manage
            </Link>
          </CardHeader>

          <CardContent className="p-0">
            {channels.length === 0 ? (
              <p className="px-5 py-10 text-center text-xs text-muted">
                No social accounts connected yet
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {channels.map((chan) => (
                  <li key={chan.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-foreground">
                        {chan.handle}
                      </p>
                      <p className="font-mono text-xs text-muted tabular-nums">
                        {chan.followersCount.toLocaleString()} followers
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      {chan.status === 'active' ? (
                        <span className="text-xs text-primary">Healthy</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-warning">
                          <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                          Needs review
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleSync(chan.id, chan.handle)}
                        disabled={isSyncing === chan.id}
                        className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-elevated hover:text-foreground disabled:opacity-50"
                        aria-label={`Sync ${chan.handle}`}
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${isSyncing === chan.id ? 'animate-spin text-primary' : ''}`}
                          strokeWidth={1.5}
                        />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {isOwnerOrAdmin && pendingApprovals > 0 && (
              <Link
                href={`${base}/approvals`}
                className="flex items-center justify-between border-t border-border px-5 py-3 text-xs text-secondary transition-colors hover:bg-surface-elevated/60 hover:text-foreground"
              >
                <span>
                  {pendingApprovals} {pendingApprovals === 1 ? 'post' : 'posts'} awaiting approval
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
              </Link>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
            <div>
              <CardTitle>Recent activity</CardTitle>
              <p className="mt-0.5 text-xs text-muted">Latest edits, approvals, and channel events</p>
            </div>
            <Link
              href={`${base}/activity`}
              className="text-xs font-medium text-primary hover:text-primary-strong transition-colors"
            >
              Audit log
            </Link>
          </CardHeader>

          <CardContent className="p-0">
            {activity.length === 0 ? (
              <p className="px-5 py-10 text-center text-xs text-muted">
                No recent workspace events
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {activity.slice(0, 5).map((act) => (
                  <li key={act.id} className="flex items-baseline justify-between gap-4 px-5 py-3">
                    <p className="min-w-0 text-[13px] leading-snug text-secondary">
                      <span className="font-medium text-foreground">{act.actorName}</span>{' '}
                      {act.description}
                    </p>
                    <span className="shrink-0 font-mono text-xs text-muted tabular-nums">
                      {act.timestamp}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
