import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clapperboard,
  FileCheck2,
  Layers,
  Lock,
  Mic,
  Scissors,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Rexora — One workspace for the whole social week',
  description:
    'Plan, approve and schedule across seven channels, and clip vertical video with captions in your browser. No render farm, no disconnected tools.',
};

const CHANNELS = [
  'YouTube',
  'Instagram',
  'Facebook',
  'TikTok',
  'X',
  'LinkedIn',
  'Twitch',
];

const WEEK_CARDS = [
  {
    src: '/assets/marketing/posts-desktop.webp',
    alt: 'Rexora posts repository showing scheduled, pending review and published posts',
    tag: 'Posts',
    title: 'Every post has one status',
    copy: 'Drafts, pending review, scheduled, published and failed — filterable in one view.',
    className: 'lg:col-span-7',
  },
  {
    src: '/assets/marketing/calendar-desktop.webp',
    alt: 'Rexora content calendar with scheduled posts on a monthly grid',
    tag: 'Calendar',
    title: 'Schedule at a glance',
    copy: 'Month and queue views, with channel filters and time slots that respect the workspace timezone.',
    className: 'lg:col-span-5',
  },
  {
    src: '/assets/marketing/reports-desktop.webp',
    alt: 'Rexora reports view with exportable client summaries',
    tag: 'Reports',
    title: 'Client-ready summaries',
    copy: 'Sandbox sample data and live synced channels are always labelled apart.',
    className: 'lg:col-span-4',
  },
  {
    src: '/assets/marketing/approvals-desktop.webp',
    alt: 'Rexora approvals queue for reviewing posts before publishing',
    tag: 'Approvals',
    title: 'Nothing ships unreviewed',
    copy: 'Editors submit, owners or admins approve or send back with a reason.',
    className: 'lg:col-span-4',
  },
  {
    src: '/assets/marketing/accounts-desktop.webp',
    alt: 'Rexora connected accounts page for seven social platforms',
    tag: 'Channels',
    title: 'Connect seven platforms',
    copy: 'Official OAuth per platform, plus a clearly labelled sandbox quick-connect for testing.',
    className: 'lg:col-span-4',
  },
];

const STUDIO_FEATURES = [
  {
    icon: Scissors,
    title: 'Clip without uploading',
    copy: 'Trim 16:9 footage into vertical cuts with the browser-native WebCodecs pipeline.',
  },
  {
    icon: Clapperboard,
    title: 'Caption styles that ship',
    copy: 'Seven styled caption presets, top/center/bottom placement, casing rules and SRT/VTT/ASS export.',
  },
  {
    icon: Mic,
    title: 'Voice Studio',
    copy: 'Record or synthesize narration and fold it into the clip audio track before export.',
  },
  {
    icon: Sparkles,
    title: 'Nothing faked',
    copy: 'When a local model or codec is unavailable, the studio says so instead of returning a broken file.',
  },
];

const COMPARE_COLS = ['Rexora', 'Scheduler only', 'Video editor only', 'Spreadsheet + DMs'];

const COMPARE_ROWS: Array<{ label: string; values: [boolean | string, boolean | string, boolean | string, boolean | string] }> = [
  { label: 'Schedule across 7 channels', values: [true, true, false, false] },
  { label: 'Clip vertical video in the same workspace', values: [true, false, true, false] },
  { label: 'Approval queue before publish', values: [true, 'Partial', false, false] },
  { label: 'Per-client workspace isolation & RBAC', values: [true, 'Partial', false, false] },
  { label: 'Local-first, no upload for clipping', values: [true, false, 'Partial', 'Sometimes'] },
];

const FAQS = [
  {
    q: 'Do I need to upload videos to a server to clip them?',
    a: 'No. The Creative Studio uses browser codecs (WebCodecs) and local timeline segments to produce vertical cuts and captions on your device. If your browser lacks a required codec, you get an explicit error rather than a silent failure.',
  },
  {
    q: 'Can Rexora publish to every channel immediately after I connect?',
    a: 'Publishing calls go through each platform’s official API and require your own developer app credentials. Platforms such as YouTube, Instagram, Facebook and TikTok also review apps before granting public posting permissions, so a newly created app may stay in test mode until that review completes.',
  },
  {
    q: 'What is the sandbox workspace?',
    a: 'It is an isolated, sample-data workspace that opens from the demo link without sign-up. It exercises every screen, but every sample record is labelled and never mixed with live channel data.',
  },
  {
    q: 'Can I self-host Rexora?',
    a: 'Yes. Rexora ships as a Next.js app plus an Express API with Supabase PostgreSQL migrations, row-level security and an encrypted token vault. You can point it at your own Supabase project and OAuth credentials.',
  },
];

