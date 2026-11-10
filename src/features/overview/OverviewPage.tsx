import React, { useState } from 'react';
import { useDrawer } from '@/hooks/useDrawer';
import { useDemoStore } from '@/store/demo-store';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { StatisticCard, Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  Heart,
  Users,
  Clock,
  Activity,
  Plus,
  CalendarClock,
  ArrowUpRight,
  TrendingUp,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export const OverviewPage: React.FC = () => {
  const { openDrawer } = useDrawer();
  const { posts, channels, activity, analytics, syncChannelDemo } = useDemoStore();
  const { currentWorkspace } = useWorkspace();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d');
  const [isSyncing, setIsSyncing] = useState<string | null>(null);

  // Filter upcoming scheduled posts
  const upcomingPosts = posts
    .filter((p) => p.status === 'scheduled')
    .slice(0, 3);

  // Platform donut distribution
  const platformPieData = [
    { name: 'YouTube', value: 142800, color: '#ef4444' },
    { name: 'Instagram', value: 84350, color: '#ec4899' },
    { name: 'Facebook', value: 39520, color: '#3b82f6' },
  ];

  const handleSync = (channelId: string, handle: string) => {
    setIsSyncing(channelId);
    setTimeout(() => {
      syncChannelDemo(channelId);
      setIsSyncing(null);
      addToast({
        type: 'success',
        title: 'Channel Synchronized',
        message: `Telemetry and tokens updated for ${handle}.`,
      });
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
              Operations Cockpit
            </h1>
            <Badge variant="outline" className="border-primary/40 text-primary font-mono text-[10px]">
              LIVE DEMO STORE
            </Badge>
          </div>
          <p className="text-xs text-muted font-mono mt-0.5">
            Active Workspace: {currentWorkspace.name} • Timezone: {currentWorkspace.timezone || 'Asia/Kolkata'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/app/${currentWorkspace.slug}/calendar`)}
            className="gap-1.5"
          >
            <CalendarClock className="h-3.5 w-3.5" />
            Calendar Grid
          </Button>
          <Button
            size="sm"
            onClick={() => navigate(`/app/${currentWorkspace.slug}/studio`)}
            className="gap-1.5 shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            Draft Post
          </Button>
        </div>
      </div>

      {/* 6 Bento KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <StatisticCard
          title="Total Net Reach"
          value={analytics.totalReach.value}
          changePercent={analytics.totalReach.changePercent}
          isPositive={analytics.totalReach.isPositive}
          icon={<Eye className="h-4 w-4 text-primary" />}
        />
        <StatisticCard
          title="Total Audience"
          value="266.6K"
          changePercent={5.2}
          isPositive={true}
          icon={<Users className="h-4 w-4 text-primary" />}
        />
        <StatisticCard
          title="Total Engagements"
          value={analytics.totalEngagement.value}
          changePercent={analytics.totalEngagement.changePercent}
          isPositive={analytics.totalEngagement.isPositive}
          icon={<Heart className="h-4 w-4 text-primary" />}
        />
        <StatisticCard
          title="Scheduled Queue"
          value={`${posts.filter((p) => p.status === 'scheduled').length} Posts`}
          timeframe="Next dispatch: 18:00 UTC"
          icon={<Clock className="h-4 w-4 text-primary" />}
        />
        <StatisticCard
          title="Avg Engagement Rate"
          value={analytics.averageEngagementRate.value}
          changePercent={analytics.averageEngagementRate.changePercent}
          isPositive={true}
          icon={<TrendingUp className="h-4 w-4 text-primary" />}
        />
        <StatisticCard
          title="Active Channels"
          value={`${channels.filter((c) => c.status === 'active').length} / ${channels.length}`}
          timeframe="1 expiring soon"
          icon={<Activity className="h-4 w-4 text-primary" />}
        />
      </div>

      {/* Primary Bento Row: Performance Curve + Audience Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Chart (8 cols) */}
        <Card className="lg:col-span-8 border-border bg-surface">
          <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-border/60">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <span>Audience Reach & Growth Trajectory</span>
                <span className="text-xs font-mono text-emerald-400 font-normal">(+18.4% vs last week)</span>
              </CardTitle>
              <p className="text-xs text-muted font-mono mt-0.5">
                Daily cumulative reach across YouTube, Instagram, and Facebook
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-surface-elevated p-1 rounded-lg border border-border">
              {(['7d', '30d', '90d'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setTimeRange(r)}
                  className={`px-2.5 py-0.5 rounded text-xs font-mono font-medium uppercase transition-colors ${
                    timeRange === r
                      ? 'bg-primary text-primary-foreground font-semibold'
                      : 'text-muted hover:text-foreground'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={analytics.growthHistory}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorTeal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#23C7AD" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#23C7AD" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorEmerald" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14B88A" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#14B88A" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    stroke="#525252"
                    fontSize={11}
                    fontFamily="monospace"
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#525252"
                    fontSize={11}
                    fontFamily="monospace"
                    tickLine={false}
                    tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A1415',
                      borderColor: '#1e293b',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="youtube"
                    name="YouTube"
                    stroke="#23C7AD"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorTeal)"
                  />
                  <Area
                    type="monotone"
                    dataKey="instagram"
                    name="Instagram"
                    stroke="#14B88A"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorEmerald)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-center gap-6 pt-2 border-t border-border/40 text-xs font-mono">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#23C7AD]" /> YouTube (142.8k)
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#14B88A]" /> Instagram (84.3k)
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" /> Facebook (39.5k)
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Right Platform Split Bento Card (4 cols) */}
        <Card className="lg:col-span-4 border-border bg-surface flex flex-col justify-between">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Audience Distribution</CardTitle>
            <p className="text-xs text-muted font-mono">Share of total connected followers</p>
          </CardHeader>
          <CardContent className="pt-2 flex-1 flex flex-col items-center justify-center">
            <div className="h-[200px] w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={platformPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {platformPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A1415',
                      borderColor: '#1e293b',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '11px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute text-center select-none pointer-events-none">
                <div className="text-xl font-bold font-mono text-foreground">266.6K</div>
                <div className="text-[10px] text-muted uppercase font-mono tracking-wider">Followers</div>
              </div>
            </div>

            <div className="w-full space-y-2 pt-2 border-t border-border/40 text-xs font-mono">
              {platformPieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-muted">{item.name}</span>
                  </div>
                  <span className="font-semibold text-foreground">
                    {item.value.toLocaleString()} ({((item.value / 266670) * 100).toFixed(0)}%)
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Bento Row: Upcoming Queue + Connected Channel Health + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 1. Upcoming Publishing Queue (5 cols) */}
        <Card className="lg:col-span-5 border-border bg-surface flex flex-col justify-between">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/60">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <span>Next Scheduled Dispatches</span>
              </CardTitle>
              <p className="text-xs text-muted font-mono mt-0.5">Automated publishing queue</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/app/${currentWorkspace.slug}/calendar`)}
              className="text-xs gap-1 text-primary"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="pt-3 space-y-3 flex-1">
            {upcomingPosts.length === 0 ? (
              <p className="text-xs text-muted font-mono py-8 text-center">Queue is currently clear.</p>
            ) : (
              upcomingPosts.map((post) => (
                <div
                  key={post.id}
                  onClick={() => openDrawer(post.id)}
                  className="p-3 rounded-xl border border-border bg-surface-elevated hover:border-primary/60 transition-all cursor-pointer space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {post.targetChannels.map((c) => (
                        <Badge
                          key={c.channelId}
                          variant="outline"
                          className="text-[10px] font-mono px-1.5 py-0 border-white/20"
                        >
                          {c.platform === 'youtube' ? 'YT' : c.platform === 'instagram' ? 'IG' : 'FB'}
                        </Badge>
                      ))}
                    </div>
                    <span className="text-[11px] font-mono text-primary font-semibold">
                      Nov 12 • 18:00 UTC
                    </span>
                  </div>
                  <p className="text-xs text-foreground font-medium line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                    {post.masterCaption}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-muted font-mono pt-1 border-t border-border/40">
                    <span>By {post.authorName}</span>
                    <span className="text-primary group-hover:underline">Click to Inspect →</span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* 2. Connected Channel Telemetry (3 cols) */}
        <Card className="lg:col-span-3 border-border bg-surface flex flex-col justify-between">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              <span>Channel Telemetry</span>
            </CardTitle>
            <p className="text-xs text-muted font-mono">Live OAuth & API Status</p>
          </CardHeader>
          <CardContent className="pt-3 space-y-3 flex-1">
            {channels.map((chan) => (
              <div
                key={chan.id}
                className="p-2.5 rounded-xl border border-border bg-surface-elevated space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src={chan.avatarUrl}
                      alt={chan.displayName}
                      className="w-7 h-7 rounded-full object-cover border border-border"
                    />
                    <div>
                      <div className="text-xs font-semibold text-foreground leading-tight">
                        {chan.handle}
                      </div>
                      <div className="text-[10px] font-mono text-muted">
                        {chan.followersCount.toLocaleString()} followers
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSync(chan.id, chan.handle)}
                    disabled={isSyncing === chan.id}
                    className="p-1.5 hover:bg-surface rounded-lg text-muted hover:text-primary transition-colors"
                    title="Sync Telemetry"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing === chan.id ? 'animate-spin text-primary' : ''}`} />
                  </button>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-border/40 text-[10px] font-mono">
                  <span className="text-muted">Token Status</span>
                  {chan.status === 'active' ? (
                    <span className="text-emerald-400 font-bold">100% HEALTHY</span>
                  ) : (
                    <span className="text-amber-400 font-bold">EXPIRING SOON</span>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* 3. Live Team Activity Stream (4 cols) */}
        <Card className="lg:col-span-4 border-border bg-surface flex flex-col justify-between">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>Audit & Team Stream</span>
            </CardTitle>
            <p className="text-xs text-muted font-mono">Real-time workspace activity</p>
          </CardHeader>
          <CardContent className="pt-3 space-y-3 flex-1 overflow-y-auto max-h-[320px]">
            {activity.slice(0, 5).map((act) => (
              <div key={act.id} className="flex items-start gap-2.5 text-xs">
                <img
                  src={act.actorAvatar}
                  alt={act.actorName}
                  className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5"
                />
                <div className="space-y-0.5 flex-1 min-w-0">
                  <div className="text-foreground leading-snug">
                    <span className="font-semibold text-primary">{act.actorName}</span>{' '}
                    <span className="text-muted">{act.description}</span>
                  </div>
                  <div className="text-[10px] font-mono text-muted/70">{act.timestamp}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
