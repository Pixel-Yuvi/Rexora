'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export type OperationalStatus =
  | 'active'
  | 'connected'
  | 'scheduled'
  | 'published'
  | 'pending_approval'
  | 'expiring_soon'
  | 'draft'
  | 'disconnected'
  | 'error'
  | 'failed';

const STATUS_META: Record<
  OperationalStatus,
  { label: string; dotClass: string; textClass: string }
> = {
  active: { label: 'Connected', dotClass: 'bg-success', textClass: 'text-success' },
  connected: { label: 'Connected', dotClass: 'bg-success', textClass: 'text-success' },
  published: { label: 'Published', dotClass: 'bg-success', textClass: 'text-success' },
  scheduled: { label: 'Scheduled', dotClass: 'bg-primary', textClass: 'text-primary' },
  pending_approval: { label: 'Pending Review', dotClass: 'bg-warning', textClass: 'text-warning' },
  expiring_soon: { label: 'Token Expiring', dotClass: 'bg-warning', textClass: 'text-warning' },
  draft: { label: 'Draft', dotClass: 'bg-muted', textClass: 'text-muted' },
  disconnected: { label: 'Disconnected', dotClass: 'bg-muted/60', textClass: 'text-muted' },
  error: { label: 'Auth Error', dotClass: 'bg-danger', textClass: 'text-danger' },
  failed: { label: 'Failed', dotClass: 'bg-danger', textClass: 'text-danger' },
};

export interface StatusIndicatorProps {
  status: OperationalStatus;
  label?: string;
  className?: string;
}

/**
 * Paperclip-inspired unified status indicator using semantic tokens.
 */
export function StatusIndicator({ status, label, className }: StatusIndicatorProps) {
  const meta = STATUS_META[status] ?? STATUS_META.draft;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[11px] font-mono font-medium shrink-0',
        meta.textClass,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', meta.dotClass)} aria-hidden="true" />
      <span>{label ?? meta.label}</span>
    </span>
  );
}
