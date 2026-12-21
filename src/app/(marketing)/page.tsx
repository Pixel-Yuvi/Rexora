import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Film,
  Globe,
  Layers,
  Lock,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { HeroKineticPreview } from '@/components/marketing/HeroKineticPreview';
import { ClipperWorkflowShowcase } from '@/components/marketing/ClipperWorkflowShowcase';
import { CompetitorComparison } from '@/components/marketing/CompetitorComparison';
import { ShowcaseReelFrame } from '@/components/marketing/ShowcaseReelFrame';

export const metadata: Metadata = {
  title: 'Rexora — One Workspace. Seven Channels. Built-In Video Studio.',
  description:
    'Plan, clip vertical video, caption, approve and schedule across seven social channels with browser-native WebCodecs and multi-workspace isolation.',
};

const SUB_PAGES = [
  {
    href: '/features',
    index: '01',
    badge: 'Platform',
    title: 'Eight Focused Modules',
    description: 'Overview, Content Studio, Calendar, Media, Approvals, Team, Chat, and Reports.',
    icon: Layers,
  },
  {
    href: '/studio',
    index: '02',
    badge: 'Creative Studio',
    title: 'WebCodecs Clipper & Voice',
    description: 'Cut vertical 9:16 Reels, style word-chasing captions, and export WAV audio locally.',
    icon: Film,
  },
  {
    href: '/workflows',
    index: '03',
    badge: 'Workflows',
    title: 'Remixer, Grid & Heatmap',
    description: 'X thread splitting, Hashtag Vault, 3×3 Instagram Grid preview, and Bulk CSV.',
    icon: Workflow,
  },
  {
    href: '/channels',
    index: '04',
    badge: 'Channels',
    title: 'Seven Platform Connectors',
    description: 'YouTube, Instagram, Facebook, TikTok, X, LinkedIn, Twitch with PKCE & Sandbox.',
    icon: Globe,
  },
  {
    href: '/pricing',
    index: '05',
    badge: 'Pricing',
    title: '$0 Sandbox to Agency',
    description: 'Explore free in Sandbox mode, scale to teams, or self-host with your own keys.',
    icon: Sparkles,
  },
  {
    href: '/security',
    index: '06',
    badge: 'Security',
    title: 'PostgreSQL RLS & Vault',
    description: 'AES-256-GCM encrypted token vault, TOTP 2FA, CSRF protection, and role checks.',
    icon: Lock,
  },
];

const BENTO_GALLERY = [
  {
    src: '/assets/marketing/posts-desktop.webp',
    tag: 'Posts',
    title: 'Status-Tracked Post Pipeline',
    caption: 'Drafts, pending review, scheduled slots, published items, and failures in one queue.',
    span: 'lg:col-span-7',
  },
  {
    src: '/assets/marketing/accounts-desktop.webp',
    tag: 'Channels',
    title: '7-Platform Connector Hub',
    caption: 'Official PKCE OAuth flows plus 1-click Sandbox Quick-Connect for instant testing.',
    span: 'lg:col-span-5',
  },
  {
    src: '/assets/marketing/team-desktop.webp',
    tag: 'Team RBAC',
    title: 'Role-Gated Collaboration',
    caption: 'Owner, Admin, Editor, Analyst, and Viewer roles isolate client workspaces.',
    span: 'lg:col-span-4',
  },
  {
    src: '/assets/marketing/chat-desktop.webp',
    tag: 'Chat',
    title: 'Workspace-Scoped Threads',
    caption: 'Keep creative revisions and team decisions attached to the active campaign.',
    span: 'lg:col-span-4',
  },
  {
    src: '/assets/marketing/reports-desktop.webp',
    tag: 'Reports',
    title: 'Client-Ready Summaries',
    caption: 'Explicit provenance clearly separates sandbox sample fixtures from live channels.',
    span: 'lg:col-span-4',
  },
];

