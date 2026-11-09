import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useDrawer } from '@/hooks/useDrawer';

export const CalendarPage: React.FC = () => {
  const { openDrawer } = useDrawer();

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const cells = [
    { day: 10, posts: [{ id: 'post-8821', title: 'Alpine Drop Reel', platform: 'IG', time: '18:00' }] },
    { day: 11, posts: [] },
    { day: 12, posts: [{ id: 'post-8822', title: 'Colorado Shoot', platform: 'YT', time: '14:30' }] },
    { day: 13, posts: [] },
    { day: 14, posts: [{ id: 'post-8823', title: 'Weekend Expedition', platform: 'FB', time: '19:00' }] },
    { day: 15, posts: [] },
    { day: 16, posts: [] },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">
            Content Calendar
          </h1>
          <p className="text-xs text-muted font-mono mt-0.5">
            November 2026 • Visual drag-and-drop schedule
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center border border-border rounded-lg bg-surface">
            <button className="p-2 hover:bg-surface-elevated text-muted hover:text-foreground">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-3 text-xs font-semibold font-mono text-foreground">Nov 2026</span>
            <button className="p-2 hover:bg-surface-elevated text-muted hover:text-foreground">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <Button size="sm" className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Schedule
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="p-4 border-b border-border bg-surface-elevated/30">
          <CardTitle className="text-sm font-semibold">Weekly Publishing Grid</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-7 border-b border-border bg-surface-elevated/50 text-center font-mono text-xs font-semibold text-muted py-2">
            {days.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 min-h-[360px] divide-x divide-border">
            {cells.map((cell, idx) => (
              <div
                key={idx}
                className="p-2 min-h-[120px] bg-surface/30 hover:bg-surface-elevated/40 transition-colors flex flex-col justify-between"
              >
                <div className="text-right text-xs font-mono font-medium text-muted">{cell.day}</div>
                <div className="space-y-1.5 mt-2">
                  {cell.posts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => openDrawer(p.id)}
                      className="p-1.5 rounded-md border border-primary/40 bg-primary/10 text-primary text-[11px] font-medium cursor-pointer hover:bg-primary/20 transition-colors shadow-sm"
                    >
                      <span className="font-bold mr-1">[{p.platform}]</span>
                      <span>{p.title}</span>
                      <div className="text-[10px] text-muted font-mono">{p.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
