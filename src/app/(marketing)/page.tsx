import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Film,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  EditorialReveal,
  HeadlineMaskReveal,
  KineticMarquee,
  SpecularSpotlightCard,
} from '@/components/marketing/LuxuryMotionPrimitives';
import { ShowcaseReelFrame } from '@/components/marketing/ShowcaseReelFrame';
import { HeroKineticPreview } from '@/components/marketing/HeroKineticPreview';

export const metadata: Metadata = {
  title: 'Rexora — Sovereign Social Operations & Creative Studio',
  description:
    'Luxury-grade multi-workspace social media management, role-gated approvals, scheduling, and browser-native WebCodecs video studio.',
};

const MARQUEE_ITEMS = [
  'Content Studio',
  'WebCodecs Clipper',
  'Voice Studio WAV',
  'Multi-Workspace RBAC',
  'PostgreSQL RLS',
  'AES-256-GCM Vault',
  'TOTP Two-Factor',
  'Timezone-Safe Queues',
  'RFC 7807 Contracts',
];

const PAGE_DIRECTORY = [
  {
    href: '/features',
    index: '01',
    badge: 'Platform',
    title: 'Multi-Workspace Operations',
    description:
      'Content Studio, Publishing Calendar, Media Library, Team RBAC, and Approvals—each built with workspace isolation.',
    icon: Layers,
  },
  {
    href: '/studio',
    index: '02',
    badge: 'Creative Studio',
    title: 'WebCodecs & Motion Engine',
    description:
      'Browser-native video clipping, kinetic captions, aspect-ratio framing, and MP4 muxing with zero cloud render lock-in.',
    icon: Film,
  },
  {
    href: '/pricing',
    index: '03',
    badge: 'Pricing',
    title: 'Transparent Workspace Tiers',
    description:
      'Explore the free Sandbox Workspace, scale to Agency Teams, or deploy self-hosted with your own Supabase & OAuth keys.',
    icon: Sparkles,
  },
  {
    href: '/security',
    index: '04',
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
    tag: 'Studio',
    title: 'Content Studio & Overrides',
    caption: 'Platform-specific captions, media attachments, and draft routing.',
    span: 'lg:col-span-7',
  },
  {
    src: '/assets/promo/19-creative-studio-clipper.png',
    tag: 'Clipper',
    title: 'WebCodecs Auto-Clipper',
    caption: 'Client-side video trimming and 9:16 vertical reel framing.',
    span: 'lg:col-span-5',
  },
  {
    src: '/assets/promo/20-voice-studio-waveform.png',
    tag: 'Audio',
    title: 'Voice Studio Waveform',
    caption: 'Silence removal, audio filters, and 16-bit PCM WAV export in-tab.',
    span: 'lg:col-span-5',
  },
  {
    src: '/assets/promo/03-analytics.png',
    tag: 'Insights',
    title: 'Provenance-Aware Analytics',
    caption: 'Explicitly separates sandbox demo series from live synced metrics.',
    span: 'lg:col-span-7',
  },
];

const CHANNEL_MATRIX = [
  { name: 'YouTube & Shorts', state: 'Connector & PKCE Ready', ready: true },
  { name: 'Instagram Reels', state: 'Connector & PKCE Ready', ready: true },
  { name: 'Facebook Pages', state: 'Connector & PKCE Ready', ready: true },
  { name: 'TikTok', state: 'Connector & PKCE Ready', ready: true },
  { name: 'X (Twitter)', state: 'Connector & PKCE Ready', ready: true },
  { name: 'LinkedIn', state: 'Connector & PKCE Ready', ready: true },
  { name: 'Twitch', state: 'Connector & OAuth Ready', ready: true },
];

