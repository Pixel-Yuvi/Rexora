'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    'default' | 'primary' | 'info' | 'success' | 'warning' | 'danger' | 'neutral' | 'outline';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  children,
  ...props
}) => {
  const variants = {
    default: 'bg-primary/15 text-primary border border-primary/30',
    primary: 'bg-primary text-primary-foreground font-semibold',
    info: 'bg-sky-500/15 text-sky-400 border border-sky-500/30',
    success: 'bg-success/15 text-success border border-success/30',
    warning: 'bg-warning/15 text-warning border border-warning/30',
    danger: 'bg-danger/15 text-danger border border-danger/30',
    neutral: 'bg-surface-elevated text-muted border border-border',
    outline: 'border border-border text-foreground',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide uppercase font-mono select-none',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
};
