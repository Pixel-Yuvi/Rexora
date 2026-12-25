import type { Metadata } from 'next';
import Link from 'next/link';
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
    description:
      'Every workspace separates drafts, pending approvals, scheduled queues, and published posts with role-based permissions across five team levels.',
    href: '/features',
    cta: 'Read platform overview',
    image: '/assets/marketing/posts-desktop.webp',
    alt: 'Rexora status-tracked posts queue showing drafts, reviews, and scheduled releases',
  },
  {
    title: 'Review drafts alongside your team',
    description:
      'Keep creative decisions, revision notes, and campaign channels attached to the active workspace rather than buried across disconnected chat threads.',
    href: '/workflows',
    cta: 'Explore team workflows',
    image: '/assets/marketing/chat-desktop.webp',
    alt: 'Rexora workspace chat interface for campaign coordination',
  },
  {
    title: 'Reports that label where numbers come from',
    description:
      'Sandbox sample fixtures stay clearly separated from real connected channel analytics, so nothing illustrative is ever presented as live performance.',
    href: '/security',
    cta: 'Review security model',
    image: '/assets/marketing/reports-desktop.webp',
    alt: 'Rexora reports view displaying provenance labels',
  },
];

export default function MarketingHomePage() {
  return (
    <div className="overflow-x-clip">
      {/* Chapter 1 — Warm Editorial Opening */}
      <section className="mx-auto max-w-7xl px-5 pb-20 pt-14 sm:px-8 lg:pb-28 lg:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-heading text-[2.65rem] font-normal leading-[1.06] tracking-[-0.03em] text-foreground sm:text-6xl lg:text-[4.25rem]">
            A calmer desk for everything you publish.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-[18px]">
            Plan campaigns, review drafts with your team, schedule multi-channel queues, and clip
            vertical video inside your browser. Built with clear boundaries and zero mystery data.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/demo"
              className="mkt-power-btn inline-flex min-h-[46px] items-center justify-center rounded-full bg-primary px-7 py-3 text-[15px] font-medium text-primary-foreground hover:bg-primary-strong"
            >
              Open live demo
            </Link>
            <Link
              href="/studio"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-border bg-surface px-7 py-3 text-[15px] font-medium text-foreground transition-colors hover:bg-surface-elevated"
            >
              Explore video studio
            </Link>
          </div>
        </div>

        {/* Framed Editorial Workspace Stage */}
        <div className="relative mx-auto mt-16 max-w-6xl">
          <div className="rounded-[24px] border border-border bg-surface-elevated/80 p-2.5 mkt-stage-shadow sm:p-4">
            <div className="overflow-hidden rounded-[16px] border border-border bg-[#141311]">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#1B1A17] px-4 py-2.5">
                <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <span className="min-w-0 truncate font-mono text-[11px] text-[#A59F95]">
                  /app/summit-agency/overview
                </span>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[#6FB3A1]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#A9DDD0]">
                  Sample workspace
                </span>
              </div>
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src="/assets/marketing/overview-desktop.webp"
                  alt="Rexora workspace overview dashboard"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          <div className="absolute -bottom-8 -right-2 hidden w-[176px] overflow-hidden rounded-[26px] border border-border bg-[#141311] p-1.5 mkt-stage-shadow lg:block">
            <div className="overflow-hidden rounded-[20px]">
              <img
                src="/assets/marketing/overview-mobile.webp"
                alt="Rexora mobile workspace preview"
                className="aspect-[9/19] w-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 2 — Interactive Product Walkthrough on Soft Linen */}
      <section className="border-y border-border bg-sidebar/70">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="max-w-xl font-heading text-3xl font-normal leading-[1.12] tracking-[-0.025em] text-foreground sm:text-5xl">
              Walk through every stage before you connect an account.
            </h2>
            <p className="max-w-sm text-[15px] leading-relaxed text-muted">
              Every preview below is captured directly from the live Next.js application across
              dedicated workspace routes.
            </p>
          </div>
          <HeroKineticPreview />
        </div>
      </section>

      {/* Chapter 3 — Asymmetric Editorial Product Stories */}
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
                  <h2 className="font-heading text-3xl font-normal leading-[1.14] tracking-[-0.025em] text-foreground sm:text-[2.4rem]">
                    {chapter.title}
                  </h2>
                  <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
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
                    <div className="overflow-hidden rounded-xl bg-[#141311]">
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

      {/* Chapter 4 — Dramatic Smoked Walnut Video Studio Band */}
      <section className="border-y border-[#312E28] bg-[#141311] text-[#F2EFE9]">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="mb-12 max-w-2xl">
            <h2 className="font-heading text-3xl font-normal leading-[1.12] tracking-[-0.025em] text-[#F2EFE9] sm:text-5xl">
              Cut vertical clips and style captions right in your tab.
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-[#A59F95]">
              Rexora processes video locally using WebCodecs and <code className="font-mono text-sm text-[#D1A670]">mp4-muxer</code> so raw footage never leaves your laptop to be trimmed.
            </p>
          </div>
          <ClipperWorkflowShowcase />
        </div>
      </section>

      {/* Chapter 5 — Honest Integration Ledger (Open Hairline List) */}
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

      {/* Chapter 6 — Market Comparison Table */}
      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <CompetitorComparison />
      </section>

      {/* Chapter 7 — Closing Editorial Invitation + Product Reel */}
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
