import React, { useState } from 'react';
import { useDemoStore } from '@/store/demo-store';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import {
  FileText,
  Download,
  Printer,
  Calendar,
} from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { analytics, posts, channels } = useDemoStore();
  const { currentWorkspace } = useWorkspace();
  const { addToast } = useToast();

  const [selectedTemplate, setSelectedTemplate] = useState('executive');
  const reportRange = 'November 1 – November 10, 2026';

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
      desc: 'Age, gender, and territorial geographic breakdown across active networks.',
      badge: 'Intelligence',
    },
  ];

  const handleDownloadCsv = () => {
    const headers = 'Metric,Value,Change Percentage,Period\n';
    const rows = [
      `Total Net Reach,"${analytics.totalReach.value}",+18.4%,${reportRange}`,
      `Total Engagements,"${analytics.totalEngagement.value}",+12.8%,${reportRange}`,
      `Total Audience,"266,670",+5.2%,${reportRange}`,
      `Average Engagement Rate,"${analytics.averageEngagementRate.value}",+2.1%,${reportRange}`,
      `YouTube Subscribers,"142,800",+3.8%,${reportRange}`,
      `Instagram Followers,"84,350",+6.4%,${reportRange}`,
      `Facebook Page Followers,"39,520",+1.2%,${reportRange}`,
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
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Executive Intelligence & Reports
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Export presentation-grade PDFs and downloadable CSV telemetry
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleDownloadCsv} className="gap-1.5 text-xs">
            <Download className="w-3.5 h-3.5" />
            Download CSV
          </Button>
          <Button size="sm" onClick={handlePrint} className="gap-1.5 text-xs shadow-sm">
            <Printer className="w-3.5 h-3.5" />
            Print / Export PDF
          </Button>
        </div>
      </div>

      {/* Templates Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            onClick={() => setSelectedTemplate(tpl.id)}
            className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between space-y-3 ${
              selectedTemplate === tpl.id
                ? 'bg-primary/10 border-primary shadow-xs'
                : 'bg-surface border-border hover:border-primary/50'
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <FileText className={`w-4 h-4 ${selectedTemplate === tpl.id ? 'text-primary' : 'text-muted'}`} />
                <Badge variant="outline" className="text-[10px] font-mono">
                  {tpl.badge}
                </Badge>
              </div>
              <h3 className="text-xs font-bold text-foreground">{tpl.title}</h3>
              <p className="text-[11px] text-muted leading-snug">{tpl.desc}</p>
            </div>
            <div className="text-[10px] font-mono text-primary font-semibold">
              {selectedTemplate === tpl.id ? '✓ Active Template' : 'Click to select'}
            </div>
          </div>
        ))}
      </div>

      {/* Branded Document Report Preview */}
      <Card className="border-border bg-surface print:border-none print:shadow-none overflow-hidden">
        <CardHeader className="p-6 border-b border-border/80 bg-surface-elevated/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-base font-black tracking-wider font-mono text-primary">REXORA</span>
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
            <div className="text-emerald-400 font-semibold">Status: Verified Official</div>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {/* Executive KPI Summary */}
          <div>
            <h3 className="text-xs font-mono font-bold uppercase text-muted tracking-wider mb-3">
              1. Executive Performance Metrics
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg border border-border bg-surface-elevated">
                <span className="text-[10px] text-muted font-mono block">Total Net Reach</span>
                <span className="text-lg font-bold font-mono text-foreground">{analytics.totalReach.value}</span>
                <span className="text-[10px] text-emerald-400 font-mono block">+18.4% growth</span>
              </div>
              <div className="p-3 rounded-lg border border-border bg-surface-elevated">
                <span className="text-[10px] text-muted font-mono block">Audience Engagements</span>
                <span className="text-lg font-bold font-mono text-foreground">{analytics.totalEngagement.value}</span>
                <span className="text-[10px] text-emerald-400 font-mono block">+12.8% lift</span>
              </div>
              <div className="p-3 rounded-lg border border-border bg-surface-elevated">
                <span className="text-[10px] text-muted font-mono block">Average Engagement Rate</span>
                <span className="text-lg font-bold font-mono text-foreground">{analytics.averageEngagementRate.value}</span>
                <span className="text-[10px] text-emerald-400 font-mono block">+2.1% benchmark</span>
              </div>
              <div className="p-3 rounded-lg border border-border bg-surface-elevated">
                <span className="text-[10px] text-muted font-mono block">Published Dispatches</span>
                <span className="text-lg font-bold font-mono text-foreground">48 Posts</span>
                <span className="text-[10px] text-emerald-400 font-mono block">100% on-time</span>
              </div>
            </div>
          </div>

          {/* Platform Performance Table */}
          <div>
            <h3 className="text-xs font-mono font-bold uppercase text-muted tracking-wider mb-3">
              2. Channel Telemetry Breakdown
            </h3>
            <div className="rounded-lg border border-border overflow-hidden">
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
                  {channels.map((c) => (
                    <tr key={c.id}>
                      <td className="p-2.5 font-bold uppercase">{c.platform}</td>
                      <td className="p-2.5 text-muted">{c.handle}</td>
                      <td className="p-2.5 text-right font-semibold">{c.followersCount.toLocaleString()}</td>
                      <td className="p-2.5 text-right text-emerald-400">
                        {c.platform === 'youtube' ? '785,000' : c.platform === 'instagram' ? '462,000' : '181,500'}
                      </td>
                      <td className="p-2.5 text-right">
                        {c.platform === 'youtube' ? '5.4%' : c.platform === 'instagram' ? '6.2%' : '2.8%'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Posts in Period */}
          <div>
            <h3 className="text-xs font-mono font-bold uppercase text-muted tracking-wider mb-3">
              3. Top Performing Content Assets
            </h3>
            <div className="space-y-2">
              {posts.slice(0, 3).map((p, idx) => (
                <div
                  key={p.id}
                  className="p-3 rounded-lg border border-border bg-surface-elevated flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-muted">0{idx + 1}</span>
                    <p className="line-clamp-1 max-w-lg text-foreground font-medium">{p.masterCaption}</p>
                  </div>
                  <div className="flex items-center gap-4 font-mono text-xs">
                    <span className="text-muted">{p.targetChannels[0]?.platform.toUpperCase()}</span>
                    <span className="text-emerald-400 font-bold">{p.viewsCount?.toLocaleString() || '18.4K'} views</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