export default function MarketingHomePage() {
  return (
    <div className="overflow-x-clip">
      {/* Fluent Firefly-Grok Hero */}
      <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="mkt-reveal lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/[0.08] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-violet-200">
              <span className="mkt-pill-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Social Ops · Local Studio · Zero-API Bot
            </div>

            <h1 className="mt-6 font-heading text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-[#F2F5F7] sm:text-5xl lg:text-[3.35rem]">
              One workspace.
              <span className="block">Seven channels.</span>
              <span className="mkt-energy-text block bg-gradient-to-r from-violet-300 via-emerald-300 to-teal-200 bg-clip-text text-transparent">
                Built-in studio.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#A7B0BD] sm:text-lg">
              Write, remix threads, clip vertical Reels, caption, approve, and schedule every week
              across dedicated multi-page routes—with Leoi right beside you.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/demo"
                className="mkt-power-btn group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 px-6 py-3.5 text-sm font-semibold text-[#04120C] shadow-[0_12px_38px_-12px_rgba(52,211,153,0.65)] transition-transform hover:-translate-y-px"
              >
                Open Live Demo
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-[#F2F5F7] backdrop-blur-md transition-colors hover:border-violet-400/35 hover:bg-violet-500/[0.08]"
              >
                Try Video Clipper
                <ArrowUpRight className="h-4 w-4 text-violet-300" />
              </Link>
            </div>

            <dl className="mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-white/[0.08] pt-6">
              {[
                { value: '18', label: 'App Routes' },
                { value: '7', label: 'Channels' },
                { value: '0', label: 'Uploads to Clip' },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="font-heading text-2xl font-semibold text-[#F2F5F7]">{stat.value}</dd>
                  <dd className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7C8798]">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Framed Desktop Overview + Floating Mobile Companion */}
          <div className="relative lg:col-span-7">
            <div className="mkt-orbit pointer-events-none absolute -inset-8 -z-10 rounded-full" aria-hidden="true" />
            <div className="overflow-hidden rounded-[24px] border border-white/[0.14] bg-[#0B0C12] shadow-[0_32px_100px_-28px_rgba(0,0,0,0.95)]">
              <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#11121A] px-4 py-2.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
                </div>
                <span className="rounded-md border border-white/[0.06] bg-black/40 px-3 py-0.5 font-mono text-[10px] text-[#98A2B3]">
                  app.rexora.studio/summit-agency/overview
                </span>
                <span className="hidden rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-300 sm:inline-flex">
                  Sandbox
                </span>
              </div>
              <div className="aspect-[16/10] overflow-hidden bg-black">
                <img
                  src="/assets/marketing/overview-desktop.webp"
                  alt="Rexora workspace overview dashboard"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>

            <div className="absolute -bottom-5 -right-2 hidden w-[150px] overflow-hidden rounded-[22px] border border-violet-400/35 bg-[#0A0912] p-1.5 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.95)] xl:block">
              <div className="overflow-hidden rounded-[16px] border border-white/[0.08] bg-black">
                <img
                  src="/assets/marketing/overview-mobile.webp"
                  alt="Rexora mobile responsive workspace preview"
                  className="aspect-[9/19] w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6-Module Interactive Product Window */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-violet-300">
              Interactive Product Tour
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.025em] text-[#F2F5F7] sm:text-4xl">
              Switch views cleanly. Zero page reloads.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#98A2B3]">
            Every screenshot is captured from the live build across dedicated Next.js App Router
            sub-routes.
          </p>
        </div>
        <HeroKineticPreview />
      </section>

      {/* Interactive Clipper & Caption Engine */}
      <section className="border-y border-white/[0.07] bg-[#0A0B10]/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <ClipperWorkflowShowcase />
        </div>
      </section>

      {/* Bento Real-App Surface Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
              Across Every Route
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.025em] text-[#F2F5F7] sm:text-4xl">
              Built for teams that ship daily.
            </h2>
          </div>
          <Link
            href="/workflows"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-300 hover:text-violet-200"
          >
            Explore Workflows
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {BENTO_GALLERY.map((frame) => (
            <div
              key={frame.src}
              className={`mkt-holo overflow-hidden rounded-3xl border border-white/[0.09] bg-[#0B0C12] ${frame.span}`}
            >
              <div className="aspect-[16/10] overflow-hidden border-b border-white/[0.07] bg-black">
                <img
                  src={frame.src}
                  alt={frame.title}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="flex items-start justify-between gap-4 p-6">
                <div>
                  <h3 className="font-heading text-lg font-semibold text-[#F2F5F7]">
                    {frame.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#98A2B3]">{frame.caption}</p>
                </div>
                <span className="shrink-0 rounded-full border border-violet-400/25 bg-violet-500/[0.1] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-violet-200">
                  {frame.tag}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top-5 Competitor Benchmark */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <CompetitorComparison />
      </section>

      {/* Dedicated Sub-Pages Directory */}
      <section className="border-t border-white/[0.07] bg-[#0A0B10]/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mb-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-violet-300">
              Sub-Sites &amp; Architecture
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold text-[#F2F5F7] sm:text-4xl">
              Six dedicated marketing pages. Eighteen app routes.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {SUB_PAGES.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className="mkt-holo group flex flex-col justify-between rounded-3xl border border-white/[0.09] bg-[#0B0C12]/90 p-7"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-violet-400/25 bg-violet-500/[0.1] text-violet-200">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.2em] text-[#7C8798]">
                        {card.index} / {card.badge.toUpperCase()}
                      </span>
                    </div>
                    <h3 className="mt-5 font-heading text-xl font-semibold text-[#F2F5F7]">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">{card.description}</p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
                    Open {card.badge}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mt-12 grid grid-cols-1 items-center gap-8 rounded-[32px] border border-white/[0.1] bg-[radial-gradient(ellipse_at_top_left,rgba(139,92,246,0.16),rgba(11,12,18,0.96)_60%)] p-8 lg:grid-cols-12 lg:p-10">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Instant Sandbox
              </div>
              <h2 className="mt-3 font-heading text-3xl font-semibold text-[#F2F5F7]">
                Ready to inspect the full workspace?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A7B0BD]">
                Jump straight into the sample workspace—or ask Leoi in the bottom-right corner to
                take you to any page or run local hooks and thread splits.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/demo"
                  className="mkt-power-btn inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-semibold text-[#04120C]"
                >
                  Launch Workspace
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/channels"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-5 py-3 text-sm font-semibold text-[#F2F5F7] hover:bg-white/[0.08]"
                >
                  <Calendar className="h-4 w-4 text-violet-300" />
                  View 7 Channels
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <ShowcaseReelFrame
                src="/rexora-promo.mp4"
                poster="/assets/marketing/overview-desktop.webp"
                label="Rexora Signature Reel"
                badge="1080p MP4"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
