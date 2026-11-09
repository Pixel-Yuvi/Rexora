import React from 'react';
import { useDrawer } from '@/hooks/useDrawer';
import { StatisticCard } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye, Heart, CalendarClock, Share2, Plus, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';

export const OverviewPage: React.FC = () => {
  const { openDrawer } = useDrawer();
  const navigate = useNavigate();
  const { currentWorkspace } = useWorkspace();

  const posts = [
    {
      id: 'post-8821',
      title: 'The new alpine series drops tomorrow at dawn. Engineered for extremes...',
      channel: 'Instagram @summitgear',
      scheduled: 'Nov 14, 18:00 UTC',
      status: 'scheduled',
      author: 'Elena Rostova',
      views: '18.4K',
    },
    {
      id: 'post-8822',
      title: 'Behind the scenes at our Colorado shoot. Testing windproof jackets...',
      channel: 'Instagram @summitgear',
      scheduled: 'Nov 15, 14:30 UTC',
      status: 'pending',
      author: 'David Kim',
      views: 'Pending',
    },
    {
      id: 'post-8823',
      title: 'Weekend expedition announcement! Check our bio link for gear checklists...',
      channel: 'Facebook SummitApparel',
      scheduled: 'Nov 08, 19:00 UTC',
      status: 'published',
      author: 'Marcus Vance',
      views: '8.9K',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Operations Cockpit
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Active Workspace: {currentWorkspace.name} • Timezone: {currentWorkspace.timezone}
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

      {/* 4 Bento KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatisticCard
          title="Total Net Reach"
          value="1.42M"
          changePercent={18.4}
          isPositive={true}
          icon={<Eye className="h-4 w-4" />}
        />
        <StatisticCard
          title="Total Engagements"
          value="84.3K"
          changePercent={12.8}
          isPositive={true}
          icon={<Heart className="h-4 w-4" />}
        />
        <StatisticCard
          title="Active Channels"
          value="6 / 6"
          changePercent={0}
          timeframe="100% token health"
          icon={<Share2 className="h-4 w-4" />}
        />
        <StatisticCard
          title="Avg Engagement Rate"
          value="4.9%"
          changePercent={-0.3}
          isPositive={false}
          icon={<ArrowUpRight className="h-4 w-4" />}
        />
      </div>

      {/* Main Content Table (Reference A Design: Dense rows, high luminescence, contextual drawer trigger) */}
      <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface-elevated/30">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Recent Publishing Stream</h3>
            <p className="text-xs text-muted mt-0.5">
              Click any post row to inspect details in the 32% Contextual Drawer.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/app/${currentWorkspace.slug}/calendar`)}
            className="text-xs text-primary hover:text-primary-strong gap-1"
          >
            View Full Queue
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-28">Post ID</TableHead>
              <TableHead>Caption Preview</TableHead>
              <TableHead>Channel Account</TableHead>
              <TableHead>Scheduled Slot</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Reach</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post) => (
              <TableRow
                key={post.id}
                onClick={() => openDrawer(post.id)}
                className="cursor-pointer group"
              >
                <TableCell className="font-mono text-xs font-semibold text-primary group-hover:underline">
                  {post.id}
                </TableCell>
                <TableCell className="max-w-md truncate font-medium text-foreground">
                  {post.title}
                </TableCell>
                <TableCell className="text-xs text-muted">{post.channel}</TableCell>
                <TableCell className="text-xs font-mono text-muted">{post.scheduled}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      post.status === 'scheduled'
                        ? 'success'
                        : post.status === 'pending'
                        ? 'warning'
                        : 'neutral'
                    }
                  >
                    {post.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono text-xs font-semibold text-foreground">
                  {post.views}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
