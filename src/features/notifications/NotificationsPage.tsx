import React, { useState } from 'react';
import { useDemoStore } from '@/store/demo-store';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/components/ui/toast';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCheck,
  ExternalLink,
} from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useDemoStore();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState<string>('all');

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const filtered = notifications.filter((n) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'unread') return !n.isRead;
    return n.category === activeCategory;
  });

  const handleMarkAll = () => {
    markAllNotificationsRead();
    addToast({
      type: 'success',
      title: 'All Alerts Marked as Read',
      message: 'Notification center cleared.',
    });
  };

  const getSeverityIcon = (sev: string) => {
    switch (sev) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-danger shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-primary shrink-0" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Alert & Notification Center
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            System notifications, publishing confirmations, and workflow triggers ({unreadCount} unread)
          </p>
        </div>

        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAll} className="gap-1.5 text-xs">
            <CheckCheck className="w-3.5 h-3.5" />
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-border pb-1 overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: 'All Alerts', count: notifications.length },
          { id: 'unread', label: 'Unread', count: unreadCount },
          { id: 'approvals', label: 'Approvals', count: notifications.filter((n) => n.category === 'approvals').length },
          { id: 'publishing', label: 'Publishing', count: notifications.filter((n) => n.category === 'publishing').length },
          { id: 'accounts', label: 'Accounts', count: notifications.filter((n) => n.category === 'accounts').length },
          { id: 'system', label: 'System', count: notifications.filter((n) => n.category === 'system').length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveCategory(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeCategory === tab.id
                ? 'bg-primary/10 text-primary font-semibold'
                : 'text-muted hover:text-foreground'
            }`}
          >
            <span>{tab.label}</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-surface-elevated text-muted">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Notification Cards List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No alerts in this category"
          description="You are completely up to date with workspace notifications and publishing alerts."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card
              key={item.id}
              onClick={() => markNotificationRead(item.id)}
              className={`border-border transition-all cursor-pointer ${
                item.isRead
                  ? 'bg-surface/50 opacity-80'
                  : 'bg-surface border-primary/40 shadow-xs'
              }`}
            >
              <CardContent className="p-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  {getSeverityIcon(item.severity)}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-semibold text-foreground">{item.title}</h4>
                      <Badge variant="outline" className="text-[9px] font-mono uppercase px-1.5 py-0">
                        {item.category}
                      </Badge>
                      {!item.isRead && (
                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      )}
                    </div>
                    <p className="text-xs text-muted leading-relaxed max-w-2xl">{item.message}</p>
                    <div className="text-[10px] font-mono text-muted/70">{item.timestamp}</div>
                  </div>
                </div>

                {item.actionUrl && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      markNotificationRead(item.id);
                      navigate(item.actionUrl!);
                    }}
                    className="shrink-0 text-xs gap-1"
                  >
                    <span>{item.actionLabel || 'Action'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
