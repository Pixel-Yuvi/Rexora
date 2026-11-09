import React from 'react';
import { useDrawer } from '@/hooks/useDrawer';
import { Drawer } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

export const ContextualDrawer: React.FC = () => {
  const { isOpen, drawerId, closeDrawer } = useDrawer();

  if (!isOpen || !drawerId) return null;

  // Drawer ID format: type-id (e.g. post-8821, media-441, channel-1)
  const [entityType, entityId] = drawerId.split('-');

  return (
    <Drawer
      open={isOpen}
      onClose={closeDrawer}
      title={
        entityType === 'post'
          ? `Post Inspection #${entityId}`
          : entityType === 'media'
          ? `Media Asset #${entityId}`
          : `Entity Details (${drawerId})`
      }
      subtitle="Contextual details synchronized with active URL"
      footer={
        <div className="flex items-center justify-between gap-3">
          <Button variant="outline" size="sm" onClick={closeDrawer}>
            Close Inspector
          </Button>
          <Button size="sm" className="gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            Approve & Sync
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {entityType === 'post' && (
          <>
            <div className="p-4 rounded-xl border border-border bg-surface-elevated space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="success">Scheduled</Badge>
                <span className="text-xs font-mono text-muted">Nov 14, 2026 • 18:00 UTC</span>
              </div>
              <p className="text-sm text-foreground leading-relaxed">
                The new alpine series drops tomorrow at dawn. Engineered for extremes, built for the summit. #alpinelife #outdoorclimbing
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-mono font-semibold text-muted uppercase">Target Networks</h4>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-channel-instagram/40 text-channel-instagram">
                  Instagram @summitgear
                </Badge>
                <Badge variant="outline" className="border-channel-youtube/40 text-channel-youtube">
                  YouTube @SummitHQ
                </Badge>
              </div>
            </div>

            <div className="p-3 rounded-lg border border-border/80 bg-surface text-xs space-y-1">
              <span className="font-semibold text-foreground">Audit Trace:</span>
              <p className="text-muted">Drafted by Elena Rostova • Approved by Sarah Jenkins</p>
            </div>
          </>
        )}

        {entityType !== 'post' && (
          <div className="p-6 rounded-xl border border-dashed border-border text-center space-y-2">
            <AlertTriangle className="h-8 w-8 text-warning mx-auto" />
            <h4 className="text-sm font-semibold text-foreground">Inspector Ready</h4>
            <p className="text-xs text-muted">
              Deep entity inspections for {entityType} (#{entityId}) will hydrate live data in Stage 06.
            </p>
          </div>
        )}
      </div>
    </Drawer>
  );
};