export default function MarketingHomePage() {
  return (
    <div>
      {/* Editorial Kinetic Hero */}
      <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#d4af6e]/30 bg-[#d4af6e]/10 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#e7cfa0]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#34d399] shadow-[0_0_8px_#34d399]" />
              Sovereign Studio · Multi-Page Architecture
            </div>

            <HeadlineMaskReveal
              className="mt-6"
              lines={[
                { text: 'Command every' },
                { text: 'channel with' },
                { text: 'quiet precision.', accent: true },
              ]}
            />

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#b6afa0] sm:text-lg">
              Rexora pairs agency-grade approvals, multi-workspace isolation, and a browser-native
              WebCodecs production studio inside a cohesive, distraction-free architecture.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/app/summit-agency/overview"
                className="luxury-gold-btn rexora-sheen inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold text-[#0b0a08] transition-transform duration-200 hover:-translate-y-[1px]"
              >
                Open Demo Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 rounded-xl border border-[#d4af6e]/28 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-[#f5f2ea] backdrop-blur-md transition-all hover:border-[#d4af6e]/55 hover:bg-[#d4af6e]/10"
              >
                Explore Creative Studio
                <ArrowUpRight className="h-4 w-4 text-[#e7cfa0]" />
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-2 border-t border-white/[0.08] pt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-[#8e877a]">
              <span>18 Workspace Views</span>
              <span>5 RBAC Roles</span>
              <span>Zero GPL Cloud Lock-In</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ShowcaseReelFrame
              src="/rexora-promo.mp4"
              poster="/assets/promo/01-dark-overview.png"
              label="Rexora Signature Reel"
              badge="1080p MP4"
            />
          </div>
        </div>
      </section>

      {/* Infinite Luxury Capability Ticker */}
      <KineticMarquee items={MARQUEE_ITEMS} />

      {/* Interactive 3-Beat Stage Preview */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <EditorialReveal>
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#e7cfa0]">
                Interactive Showcase
              </p>
              <h2 className="mt-2 font-heading text-3xl font-bold tracking-[-0.025em] text-[#f5f2ea] sm:text-4xl">
                Three disciplines. One coherent standard.
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#9e978a]">
              Step through the real product stages powering creation, video exports, and
              multi-tenant trust.
            </p>
          </div>
          <HeroKineticPreview />
        </EditorialReveal>
      </section>

      {/* Asymmetric Real Product Gallery */}
      <section className="border-y border-white/[0.07] bg-[#08090c]/60">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <EditorialReveal>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#e7cfa0]">
              Verified Product Surfaces
            </p>
            <h2 className="mt-2 max-w-2xl font-heading text-3xl font-bold tracking-[-0.025em] text-[#f5f2ea] sm:text-4xl">
              Crafted interfaces, captured directly from the build.
            </h2>
          </EditorialReveal>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {SHOWCASE_FRAMES.map((frame, idx) => (
              <EditorialReveal key={frame.src} delay={idx * 0.08} className={frame.span}>
                <SpecularSpotlightCard className="h-full">
                  <div className="aspect-[16/10] overflow-hidden border-b border-white/[0.07] bg-black">
                    <img
                      src={frame.src}
                      alt={frame.title}
                      className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex items-start justify-between gap-4 p-6">
                    <div>
                      <h3 className="font-heading text-xl font-semibold text-[#f5f2ea]">
                        {frame.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#9e978a]">{frame.caption}</p>
                    </div>
                    <span className="shrink-0 rounded-full border border-[#d4af6e]/25 bg-[#d4af6e]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#e7cfa0]">
                      {frame.tag}
                    </span>
                  </div>
                </SpecularSpotlightCard>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Dedicated Multi-Page Directory */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <EditorialReveal>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#e7cfa0]">
                Dedicated Pages
              </p>
              <h2 className="mt-2 font-heading text-3xl font-bold tracking-[-0.025em] text-[#f5f2ea] sm:text-4xl">
                Every workflow owns its canvas.
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#9e978a]">
              Navigate cleanly across focused pages instead of digging through a crowded single
              dashboard shell.
            </p>
          </div>
        </EditorialReveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {PAGE_DIRECTORY.map((card, idx) => {
            const Icon = card.icon;
            return (
              <EditorialReveal key={card.href} delay={idx * 0.07}>
                <Link href={card.href} className="block h-full">
                  <SpecularSpotlightCard className="h-full p-8 transition-transform duration-300 hover:-translate-y-1">
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#d4af6e]/25 bg-[#d4af6e]/10 text-[#e7cfa0]">
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="font-mono text-xs tracking-[0.22em] text-[#8e877a]">
                            {card.index} / {card.badge.toUpperCase()}
                          </span>
                        </div>
                        <h3 className="mt-7 font-heading text-2xl font-bold text-[#f5f2ea]">
                          {card.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#a8a194]">
                          {card.description}
                        </p>
                      </div>
                      <div className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#e7cfa0]">
                        Open {card.badge}
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5" />
                      </div>
                    </div>
                  </SpecularSpotlightCard>
                </Link>
              </EditorialReveal>
            );
          })}
        </div>
      </section>

      {/* Channel Matrix & Trust Strip */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <EditorialReveal>
          <SpecularSpotlightCard className="p-8 sm:p-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#e7cfa0]">
                  Integration Matrix
                </p>
                <h2 className="mt-2 font-heading text-2xl font-bold text-[#f5f2ea] sm:text-3xl">
                  Honest platform availability
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-[#9e978a]">
                Unconfigured provider transports fail with explicit HTTP 501 responses rather than
                fabricating live connections or metrics.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CHANNEL_MATRIX.map((ch) => (
                <div
                  key={ch.name}
                  className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] px-4 py-3.5"
                >
                  <span className="text-sm font-medium text-[#f5f2ea]">{ch.name}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                      ch.ready
                        ? 'border border-[#34d399]/30 bg-[#34d399]/10 text-[#6ee7b7]'
                        : 'border border-white/10 bg-white/[0.04] text-[#8e877a]'
                    }`}
                  >
                    {ch.ready ? 'Connector Ready' : 'Planned'}
                  </span>
                </div>
              ))}
            </div>
          </SpecularSpotlightCard>
        </EditorialReveal>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {[
            {
              icon: Calendar,
              title: 'Timezone-Safe Queues',
              body: 'Asia/Kolkata and global timezone scheduling with repeatable retry and recovery states.',
            },
            {
              icon: Users,
              title: 'Role-Gated Approvals',
              body: 'Owner, admin, editor, analyst, and viewer roles keep client campaigns isolated.',
            },
            {
              icon: ShieldCheck,
              title: 'Verified Integrity',
              body: 'Demo sandbox metrics remain visibly labelled and separated from live production.',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <EditorialReveal key={item.title} delay={idx * 0.08}>
                <div className="h-full rounded-3xl border border-white/[0.08] bg-[#0a0b0e]/85 p-7">
                  <Icon className="h-5 w-5 text-[#e7cfa0]" />
                  <h3 className="mt-4 font-heading text-lg font-semibold text-[#f5f2ea]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9e978a]">{item.body}</p>
                </div>
              </EditorialReveal>
            );
          })}
        </div>

        {/* Closing Signature CTA */}
        <EditorialReveal className="mt-14">
          <div className="relative overflow-hidden rounded-[32px] border border-[#d4af6e]/35 bg-[radial-gradient(ellipse_at_top_left,rgba(212,175,114,0.18),rgba(12,12,15,0.96)_60%)] p-9 sm:p-12">
            <div
              aria-hidden="true"
              className="luxury-hairline pointer-events-none absolute inset-x-12 top-0 h-px"
            />
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#e7cfa0]">
                  <CheckCircle2 className="h-4 w-4 text-[#34d399]" />
                  Ready to explore
                </div>
                <h2 className="mt-3 max-w-2xl font-heading text-3xl font-bold tracking-[-0.025em] text-[#f5f2ea] sm:text-4xl">
                  Experience the full Rexora workspace in seconds.
                </h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/login"
                  className="rounded-xl border border-[#d4af6e]/30 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-[#f5f2ea] transition-colors hover:bg-[#d4af6e]/12"
                >
                  Sign In
                </Link>
                <Link
                  href="/app/summit-agency/overview"
                  className="luxury-gold-btn rexora-sheen inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-[#0b0a08] transition-transform duration-200 hover:-translate-y-[1px]"
                >
                  Enter Workspace
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </EditorialReveal>
      </section>
    </div>
  );
}
