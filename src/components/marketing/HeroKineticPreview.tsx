'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  Film,
  Layers,
  LayoutDashboard,
  Pause,
  Play,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StageItem {
  id: string;
  index: string;
  label: string;
  urlPath: string;
  title: string;
  summary: string;
  route: string;
  routeLabel: string;
  image: string;
  imageAlt: string;
  metrics: { label: string; value: string }[];
  icon: React.ComponentType<{ className?: string }>;
}

const STAGES: StageItem[] = [
  {
    id: 'overview',
    index: '01',
    label: 'Overview',
    urlPath: '/summit-agency/overview',
    title: 'Every workspace pulse in one glance.',
    summary:
      'Track scheduled queues, team approvals, account health, and recent publishing activity without switching tabs or losing context.',
    route: '/app/summit-agency/overview',
    routeLabel: 'Open Overview',
    image: '/assets/marketing/overview-desktop.webp',
    imageAlt: 'Rexora Workspace Overview dashboard showing KPIs, queue status, and activity',
    metrics: [
      { label: 'Scope', value: 'Multi-Workspace' },
      { label: 'Views', value: '18 Dedicated Routes' },
      { label: 'Roles', value: '5 RBAC Levels' },
    ],
    icon: LayoutDashboard,
  },
  {
    id: 'studio',
    index: '02',
    label: 'Content Studio',
    urlPath: '/summit-agency/studio',
    title: 'Write once. Tailor for every channel.',
    summary:
      'Draft posts with platform-specific overrides, reusable media attachments, hashtag vaults, and one-click X/LinkedIn/IG/Shorts remixing.',
    route: '/app/summit-agency/studio',
    routeLabel: 'Open Content Studio',
    image: '/assets/marketing/studio-desktop.webp',
    imageAlt: 'Rexora Content Studio post composer with per-channel overrides',
    metrics: [
      { label: 'Platforms', value: 'YT · IG · FB · TT · X · LI · TW' },
      { label: 'Remixer', value: 'Thread & Hook Splits' },
      { label: 'Imports', value: 'RFC-4180 Bulk CSV' },
    ],
    icon: Layers,
  },
  {
    id: 'calendar',
    index: '03',
    label: 'Calendar',
    urlPath: '/summit-agency/calendar',
    title: 'Plan queues visually across timezones.',
    summary:
      'Reschedule campaigns cleanly, preview your Instagram 3x3 grid before publishing, and spot open Asia/Kolkata posting windows.',
    route: '/app/summit-agency/calendar',
    routeLabel: 'Open Calendar',
    image: '/assets/marketing/calendar-desktop.webp',
    imageAlt: 'Rexora Publishing Calendar with scheduled multi-channel queue',
    metrics: [
      { label: 'Grid View', value: '3×3 Visual Feed Preview' },
      { label: 'Auto-Slot', value: 'Conflict-Free Scheduling' },
      { label: 'Timezone', value: 'Asia/Kolkata & Global' },
    ],
    icon: CalendarDays,
  },
  {
    id: 'clipper',
    index: '04',
    label: 'Auto-Clipper',
    urlPath: '/summit-agency/creative-studio',
    title: 'Browser-native reels, captions & WAV audio.',
    summary:
      'Cut 16:9 videos into 9:16 Reels or Shorts, style word-chasing captions, export SRT/VTT/ASS, and master voiceovers right in your tab.',
    route: '/app/summit-agency/creative-studio',
    routeLabel: 'Launch Creative Studio',
    image: '/assets/marketing/creative-studio-desktop.webp',
    imageAlt: 'Rexora Creative Studio browser-native video clipper and timeline editor',
    metrics: [
      { label: 'Engine', value: 'WebCodecs + mp4-muxer' },
      { label: 'Captions', value: 'Karaoke ASS / SRT / VTT' },
      { label: 'Privacy', value: 'Local In-Tab Processing' },
    ],
    icon: Film,
  },
  {
    id: 'approvals',
    index: '05',
    label: 'Approvals',
    urlPath: '/summit-agency/approvals',
    title: 'Ship campaigns with client sign-off.',
    summary:
      'Route drafts through structured editorial review queues with revision notes and role checks before anything reaches a publishing slot.',
    route: '/app/summit-agency/approvals',
    routeLabel: 'Open Approvals',
    image: '/assets/marketing/approvals-desktop.webp',
    imageAlt: 'Rexora Editorial Approvals queue with review actions',
    metrics: [
      { label: 'States', value: 'Draft → Review → Approved' },
      { label: 'Security', value: 'Tenant-Isolated RLS' },
      { label: 'Audit', value: 'Full Activity History' },
    ],
    icon: CheckSquare,
  },
  {
    id: 'analytics',
    index: '06',
    label: 'Analytics',
    urlPath: '/summit-agency/analytics',
    title: 'Honest reporting. Zero mystery numbers.',
    summary:
      'Inspect channel trends, publishing velocity, and exportable reports with clear badges distinguishing sandbox demos from live syncs.',
    route: '/app/summit-agency/analytics',
    routeLabel: 'Open Analytics',
    image: '/assets/marketing/analytics-desktop.webp',
    imageAlt: 'Rexora Analytics dashboard with multi-platform trend charts',
    metrics: [
      { label: 'Provenance', value: 'Sandbox vs Live Labels' },
      { label: 'Exports', value: 'Reports & CSV Ready' },
      { label: 'Auth Guard', value: 'Honest HTTP 501 Fail' },
    ],
    icon: BarChart3,
  },
];

