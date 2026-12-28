'use client';

import React, { useState, useRef } from 'react';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useWorkspaceAnalytics } from '@/hooks/useWorkspaceAnalytics';
import { useWorkspacePosts } from '@/hooks/useWorkspacePosts';
import { useWorkspaceChannels } from '@/hooks/useWorkspaceChannels';
import { useAnimeStagger } from '@/lib/motion';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { FileText, Download, Printer, Calendar, Check } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { currentWorkspace } = useWorkspace();
  const { analytics, provenance, breakdown, leaderboard, isAuthenticated } =
    useWorkspaceAnalytics('30d');
  const { posts } = useWorkspacePosts();
  const { channels } = useWorkspaceChannels();
  const { addToast } = useToast();

  const [selectedTemplate, setSelectedTemplate] = useState('executive');
  const pageRef = useRef<HTMLDivElement>(null);
  useAnimeStagger(pageRef, '[data-anime-stagger]', [selectedTemplate]);
  const endDt = new Date();
  const startDt = new Date(endDt.getTime() - 29 * 86400000);
  const reportRange = `${startDt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} – ${endDt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  const totalAudience = channels.reduce((acc, c) => acc + c.followersCount, 0);
  const publishedCount = posts.filter((p) => p.status === 'published').length;

  const templates = [
    {
      id: 'executive',
      title: 'Executive Performance Brief',
      desc: 'High-level KPI synthesis, omnichannel net reach, and follower velocity for leadership.',
      badge: 'C-Suite Ready',
    },
    {
      id: 'campaign',
      title: 'Campaign Engagement Audit',
      desc: 'Post-by-post engagement metrics, top hashtags, and video retention curves.',
      badge: 'Marketing',
    },
    {
      id: 'audience',
      title: 'Audience Demographics & Markets',
      desc: 'Connected channel distribution and workspace publishing summary.',
      badge: 'Intelligence',
    },
  ];

  const handleDownloadCsv = () => {
    const headers = 'Metric,Value,Status,Period\n';
    const rows = [
      `Total Net Reach,"${analytics.totalReach.value}",${provenance},${reportRange}`,
      `Total Engagements,"${analytics.totalEngagement.value}",${provenance},${reportRange}`,
      `Total Audience,"${totalAudience.toLocaleString()}",${channels.length} channels,${reportRange}`,
      `Average Engagement Rate,"${analytics.averageEngagementRate.value}",${provenance},${reportRange}`,
      ...channels.map(
        (c) =>
          `${c.platform.toUpperCase()} (${c.handle}),"${c.followersCount.toLocaleString()}",${c.status},${reportRange}`,
      ),
    ].join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `rexora-${selectedTemplate}-report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'Report Downloaded',
      message: 'Generated CSV export downloaded successfully.',
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div ref={pageRef} className="space-y-6">
      <div
        data-anime-stagger
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            Executive Intelligence &amp; Reports
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Export presentation-grade PDFs and downloadable CSV telemetry
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadCsv}
            className="gap-1.5 text-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Download CSV
          </Button>
          <Button size="sm" onClick={handlePrint} className="gap-1.5 text-xs shadow-sm">
            <Printer className="w-3.5 h-3.5" />
            Print / Export PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            onClick={() => setSelectedTemplate(tpl.id)}
            className={`p-4 rounded-xl border cursor-pointer transition-colors flex flex-col justify-between space-y-3 ${
              selectedTemplate === tpl.id
                ? 'bg-primary/10 border-primary shadow-xs'
                : 'bg-surface border-border hover:border-primary/50'
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <FileText
                  className={`w-4 h-4 ${selectedTemplate === tpl.id ? 'text-primary' : 'text-muted'}`}
                />
                <Badge variant="outline" className="text-[10px] font-mono">
                  {tpl.badge}
                </Badge>
              </div>
              <h3 className="text-xs font-bold text-foreground">{tpl.title}</h3>
              <p className="text-[11px] text-muted leading-snug">{tpl.desc}</p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono text-primary font-semibold">
              {selectedTemplate === tpl.id ? (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>Active Template</span>
                </>
              ) : (
                <span className="text-muted">Click to select</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <Card className="border-border bg-surface print:border-none print:shadow-none overflow-hidden">
        <CardHeader className="p-6 border-b border-border/80 bg-surface-elevated/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold tracking-wider font-mono text-primary">
                REXORA
              </span>
              <span className="text-muted">•</span>
              <span className="text-sm font-semibold text-foreground">{currentWorkspace.name}</span>
            </div>
            <h2 className="text-xl font-bold text-foreground">
              {templates.find((t) => t.id === selectedTemplate)?.title}
            </h2>
            <p className="text-xs text-muted font-mono flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              <span>Reporting Window: {reportRange}</span>
            </p>
          </div>

          <div className="text-right text-xs font-mono text-muted space-y-0.5">
            <div>Generated: {new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}</div>
            <div>Timezone: {currentWorkspace.timezone || 'Asia/Kolkata'}</div>
            <div className="text-primary font-semibold">
              Provenance:{' '}
              {isAuthenticated
                ? provenance === 'live_synced'
                  ? 'Live Synced Postgres'
                  : 'Unconnected Workspace Channels'
                : 'Sandbox Demo Data'}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          <div>
            <h3 className="text-xs font-mono font-bold uppercase text-muted tracking-wider mb-3">
              1. Executive Performance Metrics
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg border border-border bg-surface-elevated">
                <span className="text-[10px] text-muted font-mono block">Total Net Reach</span>
                <span className="text-lg font-bold font-mono text-foreground">
                  {analytics.totalReach.value}
                </span>
                <span className="text-[10px] text-emerald-400 font-mono block">
                  {isAuthenticated ? provenance : '+18.4% growth'}
                </span>
              </div>
              <div className="p-3 rounded-lg border border-border bg-surface-elevated">
                <span className="text-[10px] text-muted font-mono block">Audience Engagements</span>
                <span className="text-lg font-bold font-mono text-foreground">
                  {analytics.totalEngagement.value}
                </span>
                <span className="text-[10px] text-emerald-400 font-mono block">
                  {isAuthenticated ? `${channels.length} channels` : '+12.8% lift'}
                </span>
              </div>
              <div className="p-3 rounded-lg border border-border bg-surface-elevated">
                <span className="text-[10px] text-muted font-mono block">
                  Average Engagement Rate
                </span>
                <span className="text-lg font-bold font-mono text-foreground">
                  {analytics.averageEngagementRate.value}
                </span>
                <span className="text-[10px] text-emerald-400 font-mono block">
                  {isAuthenticated ? 'Per synced impression' : '+2.1% benchmark'}
                </span>
              </div>
              <div className="p-3 rounded-lg border border-border bg-surface-elevated">
                <span className="text-[10px] text-muted font-mono block">Published Dispatches</span>
                <span className="text-lg font-bold font-mono text-foreground">
                  {publishedCount} Posts
                </span>
                <span className="text-[10px] text-emerald-400 font-mono block">
                  Derived from active workspace
                </span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-mono font-bold uppercase text-muted tracking-wider mb-3">
              2. Channel Telemetry Breakdown
            </h3>
            <div className="rounded-lg border border-border overflow-hidden">
              {channels.length === 0 ? (
                <div className="p-6 text-center text-xs font-mono text-muted">
                  No social channels connected in this workspace yet.
                </div>
              ) : (
                <table className="w-full text-xs text-left">
                  <thead className="bg-surface-elevated font-mono text-muted border-b border-border">
                    <tr>
                      <th className="p-2.5">Platform</th>
                      <th className="p-2.5">Connected Handle</th>
                      <th className="p-2.5 text-right">Followers</th>
                      <th className="p-2.5 text-right">Net Impressions</th>
                      <th className="p-2.5 text-right">Engagement Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y border-border font-mono">
                    {channels.map((c) => {
                      const platformStats = breakdown[c.platform];
                      const reachStr = isAuthenticated
                        ? (platformStats?.reach ?? 0).toLocaleString()
                        : c.platform === 'youtube'
                          ? '785,000'
                          : c.platform === 'instagram'
                            ? '462,000'
                            : '181,500';
                      const engStr = isAuthenticated
                        ? `${platformStats?.engagement ?? 0}%`
                        : c.platform === 'youtube'
                          ? '5.4%'
                          : c.platform === 'instagram'
                            ? '6.2%'
                            : '2.8%';
                      return (
                        <tr key={c.id}>
                          <td className="p-2.5 font-bold uppercase">{c.platform}</td>
                          <td className="p-2.5 text-muted">{c.handle}</td>
                          <td className="p-2.5 text-right font-semibold">
                            {c.followersCount.toLocaleString()}
                          </td>
                          <td className="p-2.5 text-right text-emerald-400">{reachStr}</td>
                          <td className="p-2.5 text-right">{engStr}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-mono font-bold uppercase text-muted tracking-wider mb-3">
              3. Top Performing Content Assets
            </h3>
            <div className="space-y-2">
              {isAuthenticated ? (
                leaderboard.length === 0 ? (
                  <div className="p-4 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-muted text-center">
                    No published post metrics available yet.
                  </div>
                ) : (
                  leaderboard.slice(0, 3).map((item, idx) => (
                    <div
                      key={item.postId}
                      className="p-3 rounded-lg border border-border bg-surface-elevated flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-muted">0{idx + 1}</span>
                        <p className="line-clamp-1 max-w-lg text-foreground font-medium">
                          {item.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 font-mono text-xs">
                        <span className="text-muted">{item.platform.toUpperCase()}</span>
                        <span className="text-emerald-400 font-bold">
                          {item.views.toLocaleString()} views
                        </span>
                      </div>
                    </div>
                  ))
                )
              ) : (
                posts.slice(0, 3).map((p, idx) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-lg border border-border bg-surface-elevated flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-muted">0{idx + 1}</span>
                      <p className="line-clamp-1 max-w-lg text-foreground font-medium">
                        {p.masterCaption}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 font-mono text-xs">
                      <span className="text-muted">
                        {p.targetChannels[0]?.platform.toUpperCase()}
                      </span>
                      <span className="text-emerald-400 font-bold">
                        {p.viewsCount?.toLocaleString() || '18.4K'} views
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
