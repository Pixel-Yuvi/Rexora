'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative overflow-hidden rounded-md bg-surface-elevated/90',
        className,
      )}
      {...props}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-foreground/[0.045] to-transparent animate-shimmer motion-reduce:hidden" />
    </div>
  );
}

export function SkeletonText({
  lines = 2,
  className,
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, idx) => (
        <Skeleton
          key={idx}
          className={cn('h-3.5', idx === lines - 1 && lines > 1 ? 'w-3/5' : 'w-full')}
        />
      ))}
    </div>
  );
}

export function SkeletonAvatar({
  size = 'md',
  shape = 'circle',
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  shape?: 'circle' | 'rounded';
  className?: string;
}) {
  const dims = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-14 w-14' : 'h-10 w-10';
  return (
    <Skeleton
      className={cn(dims, shape === 'circle' ? 'rounded-full' : 'rounded-lg', 'shrink-0', className)}
    />
  );
}

export function SkeletonPageHeader({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div className="space-y-2">
        <Skeleton className="h-7 w-56 rounded-lg" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-9 w-28 rounded-lg" />
        <Skeleton className="h-9 w-32 rounded-lg" />
      </div>
    </div>
  );
}

export function SkeletonStatGrid({
  count = 4,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4', className)}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-border bg-surface p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
          <Skeleton className="h-8 w-28 rounded-lg" />
          <Skeleton className="h-3 w-36" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonChart({
  height = 'h-[260px]',
  className,
}: {
  height?: string;
  className?: string;
}) {
  const barHeights = ['42%', '68%', '55%', '84%', '62%', '76%', '48%', '90%', '64%', '72%'];
  return (
    <div
      aria-hidden="true"
      className={cn('rounded-xl border border-border bg-surface p-5 space-y-4', className)}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-3 w-64 max-w-full" />
        </div>
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
      <div className={cn('flex items-end gap-3 pt-4', height)}>
        {barHeights.map((h, idx) => (
          <Skeleton key={idx} className="flex-1 rounded-t-md" style={{ height: h }} />
        ))}
      </div>
    </div>
  );
}

export function SkeletonTable({
  rows = 5,
  columns = 5,
  className,
}: {
  rows?: number;
  columns?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn('overflow-hidden rounded-xl border border-border bg-surface', className)}
    >
      <div className="grid gap-4 border-b border-border bg-surface-elevated/40 px-5 py-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, c) => (
          <Skeleton key={c} className="h-3 w-20 max-w-full" />
        ))}
      </div>
      <div className="divide-y divide-border/70">
        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={r}
            className="grid items-center gap-4 px-5 py-4"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((_, c) => (
              <Skeleton
                key={c}
                className={cn('h-4', c === 0 ? 'w-4/5' : c === columns - 1 ? 'w-16 ml-auto' : 'w-3/5')}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonMediaGrid({
  count = 8,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn('grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4', className)}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-xl border border-border bg-surface"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="space-y-2 p-3.5">
            <Skeleton className="h-3.5 w-3/4" />
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-12" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonEditor({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('grid grid-cols-1 gap-6 lg:grid-cols-12', className)}
    >
      <div className="space-y-4 rounded-xl border border-border bg-surface p-5 lg:col-span-7">
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-44 w-full rounded-lg" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-8 w-36 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>
      <div className="space-y-4 rounded-xl border border-border bg-surface p-5 lg:col-span-5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="aspect-[4/3] w-full rounded-xl" />
        <SkeletonText lines={3} />
      </div>
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div role="status" aria-label="Loading workspace" className="space-y-6">
      <SkeletonPageHeader />
      <SkeletonStatGrid count={4} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <SkeletonChart className="lg:col-span-8" />
        <div className="rounded-xl border border-border bg-surface p-5 space-y-4 lg:col-span-4">
          <Skeleton className="h-4 w-36" />
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <SkeletonAvatar size="sm" shape="rounded" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
