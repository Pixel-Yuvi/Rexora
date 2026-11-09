import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCheck, FileCheck2, AlertCircle } from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const notifications = [
    {
      id: 1,
      title: 'Post Submission for Review',
      body: 'Elena Rostova submitted Post #8824 for YouTube Shorts approval.',
      time: '12m ago',
      unread: true,
      icon: <FileCheck2 className="h-4 w-4 text-primary" />,
    },
    {
      id: 2,
      title: 'Meta Token Expiring Soon',
      body: 'Facebook Page "SummitApparelPage" token expires in 3 days. Reconnection required.',
      time: '2h ago',
      unread: true,
      icon: <AlertCircle className="h-4 w-4 text-warning" />,
    },
    {
      id: 3,
      title: 'Post Published Successfully',
      body: 'Post #8823 was verified live on Facebook with external ID 19824012.',
      time: 'Yesterday',
      unread: false,
      icon: <CheckCheck className="h-4 w-4 text-success" />,
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Notification Center
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            Real-time operational alerts, mentions, and queue events
          </p>
        </div>
        <Button variant="outline" size="sm" className="gap-1.5">
          <CheckCheck className="h-3.5 w-3.5" />
          Mark All Read
        </Button>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <Card
            key={n.id}
            className={`transition-colors cursor-pointer hover:border-primary/40 ${
              n.unread ? 'bg-surface-elevated/70 border-primary/30' : 'bg-surface'
            }`}
          >
            <CardContent className="p-4 flex items-start gap-4">
              <div className="p-2 rounded-lg bg-surface border border-border shrink-0 mt-0.5">
                {n.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-foreground">{n.title}</h4>
                  <span className="text-[10px] text-muted font-mono">{n.time}</span>
                </div>
                <p className="text-xs text-muted mt-1 leading-relaxed">{n.body}</p>
              </div>
              {n.unread && (
                <span className="h-2 w-2 rounded-full bg-primary shrink-0 self-center" />
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
