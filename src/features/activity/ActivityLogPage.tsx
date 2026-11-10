import React, { useState } from 'react';
import { useDemoStore } from '@/store/demo-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import {
  History,
  Download,
  Search,
  Clock,
} from 'lucide-react';

export const ActivityLogPage: React.FC = () => {
  const { activity } = useDemoStore();
  const { addToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = activity.filter((item) => {
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchDesc = item.description.toLowerCase().includes(q);
      const matchActor = item.actorName.toLowerCase().includes(q);
      if (!matchDesc && !matchActor) return false;
    }
    return true;
  });

  const handleDownloadCsv = () => {
    const headers = 'ID,Actor,Action,Category,Description,Target ID,Timestamp\n';
    const rows = filtered
      .map(
        (a) =>
          `"${a.id}","${a.actorName}","${a.action}","${a.category}","${a.description.replace(/"/g, '""')}","${a.targetEntityId}","${a.timestamp}"`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `rexora-audit-log-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'Audit Log Exported',
      message: `Exported ${filtered.length} audit entries to CSV.`,
    });
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'approve':
        return <Badge variant="success">APPROVE</Badge>;
      case 'create':
      case 'schedule':
        return <Badge variant="info">DISPATCH</Badge>;
      case 'publish':
        return <Badge variant="primary">PUBLISH</Badge>;
      case 'reject':
      case 'delete':
        return <Badge variant="danger">DELETE</Badge>;
      case 'invite':
        return <Badge variant="warning">INVITE</Badge>;
      default:
        return <Badge variant="outline">{action.toUpperCase()}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Security & Audit Activity Trail
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Immutable chronological logging of all publishing, review, and membership events
          </p>
        </div>

        <Button size="sm" variant="outline" onClick={handleDownloadCsv} className="gap-1.5 text-xs">
          <Download className="w-3.5 h-3.5" />
          Export Audit Trail (CSV)
        </Button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface p-3 rounded-xl border border-border">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              placeholder="Search audit trail by actor or action..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-xs h-9 bg-surface-elevated"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-2.5 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground focus:outline-hidden"
          >
            <option value="all">All Categories</option>
            <option value="content">Content</option>
            <option value="approvals">Approvals</option>
            <option value="channels">Channels</option>
            <option value="team">Team</option>
          </select>
        </div>

        <div className="text-xs font-mono text-muted">
          Showing {filtered.length} of {activity.length} audit entries
        </div>
      </div>

      {/* Timeline Stream */}
      <Card className="border-border bg-surface overflow-hidden">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <History className="w-4 h-4 text-primary" />
            <span>Chronological Workspace Audit Events</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="p-4 flex items-start justify-between gap-4 hover:bg-surface-elevated/40 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={item.actorAvatar}
                    alt={item.actorName}
                    className="w-8 h-8 rounded-full object-cover border border-border shrink-0 mt-0.5"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-foreground">{item.actorName}</span>
                      {getActionBadge(item.action)}
                      <span className="text-[10px] font-mono text-muted uppercase">({item.category})</span>
                    </div>
                    <p className="text-xs text-muted leading-relaxed max-w-xl">{item.description}</p>
                    <div className="text-[10px] font-mono text-muted/70">
                      Entity: #{item.targetEntityId} • {item.targetEntityType}
                    </div>
                  </div>
                </div>

                <div className="text-right text-xs font-mono text-muted shrink-0 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  <span>{item.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
