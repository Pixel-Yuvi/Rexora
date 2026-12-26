import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HeroProductStage } from '@/components/marketing/HeroProductStage';
import { RexoraWorkflowTrio } from '@/components/marketing/RexoraWorkflowTrio';
import { HeroKineticPreview } from '@/components/marketing/HeroKineticPreview';
import { ClipperWorkflowShowcase } from '@/components/marketing/ClipperWorkflowShowcase';
import { CompetitorComparison } from '@/components/marketing/CompetitorComparison';
import { ShowcaseReelFrame } from '@/components/marketing/ShowcaseReelFrame';

export const metadata: Metadata = {
  title: 'Rexora — Your Social Media Workspace',
  description:
    'Plan campaigns, review drafts, schedule queues, and clip vertical video locally in one calm, warmly designed workspace.',
};

const CHANNEL_LEDGER = [
  {
    name: 'YouTube',
    detail: 'OAuth 2.0, resumable upload, and analytics API wired in code',
    state: 'Awaiting live credentials',
    ready: true,
  },
  {
    name: 'Instagram',
    detail: 'Meta Graph publishing and insights connector architecture',
    state: 'Transport planned',
    ready: false,
  },
  {
    name: 'Facebook',
    detail: 'Meta Page OAuth and scheduled feed dispatch architecture',
    state: 'Transport planned',
    ready: false,
  },
  {
    name: 'TikTok',
    detail: 'Content Posting API adapter reserved',
    state: 'Returns HTTP 501',
    ready: false,
  },
  {
    name: 'X',
    detail: 'Thread composer and post queue adapter reserved',
    state: 'Returns HTTP 501',
    ready: false,
  },
  {
    name: 'LinkedIn',
    detail: 'Company and creator publishing adapter reserved',
    state: 'Returns HTTP 501',
    ready: false,
  },
  {
    name: 'Twitch',
    detail: 'Stream announcement and clip alert adapter reserved',
    state: 'Returns HTTP 501',
    ready: false,
  },
];

const WORKSPACE_CHAPTERS = [
  {
    title: 'Editorial clarity for teams',
    lead: 'Drafts, reviews, scheduled queues, and published posts share one status model.',
    description:
      'Every workspace separates work cleanly across five RBAC levels—so editors draft, reviewers approve, and nothing jumps straight into the publishing queue.',
    href: '/features',
    cta: 'Read platform overview',
    image: '/assets/marketing/posts-desktop.webp',
    alt: 'Rexora status-tracked posts queue showing drafts, reviews, and scheduled releases',
  },
  {
    title: 'Review campaigns beside the calendar',
    lead: 'Keep feedback attached to the active workspace rather than buried in external chat.',
    description:
      'Plan weekly posting rhythms with the 3×3 Instagram grid preview, spot open Asia/Kolkata slots, and keep revision notes inside the workspace thread.',
    href: '/workflows',
    cta: 'Explore team workflows',
    image: '/assets/marketing/calendar-desktop.webp',
    alt: 'Rexora visual publishing calendar with 3x3 Instagram grid preview',
  },
  {
    title: 'Reports that label where numbers come from',
    lead: 'Illustrative sandbox fixtures never masquerade as live channel telemetry.',
    description:
      'Switch between Night Grove dark mode and Day Grove light mode while inspecting reach, engagement splits, and clearly marked provenance labels.',
    href: '/security',
    cta: 'Review security model',
    image: '/assets/marketing/analytics-desktop.webp',
    alt: 'Rexora analytics dashboard with Mineral Jade and Warm Copper charts',
  },
];

