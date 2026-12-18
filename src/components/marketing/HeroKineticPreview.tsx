'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  CalendarClock,
  CheckCircle2,
  Film,
  Layers,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface BeatItem {
  id: string;
  label: string;
  title: string;
  summary: string;
  route: string;
  routeLabel: string;
  metrics: { label: string; value: string }[];
  icon: React.ComponentType<{ className?: string }>;
}

const FIRST_BEAT: BeatItem = {
  id: 'studio',
  label: '01 · Content Studio',
  title: 'Write once. Tailor per channel.',
  summary:
    'Compose platform-specific captions, attach reusable media assets, and route drafts through role-gated approvals before anything enters the queue.',
  route: '/features',
  routeLabel: 'Explore Platform Modules',
  metrics: [
    { label: 'Workflow', value: 'Draft → Review → Scheduled' },
    { label: 'Isolation', value: 'Workspace-scoped RBAC' },
    { label: 'Timezone', value: 'Asia/Kolkata & Global' },
  ],
  icon: Layers,
};

const BEATS: BeatItem[] = [
  FIRST_BEAT,
  {
    id: 'clipper',
    label: '02 · Creative Studio',
    title: 'Browser-native WebCodecs & MP4 muxing.',
    summary:
      'Trim, caption, and export vertical 9:16 clips directly in the browser using WebCodecs and mp4-muxer—no heavy server queue required.',
    route: '/studio',
    routeLabel: 'Inspect Creative Studio',
    metrics: [
      { label: 'Pipeline', value: 'WebCodecs + mp4-muxer' },
      { label: 'Formats', value: '16:9, 9:16, 1:1' },
      { label: 'Audio', value: 'Voice Studio + Captions' },
    ],
    icon: Film,
  },
  {
    id: 'security',
    label: '03 · Security & RBAC',
    title: 'Multi-tenant isolation by default.',
    summary:
      'PostgreSQL Row-Level Security, AES-256-GCM token envelopes, TOTP two-factor authentication, and strict CSRF protection on every mutating call.',
    route: '/security',
    routeLabel: 'Read Security Architecture',
    metrics: [
      { label: 'Tokens', value: 'AES-256-GCM + HS256' },
      { label: 'Auth', value: 'TOTP 2FA + HttpOnly' },
      { label: 'Errors', value: 'RFC 7807 Problem JSON' },
    ],
    icon: ShieldCheck,
  },
];

export const HeroKineticPreview: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(FIRST_BEAT.id);
  const active: BeatItem = BEATS.find((b) => b.id === activeId) ?? FIRST_BEAT;
  const Icon = active.icon;

  return (
    <div className="rounded-3xl border border-white/10 bg-[#0c1110]/90 p-5 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="font-mono text-xs uppercase tracking-wider text-zinc-400">
            Interactive Stage Preview
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Product capabilities">
          {BEATS.map((beat) => {
            const selected = beat.id === active.id;
            return (
              <button
                key={beat.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(beat.id)}
                className={cn(
                  'rounded-lg px-3 py-1.5 font-mono text-xs transition-all',
                  selected
                    ? 'bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/40'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200',
                )}
              >
                {beat.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 min-h-[240px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center"
          >
            <div className="lg:col-span-7">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {active.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {active.summary}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link
                  href={active.route}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 hover:text-emerald-200"
                >
                  {active.routeLabel}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                  <CalendarClock className="h-3.5 w-3.5" />
                  Dedicated route · Zero single-page clutter
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 lg:col-span-5">
              {active.metrics.map((m) => (
                <div
                  key={m.label}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5"
                >
                  <span className="flex items-center gap-2 text-xs font-medium text-zinc-400">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    {m.label}
                  </span>
                  <span className="font-mono text-xs font-semibold text-zinc-100">
                    {m.value}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3">
                <span className="flex items-center gap-2 text-xs text-emerald-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  Architecture
                </span>
                <span className="font-mono text-xs text-emerald-300">Next.js 15 + Express</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