const TIERS = [
  {
    name: 'Sandbox',
    price: '$0',
    note: 'forever',
    copy: 'Walk the full workspace with clearly labelled sample data.',
    cta: 'Open live demo',
    href: '/demo',
    features: ['All workspace views', 'WebCodecs clipper preview', 'Interactive calendar & approvals', 'Isolated sample data'],
  },
  {
    name: 'Agency Team',
    price: '$49',
    note: 'per workspace / mo · $39 annual',
    copy: 'For studios running approvals, roles and multiple clients.',
    cta: 'Sign in to configure',
    href: '/login',
    featured: true,
    features: ['Multiple isolated client workspaces', 'Owner, Admin, Editor, Analyst & Viewer roles', 'TOTP 2FA & HttpOnly sessions', 'Workspace media namespaces', 'RFC 7807 API errors'],
  },
  {
    name: 'Self-Hosted',
    price: 'Custom',
    note: 'your infrastructure',
    copy: 'Deploy on your own Supabase and Express stack.',
    cta: 'Read security specs',
    href: '/security',
    features: ['PostgreSQL row-level security', 'Your own Google / Meta OAuth keys', 'AES-256-GCM encrypted token vault', 'Optional local model routing'],
  },
];

function StatusCell({ value }: { value: boolean | string }) {
  if (value === true) {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/[0.15] text-emerald-400">
        <Check className="h-3.5 w-3.5" aria-label="Yes" />
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.04] text-[#5B6573]">
        <X className="h-3.5 w-3.5" aria-label="No" />
      </span>
    );
  }
  return <span className="font-mono text-[11px] uppercase tracking-wider text-[#98A2B3]">{value}</span>;
}

