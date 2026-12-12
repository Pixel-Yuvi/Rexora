'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import { createTimeline, stagger } from 'animejs';
import { ArrowRight, CreditCard, RefreshCw } from 'lucide-react';
import { Button } from './button';
import { AnimeSignalGraphics, OrbitalPulseBadge, prefersReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface ErrorPageProps {
  code: string;
  title: string;
  message: string;
  detail?: string;
  eyebrow?: string;
  workspaceHref?: string;
  workspaceLabel?: string;
  signInHref?: string;
  upgradeHref?: string;
  upgradeLabel?: string;
  onRetry?: () => void;
  retryLabel?: string;
  showSignalGraphics?: boolean;
  className?: string;
}

const primaryLinkClassName =
  'inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-background shadow-sm transition-all duration-150 hover:bg-primary-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]';
const outlineLinkClassName =
  'inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-all duration-150 hover:border-primary/50 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]';

export function ErrorPage({
  code,
  title,
  message,
  detail,
  eyebrow,
  workspaceHref = '/app/summit-agency/overview',
  workspaceLabel = 'Return to Workspace',
  signInHref = '/login',
  upgradeHref,
  upgradeLabel = 'Upgrade Workspace',
  onRetry,
  retryLabel = 'Try Again',
  showSignalGraphics = true,
  className,
}: ErrorPageProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  const eyebrowLabel =
    eyebrow ??
    (code === '402'
      ? 'Payment Required'
      : code === '404'
        ? 'Not Found'
        : code === '500'
          ? 'Internal Server Error'
          : 'Error');

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = stageRef.current;
    if (!root) return;
    const items = root.querySelectorAll<HTMLElement>('[data-error-stagger]');
    if (!items.length) return;

    const tl = createTimeline({ defaults: { duration: 240, ease: 'outCubic' } });
    tl.add(items, {
      opacity: [0.25, 1],
      translateY: [10, 0],
      delay: stagger(45, { start: 0 }),
    });
    return () => {
      tl.pause();
    };
  }, []);

  const primaryAction: ReactNode = upgradeHref ? (
    <Link href={upgradeHref} className={primaryLinkClassName}>
      <CreditCard className="h-4 w-4" aria-hidden="true" />
      <span>{upgradeLabel}</span>
    </Link>
  ) : onRetry ? (
    <Button type="button" onClick={onRetry} className="w-full gap-2">
      <RefreshCw className="h-4 w-4" aria-hidden="true" />
      <span>{retryLabel}</span>
    </Button>
  ) : (
    <Link href={workspaceHref} className={primaryLinkClassName}>
      <span>{workspaceLabel}</span>
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );

  const showWorkspaceLink = Boolean(upgradeHref || onRetry);

  return (
    <div
      ref={stageRef}
      className={cn(
        'flex min-h-screen items-center justify-center bg-[#0C0E13] px-6 py-10 text-foreground sm:px-10',
        className,
      )}
    >
      <main
        aria-labelledby="error-page-title"
        aria-describedby="error-page-message"
        className="w-full max-w-md"
      >
        <div data-error-stagger className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-elevated p-1.5">
              <img
                src="/assets/branding/rexora-mark.svg"
                alt=""
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-heading text-sm font-semibold leading-none tracking-tight text-foreground">
                Rexora
              </span>
              <span className="mt-0.5 text-xs text-muted">Media Studio</span>
            </div>
          </div>
          <span className="font-mono text-xs text-muted">v1.0.0</span>
        </div>

        <section className="space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-elevated-card sm:p-7">
          <div data-error-stagger className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-elevated px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-muted">
              <span className="tabular-nums text-foreground">{code}</span>
              <span aria-hidden="true">·</span>
              <span>{eyebrowLabel}</span>
            </span>
            <OrbitalPulseBadge className="h-8 w-8 shrink-0" />
          </div>

          <div data-error-stagger className="space-y-3">
            <h1
              id="error-page-title"
              className="font-heading text-3xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-[2.25rem]"
            >
              {title}
            </h1>
            <p
              id="error-page-message"
              className="max-w-[46ch] text-[15px] leading-relaxed text-muted"
            >
              {message}
            </p>
          </div>

          {detail ? (
            <div data-error-stagger className="rounded-xl border border-danger/40 bg-danger/10 p-3">
              <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-danger">
                Error detail
              </p>
              <p className="mt-1.5 break-words font-mono text-xs leading-relaxed text-danger [overflow-wrap:anywhere]">
                {detail}
              </p>
            </div>
          ) : null}

          {showSignalGraphics ? (
            <div data-error-stagger aria-hidden="true">
              <AnimeSignalGraphics bars={24} className="w-full justify-between" />
            </div>
          ) : null}

          <div data-error-stagger className="space-y-2.5 pt-1">
            {primaryAction}
            <div className="grid grid-cols-2 gap-2.5">
              {showWorkspaceLink ? (
                <Link href={workspaceHref} className={outlineLinkClassName}>
                  <span>{workspaceLabel}</span>
                </Link>
              ) : null}
              <Link
                href={signInHref}
                className={cn(outlineLinkClassName, !showWorkspaceLink && 'col-span-2')}
              >
                <span>Sign In</span>
              </Link>
            </div>
          </div>
        </section>

        <p data-error-stagger className="mt-4 text-center font-mono text-[11px] text-muted">
          Cut locally. Schedule everywhere.
        </p>
      </main>
    </div>
  );
}
