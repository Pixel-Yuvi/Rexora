'use client';

import type { LucideIcon } from 'lucide-react';
import { AlertCircle, AlertTriangle, Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type InlineBannerTone = 'info' | 'warning' | 'danger';

const TONE_ICON: Record<InlineBannerTone, LucideIcon> = {
  info: Info,
  warning: AlertTriangle,
  danger: AlertCircle,
};

const TONE_CLASSES: Record<InlineBannerTone, string> = {
  info: 'border-primary/30 bg-primary/5 text-foreground',
  warning: 'border-warning/35 bg-warning/10 text-foreground',
  danger: 'border-danger/35 bg-danger/10 text-foreground',
};

const ICON_CLASSES: Record<InlineBannerTone, string> = {
  info: 'text-primary',
  warning: 'text-warning',
  danger: 'text-danger',
};

export interface InlineBannerProps {
  tone?: InlineBannerTone;
  title?: ReactNode;
  children?: ReactNode;
  icon?: LucideIcon | false;
  actions?: ReactNode;
  compact?: boolean;
  className?: string;
}

/**
 * Paperclip-patterned inline notice banner driven by semantic tokens.
 */
export function InlineBanner({
  tone = 'info',
  title,
  children,
  icon,
  actions,
  compact = false,
  className,
}: InlineBannerProps) {
  const Icon = icon === false ? null : (icon ?? TONE_ICON[tone]);
  return (
    <div
      role="note"
      className={cn(
        'flex flex-col gap-2 rounded-lg border sm:flex-row sm:items-start sm:justify-between',
        compact ? 'px-3.5 py-2.5' : 'p-4',
        TONE_CLASSES[tone],
        className,
      )}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {Icon && (
          <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', ICON_CLASSES[tone])} aria-hidden="true" />
        )}
        <div className="space-y-0.5 text-xs min-w-0">
          {title && <p className="font-semibold text-foreground leading-tight">{title}</p>}
          {children && <div className="text-muted leading-relaxed">{children}</div>}
        </div>
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 pl-6 sm:pl-0">{actions}</div>
      )}
    </div>
  );
}