export default function MarketingHomePage() {
  return (
    <div className="overflow-x-clip">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pb-28 lg:pt-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="mkt-reveal lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/[0.07] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-200">
              <span className="mkt-pill-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Social ops + local video studio
            </div>

            <h1 className="mt-6 font-heading text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.035em] text-[#F2F5F7] sm:text-6xl lg:text-[4.15rem]">
              One workspace for the whole{' '}
              <span className="mkt-energy-text bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-300 bg-clip-text text-transparent">
                social week.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#A7B0BD] sm:text-lg">
              Write, clip vertical video, caption it, get it approved and schedule it across seven
              channels — without stitching together a scheduler, an editor and a shared drive.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/demo"
                className="mkt-power-btn group inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-[#04120C] shadow-[0_10px_40px_-12px_rgba(16,185,129,0.65)] transition-all hover:-translate-y-px hover:bg-emerald-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090C]"
              >
                Open live demo
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-[#F2F5F7] transition-colors hover:border-white/25 hover:bg-white/[0.06]"
              >
                Explore Creative Studio
                <ArrowUpRight className="h-4 w-4 text-emerald-300" />
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/[0.08] pt-6">
              {[
                { value: '7', label: 'Channels' },
                { value: '0', label: 'Uploads to clip' },
                { value: '5', label: 'Team roles' },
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

          {/* Product proof */}
          <div className="relative lg:col-span-6">
            <div className="mkt-orbit pointer-events-none absolute -inset-10 -z-10 rounded-full" aria-hidden="true" />
            <div className="absolute -inset-8 -z-10 rounded-[40px] bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.18),transparent_65%)] blur-2xl" />
            <div className="mkt-holo overflow-hidden rounded-2xl border border-white/10 bg-[#0C0F14] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]">
              <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#0E1218] px-4 py-2.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]/80" />
                </div>
                <span className="rounded-md border border-white/[0.06] bg-black/40 px-3 py-0.5 font-mono text-[10px] text-[#8A94A3]">
                  app.rexora.studio / summit-agency / overview
                </span>
                <span className="hidden rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-300 sm:inline-flex">
                  Sandbox
                </span>
              </div>
              <div className="aspect-[16/10] overflow-hidden bg-black">
                <img
                  src="/assets/marketing/overview-desktop.webp"
                  alt="Rexora workspace overview showing reach, engagement and queued dispatches"
                  className="h-full w-full object-cover object-top"
                  width={1440}
                  height={900}
                />
              </div>
            </div>

            <div className="absolute -bottom-6 left-4 hidden w-[230px] rounded-xl border border-white/10 bg-[#0C0F14]/95 p-3.5 shadow-2xl backdrop-blur-md sm:block">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#7C8798]">
                  Creative Studio
                </span>
                <span className="rounded-full bg-emerald-400/[0.15] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-300">
                  WebCodecs
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#C4CBD6]">
                Vertical clip rendered on-device — nothing left your browser.
              </p>
              <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/[0.08]">
                <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-emerald-400 to-teal-300" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Channel strip ────────────────────────────────────────────────── */}
      <section aria-label="Supported channels" className="border-y border-white/[0.07] bg-[#0A0C10]/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 py-5 sm:px-6 lg:px-8">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6E7A8A]">
            Connectors built for
          </span>
          {CHANNELS.map((c) => (
            <span key={c} className="text-sm font-medium text-[#A7B0BD]">
              {c}
            </span>
          ))}
        </div>
      </section>

      {/* ── Week surface (bento) ─────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
            One surface
          </p>
          <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#F2F5F7] sm:text-[2.75rem] sm:leading-[1.1]">
            Plan, review and publish without tab-hopping.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#98A2B3]">
            Every screen below is a real view from the working app — not a concept mockup.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {WEEK_CARDS.map((card) => (
            <article
              key={card.tag}
              className={`mkt-holo mkt-reveal group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0C0F14] transition-colors hover:border-white/[0.16] ${card.className}`}
            >
              <div className="flex items-center justify-between px-5 pt-5">
                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-emerald-300">
                  {card.tag}
                </span>
                <span className="font-mono text-[10px] text-[#5B6573]">live build</span>
              </div>
              <div className="mt-4 px-5">
                <h3 className="font-heading text-lg font-semibold tracking-[-0.01em] text-[#F2F5F7]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#98A2B3]">{card.copy}</p>
              </div>
              <div className="mt-5 overflow-hidden border-t border-white/[0.06] bg-[#080A0E]">
                <img
                  src={card.src}
                  alt={card.alt}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.015]"
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── Creative Studio ──────────────────────────────────────────────── */}
      <section className="border-y border-white/[0.07] bg-[#0A0C10]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
                Creative Studio
              </p>
              <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#F2F5F7] sm:text-[2.75rem] sm:leading-[1.1]">
                Short-form production, inside the same tab.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#98A2B3]">
                Turn a long recording into vertical cuts, style the captions, add a voice track and
                export — while your media stays on your machine.
              </p>

              <ul className="mt-8 space-y-5">
                {STUDIO_FEATURES.map((f) => (
                  <li key={f.title} className="flex gap-3.5">
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300">
                      <f.icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#F2F5F7]">{f.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-[#98A2B3]">{f.copy}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <Link
                href="/studio"
                className="group mt-8 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 hover:text-emerald-200"
              >
                Tour the studio
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0C0F14] sm:col-span-2">
                  <img
                    src="/assets/marketing/creative-studio-desktop.webp"
                    alt="Rexora Creative Studio showing video clipper timeline and caption styling controls"
                    loading="lazy"
                    className="w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0C0F14]">
                  <img
                    src="/assets/marketing/voice-studio-desktop.webp"
                    alt="Rexora Voice Studio narration controls"
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover object-top"
                  />
                </div>
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0C0F14]">
                  <img
                    src="/assets/marketing/media-desktop.webp"
                    alt="Rexora media library with uploaded assets"
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Governance light band ───────────────────────────────────────── */}
      <section className="bg-[#F4F6F4] text-[#0B0F0D]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-700">
                Governance
              </p>
              <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-[2.75rem] sm:leading-[1.08]">
                Built for teams that answer to clients.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#3D4A44]">
                Separate workspaces per client, explicit roles, and an approval gate between an
                editor and the publish button.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { icon: Users, title: 'Five roles', copy: 'Owner, Admin, Editor, Analyst, Viewer.' },
                  { icon: FileCheck2, title: 'Approval gate', copy: 'Approve or return with a reason.' },
                  { icon: Lock, title: 'Row-level security', copy: 'PostgreSQL RLS on every tenant table.' },
                  { icon: ShieldCheck, title: 'Encrypted vault', copy: 'AES-256-GCM for provider tokens.' },
                ].map((item) => (
                  <div key={item.title} className="rounded-xl border border-[#0B0F0D]/10 bg-white p-4">
                    <item.icon className="h-4 w-4 text-emerald-700" />
                    <p className="mt-2 text-sm font-semibold">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#5A665F]">{item.copy}</p>
                  </div>
                ))}
              </div>

              <Link
                href="/security"
                className="group mt-8 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
              >
                Read the security model
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-[#0B0F0D]/10 bg-white shadow-[0_30px_80px_-30px_rgba(11,15,13,0.35)]">
                <div className="flex items-center gap-2 border-b border-[#0B0F0D]/[0.07] px-4 py-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#0B0F0D]/[0.15]" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A665F]">
                    approvals queue
                  </span>
                </div>
                <img
                  src="/assets/marketing/approvals-desktop.webp"
                  alt="Rexora approvals queue in light surroundings"
                  loading="lazy"
                  className="w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Comparison ──────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
              Why one tool
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#F2F5F7] sm:text-[2.75rem] sm:leading-[1.1]">
              Replace the stack, not just one tab.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#98A2B3]">
              Most teams run a scheduler, a separate editor and a spreadsheet for approvals. Rexora
              collapses those into one workspace with one approval history.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#0C0F14]">
              <table className="w-full min-w-[560px] text-left text-sm">
                <caption className="sr-only">
                  Capability comparison between Rexora and single-purpose tools
                </caption>
                <thead>
                  <tr className="border-b border-white/[0.08]">
                    <th scope="col" className="px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#7C8798]">
                      Capability
                    </th>
                    {COMPARE_COLS.map((col, i) => (
                      <th
                        key={col}
                        scope="col"
                        className={`px-3 py-4 text-center font-mono text-[10px] font-medium uppercase tracking-[0.14em] ${
                          i === 0 ? 'text-emerald-300' : 'text-[#7C8798]'
                        }`}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {COMPARE_ROWS.map((row) => (
                    <tr key={row.label} className="transition-colors hover:bg-white/[0.02]">
                      <th scope="row" className="px-5 py-4 font-medium text-[#D7DDE5]">
                        {row.label}
                      </th>
                      {row.values.map((v, i) => (
                        <td key={i} className="px-3 py-4 text-center">
                          <StatusCell value={v} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-[#6E7A8A]">
              General comparison of tool categories, not a claim about any specific product.
            </p>
          </div>
        </div>
      </section>

      {/* ── Pricing teaser ──────────────────────────────────────────────── */}
      <section className="border-y border-white/[0.07] bg-[#0A0C10]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
              Pricing
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#F2F5F7] sm:text-[2.75rem] sm:leading-[1.1]">
              Start free. Pay when clients arrive.
            </h2>
            <p className="mt-4 text-base text-[#98A2B3]">
              Every tier uses the same workspace. Higher tiers add isolation, roles and
              self-hosting.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`flex flex-col rounded-2xl border p-7 ${
                  tier.featured
                    ? 'border-emerald-400/40 bg-[#0D1512] shadow-[0_30px_90px_-30px_rgba(16,185,129,0.45)]'
                    : 'border-white/[0.08] bg-[#0C0F14]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-lg font-semibold text-[#F2F5F7]">{tier.name}</h3>
                  {tier.featured && (
                    <span className="rounded-full bg-emerald-400/[0.15] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-emerald-300">
                      Most chosen
                    </span>
                  )}
                </div>
                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-heading text-4xl font-semibold tracking-tight text-[#F2F5F7]">
                    {tier.price}
                  </span>
                  <span className="text-xs text-[#7C8798]">{tier.note}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#98A2B3]">{tier.copy}</p>
                <ul className="mt-6 flex-1 space-y-2.5 border-t border-white/[0.07] pt-5 text-sm text-[#D7DDE5]">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={tier.href}
                  className={`mt-7 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${
                    tier.featured
                      ? 'bg-emerald-500 text-[#04120C] hover:bg-emerald-400'
                      : 'border border-white/[0.12] bg-white/[0.03] text-[#F2F5F7] hover:border-white/25 hover:bg-white/[0.06]'
                  }`}
                >
                  {tier.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Link href="/pricing" className="text-sm font-medium text-emerald-300 hover:text-emerald-200">
              See the full comparison table →
            </Link>
          </div>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
              Straight answers
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#F2F5F7] sm:text-4xl">
              What Rexora does — and doesn’t — do.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#98A2B3]">
              We label limits instead of hiding them. If a capability needs your credentials or a
              platform review, the product tells you.
            </p>
          </div>
          <div className="lg:col-span-8">
            <dl className="divide-y divide-white/[0.07] rounded-2xl border border-white/[0.08] bg-[#0C0F14]">
              {FAQS.map((item) => (
                <div key={item.q} className="px-6 py-5">
                  <dt className="text-sm font-semibold text-[#F2F5F7]">{item.q}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-[#98A2B3]">{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ── Final CTA ───────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mkt-cta relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-[#0D1512] via-[#0A1220] to-[#0C0F14] px-6 py-14 text-center sm:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[560px] -translate-x-1/2 rounded-full bg-emerald-400/[0.15] blur-3xl"
          />
          <Layers className="mx-auto h-6 w-6 text-emerald-300" />
          <h2 className="relative mt-4 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#F2F5F7] sm:text-4xl">
            Open the workspace. Click around.
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-base text-[#A7B0BD]">
            The live demo loads a full sandbox workspace with sample data. No account, no card, no
            email.
          </p>
          <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/demo"
              className="mkt-power-btn inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-[#04120C] transition-colors hover:bg-emerald-400"
            >
              Open live demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-[#F2F5F7] transition-colors hover:border-white/25 hover:bg-white/[0.06]"
            >
              Sign in to a workspace
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
