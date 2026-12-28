'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const CHAPTERS = [
  {
    index: '01',
    title: 'Draft once, remix for every channel',
    lead: 'Master captions, platform overrides, and media attachments share one calm composer.',
    body: 'Split a launch post into an X thread, spaced LinkedIn copy, Instagram caption, and Shorts description without losing track of character limits or attached assets.',
    route: '/app/summit-agency/studio',
    cta: 'Open Content Studio',
    image: '/assets/marketing/studio-desktop.webp',
    alt: 'Rexora Content Studio composer with per-channel caption overrides',
    caption: 'Content Studio · Per-channel overrides',
  },
  {
    index: '02',
    title: 'Review and schedule on a shared timeline',
    lead: 'Editorial approvals gate the calendar so drafts never publish accidentally.',
    body: 'Inspect the 3×3 Instagram grid before dispatch, spot open Asia/Kolkata slots, and keep revision notes attached directly to the workspace queue.',
    route: '/app/summit-agency/calendar',
    cta: 'Explore Calendar',
    image: '/assets/marketing/calendar-desktop.webp',
    alt: 'Rexora visual publishing calendar and 3x3 feed grid preview',
    caption: 'Publishing Calendar · 3×3 grid & queue',
  },
  {
    index: '03',
    title: 'Measure outcomes with explicit provenance',
    lead: 'Sample workspace fixtures are clearly labelled and never pose as live telemetry.',
    body: 'Track reach, engagement splits, and post velocity across dedicated routes—moving from sandbox evaluation to live OAuth sync only when your keys are verified.',
    route: '/app/summit-agency/analytics',
    cta: 'Inspect Analytics',
    image: '/assets/marketing/analytics-desktop.webp',
    alt: 'Rexora analytics dashboard with Mineral Jade and Warm Copper series',
    caption: 'Analytics · Explicit provenance labels',
  },
];

export const EditorialChapterStage: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const prefersReduced = useReducedMotion();
  const active = CHAPTERS[activeIdx] ?? CHAPTERS[0]!;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
      {/* Left Interactive Chapter Rail (true 01 -> 02 -> 03 publishing sequence) */}
      <div className="lg:col-span-5">
        <h2 className="font-heading text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.028em] text-foreground">
          One workflow from first draft to published queue.
        </h2>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
          Every stage reads from the same workspace state, so status labels, deadlines, and
          approvals agree on every screen.
        </p>

        <ol className="mt-10 divide-y divide-border border-y border-border">
          {CHAPTERS.map((chapter, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <li key={chapter.index}>
                <button
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-expanded={isSelected}
                  className="group w-full py-6 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={cn(
                        'font-mono text-xs tabular-nums transition-colors duration-200',
                        isSelected ? 'text-primary' : 'text-muted group-hover:text-foreground',
                      )}
                    >
                      {chapter.index}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3
                        className={cn(
                          'font-heading text-[1.35rem] font-normal leading-snug tracking-[-0.02em] transition-colors duration-200',
                          isSelected ? 'text-foreground' : 'text-muted group-hover:text-foreground',
                        )}
                      >
                        {chapter.title}
                      </h3>
                      <AnimatePresence initial={false}>
                        {isSelected && (
                          <motion.div
                            initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <p className="mt-3 text-[14.5px] leading-relaxed text-foreground/85">
                              {chapter.lead}
                            </p>
                            <p className="mt-2 text-[14px] leading-relaxed text-muted">
                              {chapter.body}
                            </p>
                            <Link
                              href={chapter.route}
                              onClick={(e) => e.stopPropagation()}
                              className="mt-4 inline-flex items-center gap-1.5 border-b border-primary pb-0.5 text-[13.5px] font-medium text-primary transition-colors hover:text-primary-strong"
                            >
                              {chapter.cta}
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Right Sticky Editorial Preview Stage (single elevation: hairline border only) */}
      <div className="lg:sticky lg:top-24 lg:col-span-7">
        <div className="overflow-hidden rounded-2xl border border-border bg-sidebar">
          <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3">
            <span className="font-mono text-[11px] text-muted">{active.index} / 03</span>
            <span className="truncate text-[12px] text-foreground/85">{active.caption}</span>
            <span className="hidden font-mono text-[11px] text-primary sm:inline">Live UI</span>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden bg-background">
            <AnimatePresence mode="wait">
              <motion.img
                key={active.image}
                src={active.image}
                alt={active.alt}
                initial={
                  prefersReduced
                    ? false
                    : { opacity: 0, clipPath: 'inset(0 0 6% 0)', scale: 1.015 }
                }
                animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)', scale: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full object-cover object-top"
              />
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