const FIRST_STAGE: StageItem = STAGES[0]!;
const CYCLE_MS = 6000;

export const HeroKineticPreview: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(FIRST_STAGE.id);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);
  const prefersReduced = useReducedMotion();
  const reduceMotion = mounted && Boolean(prefersReduced);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!autoPlay || reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveId((prev) => {
        const idx = STAGES.findIndex((b) => b.id === prev);
        const next = STAGES[(idx + 1) % STAGES.length];
        return next ? next.id : FIRST_STAGE.id;
      });
    }, CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [autoPlay, reduceMotion]);

  const active: StageItem = STAGES.find((b) => b.id === activeId) ?? FIRST_STAGE;
  const Icon = active.icon;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-5 mkt-stage-shadow sm:p-8">

      {/* Module Tab Rail */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Interactive product walkthrough"
        >
          {STAGES.map((stage) => {
            const selected = stage.id === active.id;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveId(stage.id);
                  setAutoPlay(false);
                }}
                className={cn(
                  'relative rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors',
                  selected ? 'text-primary-foreground' : 'text-muted hover:text-foreground',
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="hero-stage-tab"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-primary"
                  />
                )}
                <span className="relative z-10">{stage.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setAutoPlay((p) => !p)}
          aria-label={autoPlay ? 'Pause product tour' : 'Resume product tour'}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-active"
        >
          {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {autoPlay ? 'Auto' : 'Paused'}
        </button>
      </div>

      {/* Auto-advance progress line */}
      {autoPlay && !reduceMotion && (
        <div className="h-[2px] w-full overflow-hidden bg-surface-elevated">
          <motion.div
            key={active.id}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: CYCLE_MS / 1000, ease: 'linear' }}
            className="h-full origin-left bg-primary"
          />
        </div>
      )}

      {/* Stage Body */}
      <div className="mt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center"
          >
            <div className="lg:col-span-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface-elevated text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-heading text-2xl font-medium tracking-[-0.02em] text-foreground">
                {active.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{active.summary}</p>

              <div className="mt-5 divide-y divide-border border-y border-border">
                {active.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <span className="flex items-center gap-2 text-xs text-muted">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                      {m.label}
                    </span>
                    <span className="text-right text-xs font-medium text-foreground">
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                href={active.route}
                className="group mt-5 inline-flex items-center gap-1.5 border-b border-primary pb-0.5 text-sm font-medium text-primary transition-colors hover:text-primary-strong"
              >
                {active.routeLabel}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* Product Window Chrome */}
            <div className="lg:col-span-8">
              <div className="overflow-hidden rounded-xl border border-border bg-[#141311] shadow-[0_18px_48px_-24px_rgba(28,26,23,0.22)]">
                <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#1B1A17] px-4 py-2.5">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  </div>
                  <div className="truncate font-mono text-[11px] text-[#A59F95]">
                    {active.urlPath}
                  </div>
                  <span className="hidden rounded-full bg-[#6FB3A1]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#A9DDD0] sm:inline-flex">
                    App view
                  </span>
                </div>
                <div className="aspect-[16/10] w-full overflow-hidden bg-black">
                  <img
                    src={active.image}
                    alt={active.imageAlt}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
