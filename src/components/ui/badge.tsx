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
    default: 'bg-primary/12 text-primary border border-primary/25',
    primary: 'bg-primary text-primary-foreground font-medium',
    info: 'bg-surface-elevated text-secondary border border-border',
    success: 'bg-success/12 text-success border border-success/25',
    warning: 'bg-warning/12 text-warning border border-warning/25',
    danger: 'bg-danger/12 text-danger border border-danger/25',
    neutral: 'bg-surface-elevated text-muted border border-border',
    outline: 'border border-border text-secondary',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium select-none',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
};