export default function MarketingHomePage() {
  return (
    <div className="overflow-x-clip">
      {/* Chapter 1 — Precision Asymmetric Hero (Night Grove & Mineral Jade) */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 lg:pb-24 lg:pt-16">
        <div className="max-w-3xl">
          <h1 className="font-heading text-[2.55rem] font-normal leading-[1.06] tracking-[-0.03em] text-foreground sm:text-6xl lg:text-[3.85rem]">
            A calmer desk for everything you publish.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-[17.5px]">
            Plan campaigns, review drafts with your team, schedule multi-channel queues, and clip
            vertical video inside your browser—with honest integration boundaries.
          </p>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/demo"
              className="mkt-power-btn inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-6 py-2.5 text-[14.5px] font-medium text-primary-foreground hover:bg-primary-strong"
            >
              Open live demo
            </Link>
            <Link
              href="/studio"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border bg-surface px-6 py-2.5 text-[14.5px] font-medium text-foreground transition-colors hover:bg-surface-elevated"
            >
              Explore video studio
            </Link>
          </div>

          <Link
            href="/channels"
            className="group inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-[12.5px] text-muted transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <span className="font-semibold text-foreground">7 adapters</span>
            <span>Honest HTTP 501 status</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Scroll-linked genuine Rexora workspace stage */}
        <HeroProductStage />
      </section>

      {/* Chapter 2 — Original 3-Column Hairline Workflow Strip */}
      <section aria-label="Core workspace pillars">
        <RexoraWorkflowTrio />
      </section>

      {/* Chapter 3 — Interactive Product Walkthrough */}
      <section className="border-b border-border bg-sidebar/80">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="font-heading text-3xl font-normal leading-[1.12] tracking-[-0.025em] text-foreground sm:text-[2.75rem]">
                Walk through every stage.
                <span className="block text-muted">
                  Before you connect a single account.
                </span>
              </h2>
            </div>
            <p className="max-w-sm text-[15px] leading-relaxed text-muted">
              Every preview below is captured directly from the live Next.js application across
              dedicated workspace routes.
            </p>
          </div>
          <HeroKineticPreview />
        </div>
      </section>

      {/* Chapter 4 — Asymmetric Editorial Product Stories */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <div className="space-y-24">
          {WORKSPACE_CHAPTERS.map((chapter, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <div
                key={chapter.title}
                className="mkt-reveal grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16"
              >
                <div className={reversed ? 'lg:col-span-5 lg:order-2' : 'lg:col-span-5'}>
                  <h2 className="font-heading text-3xl font-normal leading-[1.14] tracking-[-0.025em] text-foreground sm:text-[2.3rem]">
                    {chapter.title}
                  </h2>
                  <p className="mt-3 text-[16px] font-medium leading-snug text-foreground/85">
                    {chapter.lead}
                  </p>
                  <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">
                    {chapter.description}
                  </p>
                  <Link
                    href={chapter.href}
                    className="mt-6 inline-flex items-center border-b border-primary pb-0.5 text-sm font-medium text-primary transition-colors hover:border-primary-strong hover:text-primary-strong"
                  >
                    {chapter.cta}
                  </Link>
                </div>
                <div className={reversed ? 'lg:col-span-7 lg:order-1' : 'lg:col-span-7'}>
                  <div className="overflow-hidden rounded-2xl border border-border bg-surface p-2 mkt-stage-shadow">
                    <div className="overflow-hidden rounded-xl bg-sidebar">
                      <img
                        src={chapter.image}
                        alt={chapter.alt}
                        className="aspect-[16/10] w-full object-cover object-top"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Chapter 5 — Night Grove Local Video Studio Band */}
      <section className="border-y border-border bg-sidebar text-foreground">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="mb-12 max-w-2xl">
            <h2 className="font-heading text-3xl font-normal leading-[1.12] tracking-[-0.025em] text-foreground sm:text-5xl">
              Cut vertical clips and style captions.
              <span className="block text-muted">Right inside your browser tab.</span>
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-muted">
              Rexora processes video locally using WebCodecs and{' '}
              <code className="font-mono text-sm text-accent-warm">mp4-muxer</code> so raw footage
              never leaves your laptop to be trimmed.
            </p>
          </div>
          <ClipperWorkflowShowcase />
        </div>
      </section>

      {/* Chapter 6 — Honest Integration Ledger */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-heading text-3xl font-normal leading-[1.14] tracking-[-0.025em] text-foreground sm:text-4xl">
              Clear about what is connected today.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              No decorative connect buttons pretending to publish. Unconfigured channels fail
              explicitly with HTTP 501 until official credentials are installed.
            </p>
            <Link
              href="/channels"
              className="mt-6 inline-flex border-b border-primary pb-0.5 text-sm font-medium text-primary hover:text-primary-strong"
            >
              View full channel matrix
            </Link>
          </div>

          <div className="lg:col-span-8">
            <ul className="divide-y divide-border border-y border-border">
              {CHANNEL_LEDGER.map((ch) => (
                <li
                  key={ch.name}
                  className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-[15px] font-semibold text-foreground">{ch.name}</p>
                    <p className="mt-0.5 text-sm text-muted">{ch.detail}</p>
                  </div>
                  <span
                    className={
                      ch.ready
                        ? 'inline-flex shrink-0 items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary'
                        : 'inline-flex shrink-0 items-center gap-2 rounded-full bg-surface-elevated px-3 py-1 text-xs font-medium text-muted'
                    }
                  >
                    <span
                      className={
                        ch.ready
                          ? 'h-1.5 w-1.5 rounded-full bg-primary'
                          : 'h-1.5 w-1.5 rounded-full bg-muted/60'
                      }
                    />
                    {ch.state}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Chapter 7 — Market Comparison Table */}
      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <CompetitorComparison />
      </section>

      {/* Chapter 8 — Closing Editorial Invitation + Muted Product Reel */}
      <section className="border-t border-border bg-surface-elevated/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-heading text-3xl font-normal leading-[1.12] tracking-[-0.025em] text-foreground sm:text-5xl">
              Try the workspace yourself.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Open the pre-loaded sample workspace with no signup required, or review the
              self-hosting guide to connect your own Supabase database.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/demo"
                className="mkt-power-btn inline-flex min-h-[46px] items-center justify-center rounded-full bg-primary px-7 py-3 text-[15px] font-medium text-primary-foreground hover:bg-primary-strong"
              >
                Launch demo workspace
              </Link>
              <Link
                href="/pricing"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-border bg-surface px-7 py-3 text-[15px] font-medium text-foreground hover:bg-surface-active"
              >
                View pricing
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
