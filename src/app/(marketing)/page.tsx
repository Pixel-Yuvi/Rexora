import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { HeroProductStage } from '@/components/marketing/HeroProductStage';
import { EditorialChapterStage } from '@/components/marketing/EditorialChapterStage';
import { HeroKineticPreview } from '@/components/marketing/HeroKineticPreview';
import { ClipperWorkflowShowcase } from '@/components/marketing/ClipperWorkflowShowcase';
import { ChannelLedger } from '@/components/marketing/ChannelLedger';
import { CompetitorComparison } from '@/components/marketing/CompetitorComparison';
import { ShowcaseReelFrame } from '@/components/marketing/ShowcaseReelFrame';

export const metadata: Metadata = {
  title: { absolute: 'Rexora — Your Social Media Workspace' },
  description:
    'Plan campaigns, review drafts, schedule queues, and clip vertical video locally in one calm, warmly designed workspace.',
};

export default function MarketingHomePage() {
  return (
    <div className="overflow-x-clip">
      {/* Chapter 1 — Full-Bleed Art-Directed Scene Hero (Night Grove & Day Grove) */}
      <section className="relative isolate flex min-h-[calc(100svh-68px)] flex-col justify-between overflow-hidden border-b border-border bg-background">
        <img
          src="/assets/marketing/hero-editorial-sculpture.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-[72%_52%]"
        />
        <div
          aria-hidden="true"
          className="aww-hero-scrim pointer-events-none absolute inset-0 -z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-background/55 md:hidden"
        />

        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pb-16 pt-20 sm:px-8 lg:pb-20 lg:pt-24">
          <div className="max-w-2xl">
            <h1 className="font-heading text-[clamp(2.85rem,6.2vw,5.65rem)] font-normal leading-[0.98] tracking-[-0.032em] text-foreground">
              A calmer desk for everything you publish.
            </h1>
            <p className="mt-7 max-w-[44ch] text-[16.5px] leading-relaxed text-secondary sm:text-[18px]">
              Plan campaigns, review drafts with your team, schedule multi-channel queues, and clip
              vertical video right inside your browser.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-5">
              <Link
                href="/demo"
                className="mkt-power-btn inline-flex min-h-[46px] items-center justify-center rounded-full bg-primary px-7 py-3 text-[14.5px] font-medium text-primary-foreground hover:bg-primary-strong"
              >
                Open live demo
              </Link>
              <Link
                href="/studio"
                className="group inline-flex min-h-[44px] items-center gap-1.5 border-b border-foreground/30 pb-0.5 text-[14.5px] font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                Explore video studio
                <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Quiet hairline baseline strip — zero pills, zero invented claims */}
        <div className="border-t border-border/70 bg-background/60 backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-4 text-[12.5px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
              <span>Seven official platform connectors</span>
              <span className="hidden h-3 w-px bg-border sm:inline-block" aria-hidden="true" />
              <span>Browser-local MP4 video clipping</span>
              <span className="hidden h-3 w-px bg-border sm:inline-block" aria-hidden="true" />
              <span>Self-hostable with isolated workspaces</span>
            </div>
            <Link
              href="/channels"
              className="inline-flex shrink-0 items-center gap-1 font-mono text-[11.5px] text-primary transition-colors hover:text-primary-strong"
            >
              View connector matrix
            </Link>
          </div>
        </div>
      </section>

      {/* Chapter 2 — Scroll-Linked Workspace Preview rising out of the hero horizon */}
      <section className="mx-auto max-w-7xl px-5 pb-20 pt-16 sm:px-8 lg:pb-28 lg:pt-24">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="max-w-xl font-heading text-[clamp(1.8rem,3vw,2.5rem)] font-normal leading-[1.1] tracking-[-0.025em] text-foreground">
            Built for hours of daily publishing, without competing panels.
          </h2>
          <p className="max-w-xs text-[14px] leading-relaxed text-muted">
            Actual captures from the Next.js workspace running in Night Grove dark mode.
          </p>
        </div>
        <HeroProductStage />
      </section>

      {/* Chapter 3 — Signature Sticky Publishing Lifecycle */}
      <section className="border-y border-border bg-sidebar/70">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
          <EditorialChapterStage />
        </div>
      </section>

      {/* Chapter 4 — Interactive Six-Route Product Tour */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="max-w-2xl font-heading text-[clamp(2rem,3.8vw,3.25rem)] font-normal leading-[1.06] tracking-[-0.028em] text-foreground">
            Inspect every workspace route before you sign up.
          </h2>
          <p className="max-w-sm text-[14.5px] leading-relaxed text-muted">
            Switch between overview, composer, calendar, clipper, approvals, and analytics using
            the live tour below.
          </p>
        </div>
        <HeroKineticPreview />
      </section>

      {/* Chapter 5 — Full-Bleed Cinema Creative Studio Band */}
      <section className="relative isolate overflow-hidden border-y border-border bg-[#151A1E] text-[#EEF1F0]">
        <img
          src="/assets/marketing/studio-optics-plate.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-right opacity-80"
        />
        <div
          aria-hidden="true"
          className="aww-band-scrim pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
          <div className="mb-14 max-w-2xl">
            <h2 className="font-heading text-[clamp(2.15rem,4.4vw,3.9rem)] font-normal leading-[1.03] tracking-[-0.03em] text-foreground">
              Cut vertical clips and style captions right inside your tab.
            </h2>
            <p className="mt-5 max-w-[52ch] text-[16px] leading-relaxed text-muted">
              Rexora encodes video locally using WebCodecs and{' '}
              <code className="font-mono text-[13px] text-accent-warm">mp4-muxer</code> so raw
              footage never leaves your laptop to be trimmed.
            </p>
          </div>
          <ClipperWorkflowShowcase />
        </div>
      </section>

      {/* Chapter 6 — Expandable Honest Channel Ledger */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-heading text-[clamp(1.95rem,3.4vw,2.75rem)] font-normal leading-[1.08] tracking-[-0.025em] text-foreground">
              Clear about what is connected today.
            </h2>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">
              No decorative connect buttons pretending to publish. Select any platform to inspect
              its real character limits and required environment keys.
            </p>
            <Link
              href="/channels"
              className="mt-7 inline-flex items-center gap-1.5 border-b border-primary pb-0.5 text-sm font-medium text-primary transition-colors hover:text-primary-strong"
            >
              Read full channel matrix
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="lg:col-span-8">
            <ChannelLedger />
          </div>
        </div>
      </section>

      {/* Chapter 7 — Swiss Editorial Comparison Table */}
      <section className="border-t border-border bg-sidebar/50">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <CompetitorComparison />
        </div>
      </section>

      {/* Chapter 8 — Full-Bleed Architectural Closing Band + Muted Product Reel */}
      <section className="relative isolate overflow-hidden border-t border-border bg-background">
        <img
          src="/assets/marketing/architecture-slate-plate.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-right opacity-75"
        />
        <div
          aria-hidden="true"
          className="aww-hero-scrim pointer-events-none absolute inset-0 -z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-background/55 md:hidden"
        />
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:py-32">
          <div className="lg:col-span-5">
            <h2 className="font-heading text-[clamp(2.2rem,4.5vw,4rem)] font-normal leading-[1.02] tracking-[-0.03em] text-foreground">
              Open the workspace yourself.
            </h2>
            <p className="mt-5 max-w-[42ch] text-[15.5px] leading-relaxed text-secondary">
              Explore the pre-loaded sample workspace with no signup required, or review the
              self-hosting guide to connect your own Supabase database.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/demo"
                className="mkt-power-btn inline-flex min-h-[46px] items-center justify-center rounded-full bg-primary px-7 py-3 text-[14.5px] font-medium text-primary-foreground hover:bg-primary-strong"
              >
                Launch demo workspace
              </Link>
              <Link
                href="/pricing"
                className="inline-flex min-h-[44px] items-center border-b border-foreground/30 pb-0.5 text-[14.5px] font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                View deployment modes
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7">
            <ShowcaseReelFrame
              src="/rexora-promo.mp4"
              poster="/assets/marketing/overview-desktop.webp"
              label="Rexora product reel"
              badge="Muted by default"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
