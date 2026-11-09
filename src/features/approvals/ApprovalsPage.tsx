import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, MessageSquare } from 'lucide-react';
import { useDrawer } from '@/hooks/useDrawer';
import { useToast } from '@/components/ui/toast';

export const ApprovalsPage: React.FC = () => {
  const { openDrawer } = useDrawer();
  const { addToast } = useToast();

  const handleApprove = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    addToast({
      type: 'success',
      title: 'Post Approved',
      message: `Post ${id} signed off and placed into automated queue.`,
    });
  };

  const handleReject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    addToast({
      type: 'warning',
      title: 'Revision Requested',
      message: `Post ${id} returned to creator with revision comments.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Approvals Gateway
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            16 posts pending review across agency clients
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="warning" className="px-3 py-1 text-xs">
            16 Pending
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            id: 'post-8822',
            author: 'David Kim',
            target: 'Instagram @summitgear',
            caption: 'Behind the scenes at our Colorado shoot. Testing windproof jackets in sub-zero ridge conditions...',
            date: 'Submitted 2 hours ago',
          },
          {
            id: 'post-8824',
            author: 'Elena Rostova',
            target: 'YouTube Shorts @SummitHQ',
            caption: 'Watch the full ascent of Mt. Morrison. Uncut 60-second summit sprint. Link in description!',
            date: 'Submitted 4 hours ago',
          },
        ].map((item) => (
          <Card
            key={item.id}
            onClick={() => openDrawer(item.id)}
            className="cursor-pointer hover:border-primary/50 transition-all group"
          >
            <CardHeader className="pb-3 border-b border-border/80">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-primary">{item.id}</span>
                <span className="text-[11px] text-muted font-mono">{item.date}</span>
              </div>
              <CardTitle className="text-xs text-muted font-normal mt-1">
                By <strong className="text-foreground">{item.author}</strong> for {item.target}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <p className="text-xs text-foreground/90 leading-relaxed line-clamp-3">
                {item.caption}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>2 notes</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => handleReject(item.id, e)}
                    className="h-8 px-2.5 text-xs gap-1 border-danger/40 text-danger hover:bg-danger/10"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    onClick={(e) => handleApprove(item.id, e)}
                    className="h-8 px-2.5 text-xs gap-1 shadow-sm"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
