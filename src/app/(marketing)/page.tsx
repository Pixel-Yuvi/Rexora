import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Film,
  Layers,
  Lock,
  MessageSquare,
  Sparkles,
  Users,
} from 'lucide-react';
import { HeroKineticPreview } from '@/components/marketing/HeroKineticPreview';

export const metadata: Metadata = {
  title: 'Rexora — Sovereign Social Media Operations & Creative Studio',
  description:
    'Multi-workspace social media management, approvals, scheduling, and browser-native WebCodecs creative studio.',
};

const PAGE_DIRECTORY = [
  {
    href: '/features',
    badge: 'Platform',
    title: 'Multi-Workspace Operations',
    description:
      'Content Studio, Publishing Calendar, Media Library, Team RBAC, and Approvals—each built with workspace isolation.',
    icon: Layers,
  },
  {
    href: '/studio',
    badge: 'Creative Studio',
    title: 'WebCodecs & Motion Engine',
    description:
      'Browser-native video clipping, kinetic captions, aspect-ratio framing, and MP4 muxing with zero cloud render lock-in.',
    icon: Film,
  },
  {
    href: '/pricing',
    badge: 'Pricing',
    title: 'Transparent Workspace Tiers',
    description:
      'Start in the free Sandbox Workspace, scale to Agency Teams, or deploy self-hosted with your own Supabase & OAuth keys.',
    icon: Sparkles,
  },
  {
    href: '/security',
    badge: 'Security',
    title: 'Hardened by Architecture',
    description:
      'PostgreSQL RLS, AES-256-GCM token encryption, TOTP 2FA, CSRF double-submit guards, and honest provider boundaries.',
    icon: Lock,
  },
];

const SHOWCASE_FRAMES = [
  {
    src: '/assets/promo/05-content-studio.png',
    title: 'Content Studio & Overrides',
    caption: 'Platform-specific captions, media attachments, and draft routing.',
  },
  {
    src: '/assets/promo/19-creative-studio-clipper.png',
    title: 'WebCodecs Auto-Clipper',
    caption: 'Client-side video trimming and 9:16 vertical reel framing.',
  },
  {
    src: '/assets/promo/20-voice-studio-waveform.png',
    title: 'Voice Studio Waveform',
    caption: 'Audio cleanup filters and voiceover pacing inside the browser.',
  },
  {
    src: '/assets/promo/03-analytics.png',
    title: 'Provenance-Aware Analytics',
    caption: 'Explicitly separates sandbox demo series from live synced metrics.',
  },
];

const CHANNEL_MATRIX = [
  { name: 'YouTube & Shorts', state: 'Connector ready (requires OAuth keys)', ready: true },
  { name: 'Instagram Reels', state: 'Connector ready (requires OAuth keys)', ready: true },
  { name: 'Facebook Pages', state: 'Connector ready (requires OAuth keys)', ready: true },
  { name: 'TikTok', state: 'Planned integration', ready: false },
  { name: 'X (Twitter)', state: 'Planned integration', ready: false },
  { name: 'Twitch', state: 'Planned integration', ready: false },
];

export default function MarketingHomePage() {
  return (
    <div>
      {/* Kinetic Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.18),transparent_58%),radial-gradient(circle_at_82%_22%,rgba(20,184,166,0.12),transparent_45%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 font-mono text-xs text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Production Architecture · Multi-Page System
              </div>
              <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl lg:leading-[1.05]">
                Command every channel from one{' '}
                <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">
                  coherent studio
                </span>
                .
              </h1>
              <p className="mt-5 text-base leading-relaxed text-zinc-300 sm:text-lg">
                Rexora brings content planning, approval workflows, browser-native video
                clipping, and multi-tenant security into dedicated pages built for creators and
                agencies.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/app/summit-agency/overview"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-6 py-3.5 text-sm font-semibold text-zinc-950 shadow-xl shadow-emerald-500/20 transition-all hover:brightness-110"
                >
                  Open Demo Workspace
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/studio"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Watch Studio Reel
                </Link>
              </div>
            </div>

            {/* Real non-copyrighted local Rexora promo video */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#0b100e] shadow-2xl shadow-black/70">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    Rexora Motion Reel · Original Asset
                  </span>
                  <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                    1080p MP4
                  </span>
                </div>
                <video
                  src="/rexora-promo.mp4"
                  poster="/assets/promo/01-dark-overview.png"
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  className="aspect-video w-full bg-black object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-12">
            <HeroKineticPreview />
          </div>
        </div>
      </section>

      {/* Real Product Frames Showcase */}
      <section className="border-b border-white/10 bg-[#080c0b]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
              Verified Surfaces
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Real product views, zero stock-photo filler.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {SHOWCASE_FRAMES.map((frame) => (
              <div
                key={frame.src}
                className="overflow-hidden rounded-3xl border border-white/10 bg-[#0c1210]"
              >
                <div className="aspect-video overflow-hidden border-b border-white/10 bg-black">
                  <img
                    src={frame.src}
                    alt={frame.title}
                    className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-[1.02]"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-display text-xl font-semibold text-white">{frame.title}</h3>
                  <p className="mt-1.5 text-sm text-zinc-400">{frame.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dedicated Multi-Page Directory */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
              Dedicated Pages
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Every discipline has its own space.
            </h2>
          </div>
          <p className="max-w-md text-sm text-zinc-400">
            Navigate directly to deep-dive pages for platform workflows, browser-native video
            production, transparent pricing, and security architecture.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {PAGE_DIRECTORY.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-[#0b100e] p-7 transition-all hover:-translate-y-0.5 hover:border-emerald-400/40 hover:bg-[#0e1512]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-emerald-300 group-hover:border-emerald-400/30">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-zinc-400">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-semibold text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {card.description}
                  </p>
                </div>
                <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 group-hover:text-emerald-200">
                  Open {card.badge} page
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Channel Matrix & Operational Highlights */}
      <section className="border-t border-white/10 bg-[#090d0c]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-white/10 bg-[#0d1311] p-7">
            <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
              Channel Integration Status
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              Transparent platform support
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CHANNEL_MATRIX.map((ch) => (
                <div
                  key={ch.name}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3.5"
                >
                  <span className="text-sm font-medium text-white">{ch.name}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                      ch.ready
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {ch.ready ? 'OAuth Ready' : 'Planned'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-3xl border border-white/10 bg-[#0d1311] p-7">
              <Calendar className="h-6 w-6 text-emerald-400" />
              <h3 className="mt-4 font-display text-xl font-semibold text-white">
                Timezone-Safe Scheduling
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Built-in `Asia/Kolkata` and global timezone handling with repeatable queue states
                for drafts, scheduled items, and failed retries.
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-[#0d1311] p-7">
              <Users className="h-6 w-6 text-teal-400" />
              <h3 className="mt-4 font-display text-xl font-semibold text-white">
                Agency-Ready Approvals
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Owner, admin, editor, analyst, and viewer roles keep client workspaces isolated and
                ensure content is reviewed before publishing.
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-[#0d1311] p-7">
              <MessageSquare className="h-6 w-6 text-cyan-400" />
              <h3 className="mt-4 font-display text-xl font-semibold text-white">
                Honest Integration State
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Demo sandbox data is strictly labelled and separated from live OAuth credentials—no
                fabricated live metrics or fake channel connections.
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-emerald-500/25 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent p-8 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Ready to inspect live
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-white">
                Jump straight into the Summit Agency workspace or sign in.
              </h3>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login"
                className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Sign In
              </Link>
              <Link
                href="/app/summit-agency/overview"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-zinc-950 hover:brightness-110"
              >
                Enter Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
