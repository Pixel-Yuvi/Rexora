import React, { useState } from 'react';
import { useDemoStore } from '@/store/demo-store';
import { useDrawer } from '@/hooks/useDrawer';
import { Card, CardContent, CardHeader, CardTitle, StatisticCard } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DEMOGRAPHIC_DATA } from '@/mocks/analytics';
import { useToast } from '@/components/ui/toast';
import {
  Download,
  Eye,
  Heart,
  TrendingUp,
  Share2,
  Users,
} from 'lucide-react';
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
  const { analytics, posts } = useDemoStore();
  const { openDrawer } = useDrawer();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState<'combined' | 'youtube' | 'instagram' | 'facebook'>('combined');
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d');

  // Filter top posts
  const publishedPosts = posts
    .filter((p) => p.status === 'published' || p.likesCount)
    .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));

  // CSV Export Download
  const handleExportCsv = () => {
    const headers = 'Post ID,Author,Platform,Status,Likes,Comments,Views,Created At\n';
    const rows = publishedPosts
      .map(
        (p) =>
          `"${p.id}","${p.authorName}","${p.targetChannels[0]?.platform || 'all'}","${p.status}",${p.likesCount || 0},${p.commentsCount || 0},${p.viewsCount || 0},"${p.createdAt}"`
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
    <div className="space-y-6">
      {/* Top Banner & Date Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Cross-Network Analytics Intelligence
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Real-time telemetry aggregated across YouTube, Instagram, and Facebook
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Date Range Picker */}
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

          <Button size="sm" variant="outline" onClick={handleExportCsv} className="gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Network Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-1 overflow-x-auto no-scrollbar">
        {[
          { id: 'combined' as const, label: 'Combined Omnichannel', badge: '1.42M Reach' },
          { id: 'youtube' as const, label: 'YouTube Deep-Dive', badge: '142.8K Subs' },
          { id: 'instagram' as const, label: 'Instagram Deep-Dive', badge: '84.3K Followers' },
          { id: 'facebook' as const, label: 'Facebook Deep-Dive', badge: '39.5K Page Fans' },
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

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatisticCard
          title="Aggregated Net Reach"
          value={activeTab === 'youtube' ? '785,000' : activeTab === 'instagram' ? '462,000' : activeTab === 'facebook' ? '181,500' : '1,428,500'}
          changePercent={18.4}
          isPositive={true}
          icon={<Eye className="w-4 h-4 text-primary" />}
        />
        <StatisticCard
          title="Audience Engagements"
          value={activeTab === 'youtube' ? '42,400' : activeTab === 'instagram' ? '31,800' : activeTab === 'facebook' ? '10,120' : '84,320'}
          changePercent={12.8}
          isPositive={true}
          icon={<Heart className="w-4 h-4 text-primary" />}
        />
        <StatisticCard
          title="Avg Engagement Rate"
          value={activeTab === 'youtube' ? '5.40%' : activeTab === 'instagram' ? '6.20%' : activeTab === 'facebook' ? '2.80%' : '4.92%'}
          changePercent={2.1}
          isPositive={true}
          icon={<TrendingUp className="w-4 h-4 text-primary" />}
        />
        <StatisticCard
          title="Total Publications"
          value={activeTab === 'youtube' ? '16' : activeTab === 'instagram' ? '24' : activeTab === 'facebook' ? '8' : '48'}
          timeframe="100% on-time dispatch"
          icon={<Share2 className="w-4 h-4 text-primary" />}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Audience Growth Area Chart (7 cols) */}
        <Card className="lg:col-span-7 border-border bg-surface">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Net Reach & Impressions Velocity</CardTitle>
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
                      <stop offset="5%" stopColor="#23C7AD" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#23C7AD" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#525252" fontSize={11} fontFamily="monospace" tickLine={false} />
                  <YAxis
                    stroke="#525252"
                    fontSize={11}
                    fontFamily="monospace"
                    tickLine={false}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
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
                    dataKey={activeTab === 'youtube' ? 'youtube' : activeTab === 'instagram' ? 'instagram' : activeTab === 'facebook' ? 'facebook' : 'youtube'}
                    name="Views & Reach"
                    stroke="#23C7AD"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#areaGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Engagement Distribution Bar Chart (5 cols) */}
        <Card className="lg:col-span-5 border-border bg-surface">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Platform Engagement Split</CardTitle>
            <p className="text-xs text-muted font-mono">Followers vs Engagement Rate</p>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.platformBreakdown}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <XAxis dataKey="platform" stroke="#525252" fontSize={11} fontFamily="monospace" tickLine={false} />
                  <YAxis stroke="#525252" fontSize={11} fontFamily="monospace" tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A1415',
                      borderColor: '#1e293b',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="reach" name="Net Reach" fill="#23C7AD" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="followers" name="Followers" fill="#14B88A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Demographics & Geographic Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Age Demographics */}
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

        {/* Top Countries */}
        <Card className="border-border bg-surface">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-xs font-semibold uppercase font-mono text-muted flex items-center gap-1.5">
              <span>Top Geographic Markets</span>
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
                    <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${c.percentage * 2}%` }} />
                  </div>
                  <span className="text-foreground font-semibold w-8 text-right">{c.percentage}%</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Gender Breakdown */}
        <Card className="border-border bg-surface">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-xs font-semibold uppercase font-mono text-muted">
              Gender Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-3 space-y-4">
            <div className="w-full h-4 rounded-full overflow-hidden flex">
              <div style={{ width: '58%' }} className="bg-primary" title="Male: 58%" />
              <div style={{ width: '39%' }} className="bg-pink-400" title="Female: 39%" />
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
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-400" /> Female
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

      {/* Top Performing Content Leaderboard */}
      <Card className="border-border bg-surface overflow-hidden">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">Top Performing Content Leaderboard</CardTitle>
          <p className="text-xs text-muted font-mono">Ranked by impressions and audience engagement</p>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-surface-elevated/60">
              <TableRow>
                <TableHead className="w-12 text-center font-mono">#</TableHead>
                <TableHead className="w-16">Preview</TableHead>
                <TableHead>Post Caption & Channels</TableHead>
                <TableHead className="w-28 text-right">Reach / Views</TableHead>
                <TableHead className="w-24 text-right">Likes</TableHead>
                <TableHead className="w-24 text-right">Comments</TableHead>
                <TableHead className="w-24 text-center">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {publishedPosts.slice(0, 5).map((post, index) => (
                <TableRow key={post.id} className="hover:bg-surface-elevated/40 transition-colors">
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
                          <Badge key={c.channelId} variant="outline" className="text-[10px] font-mono px-1 py-0">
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
        </CardContent>
      </Card>
    </div>
  );
};
