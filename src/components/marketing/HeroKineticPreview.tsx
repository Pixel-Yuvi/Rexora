'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  CheckCircle2,
  Film,
  Layers,
  Pause,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface BeatItem {
  id: string;
  index: string;
  label: string;
  title: string;
  summary: string;
  route: string;
  routeLabel: string;
  image: string;
  imageAlt: string;
  metrics: { label: string; value: string }[];
  icon: React.ComponentType<{ className?: string }>;
}

const FIRST_BEAT: BeatItem = {
  id: 'studio',
  index: '01',
  label: 'Content Studio',
  title: 'Compose once. Sculpt for every channel.',
  summary:
    'Author per-channel captions, attach reusable media assets, and move campaigns through role-gated approvals before they ever hit a queue.',
  route: '/features',
  routeLabel: 'Explore Platform',
  image: '/assets/promo/05-content-studio.png',
  imageAlt: 'Rexora Content Studio interface with channel overrides and caption composer',
  metrics: [
    { label: 'Workflow', value: 'Draft → Review → Queue' },
    { label: 'Isolation', value: 'Workspace RBAC' },
    { label: 'Timezone', value: 'Asia/Kolkata & Global' },
  ],
  icon: Layers,
};

const BEATS: BeatItem[] = [
  FIRST_BEAT,
  {
    id: 'clipper',
    index: '02',
    label: 'Creative Studio',
    title: 'Cinema-grade cuts right in your browser.',
    summary:
      'Decode, trim, add kinetic subtitles, and export crisp vertical 9:16 reels via hardware-accelerated WebCodecs and mp4-muxer.',
    route: '/studio',
    routeLabel: 'Explore Creative Studio',
    image: '/assets/promo/19-creative-studio-clipper.png',
    imageAlt: 'Rexora Creative Studio browser-native video clipper timeline',
    metrics: [
      { label: 'Engine', value: 'WebCodecs + mp4-muxer' },
      { label: 'Formats', value: '16:9 · 9:16 · 1:1' },
      { label: 'Audio', value: 'Voice Studio + WAV' },
    ],
    icon: Film,
  },
  {
    id: 'security',
    index: '03',
    label: 'Trust & Analytics',
    title: 'Sovereign isolation. Honest metrics.',
    summary:
      'PostgreSQL Row-Level Security, AES-256-GCM token envelopes, signed 2FA challenges, and explicit provenance separating demo data from live syncs.',
    route: '/security',
    routeLabel: 'Read Security Architecture',
    image: '/assets/promo/03-analytics.png',
    imageAlt: 'Rexora Analytics dashboard with multi-platform trend charts',
    metrics: [
      { label: 'Vault', value: 'AES-256-GCM Envelopes' },
      { label: 'Auth', value: 'TOTP 2FA + CSRF' },
      { label: 'Contracts', value: 'RFC 7807 Problem JSON' },
    ],
    icon: ShieldCheck,
  },
];

const CYCLE_MS = 6500;

export const HeroKineticPreview: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(FIRST_BEAT.id);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!autoPlay || prefersReduced) return;
    const timer = window.setInterval(() => {
      setActiveId((prev) => {
        const idx = BEATS.findIndex((b) => b.id === prev);
        const next = BEATS[(idx + 1) % BEATS.length];
        return next ? next.id : FIRST_BEAT.id;
      });
    }, CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [autoPlay, prefersReduced]);

  const active: BeatItem = BEATS.find((b) => b.id === activeId) ?? FIRST_BEAT;
  const Icon = active.icon;

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#d4af6e]/22 bg-[#0a0b0e]/92 p-5 shadow-[0_28px_80px_-28px_rgba(0,0,0,0.88)] backdrop-blur-2xl sm:p-8">
      <div
        aria-hidden="true"
        className="luxury-hairline pointer-events-none absolute inset-x-14 top-0 h-px"
      />

      {/* Top Stage Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Product capability chapters"
        >
          {BEATS.map((beat) => {
            const selected = beat.id === active.id;
            return (
              <button
                key={beat.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveId(beat.id);
                  setAutoPlay(false);
                }}
                className={cn(
                  'relative rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors',
                  selected ? 'text-[#f5f2ea]' : 'text-[#8e877a] hover:text-[#cfc8b8]',
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="hero-stage-tab"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-full border border-[#d4af6e]/40 bg-[#d4af6e]/12"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <span className={selected ? 'text-[#e7cfa0]' : 'text-[#6e685d]'}>
                    {beat.index}
                  </span>
                  <span>{beat.label}</span>
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setAutoPlay((p) => !p)}
          aria-label={autoPlay ? 'Pause stage rotation' : 'Resume stage rotation'}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#cfc8b8] transition-colors hover:border-[#d4af6e]/35 hover:text-[#f5f2ea]"
        >
          {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {autoPlay ? 'Auto' : 'Paused'}
        </button>
      </div>

      {/* Animated Auto-Advance Hairline */}
      {autoPlay && !prefersReduced && (
        <div className="h-[1px] w-full overflow-hidden bg-white/[0.04]">
          <motion.div
            key={active.id}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: CYCLE_MS / 1000, ease: 'linear' }}
            className="h-full origin-left bg-gradient-to-r from-[#8c6d3f] via-[#e7cfa0] to-[#34d399]"
          />
        </div>
      )}

      {/* Stage Content */}
      <div className="mt-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center"
          >
            <div className="lg:col-span-5">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#d4af6e]/30 bg-[#d4af6e]/10 text-[#e7cfa0]">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-heading text-2xl font-bold tracking-[-0.02em] text-[#f5f2ea] sm:text-3xl">
                {active.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#b9b2a4] sm:text-base">
                {active.summary}
              </p>

              <div className="mt-6 space-y-2.5">
                {active.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5"
                  >
                    <span className="flex items-center gap-2 text-xs text-[#9e978a]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#34d399]" />
                      {m.label}
                    </span>
                    <span className="font-mono text-[11px] font-medium text-[#f5f2ea]">
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                href={active.route}
                className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#e7cfa0] transition-colors hover:text-[#f5e6c4]"
              >
                {active.routeLabel}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-[#d4af6e]/20 bg-black shadow-2xl">
                <img
                  src={active.image}
                  alt={active.imageAlt}
                  className="aspect-video w-full object-cover object-top"
                />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
