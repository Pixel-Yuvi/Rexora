import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Captions,
  Download,
  Mic,
  Scissors,
  ShieldCheck,
  SlidersHorizontal,
  Timer,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Creative Studio',
  description:
    'Clip long video into vertical shorts, style captions, add voiceover and export — with the heavy lifting done in your browser.',
};

const CAPABILITIES = [
  {
    icon: Scissors,
    title: 'Timeline clipper',
    copy: 'Set in and out points on vertical timeline segments. Segments drive the render — the export matches the timeline you see.',
  },
  {
    icon: Captions,
    title: 'Caption styling',
    copy: 'Seven caption chase styles, three anchor positions and casing rules, with SRT, VTT and ASS export.',
  },
  {
    icon: Mic,
    title: 'Voice Studio',
    copy: 'Record narration in the browser or synthesize speech locally, then fold it into the clip audio pipeline.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Framing presets',
    copy: '9:16, 1:1 and 16:9 frames with automatic centering and crop presets for each target channel.',
  },
  {
    icon: Timer,
    title: 'Progress & cancel',
    copy: 'Long renders report progress and can be cancelled mid-run without leaving a half-written file behind.',
  },
  {
    icon: Download,
    title: 'Local export',
    copy: 'MP4 output is muxed in the tab using WebCodecs and mp4-muxer. No ffmpeg binary, no server render queue.',
  },
];

const STEPS = [
  { n: '01', t: 'Drop in footage', d: 'Pick a local video file. It is read in the browser and never uploaded to a server for clipping.' },
  { n: '02', t: 'Cut the moments', d: 'Mark vertical segments, reorder them and trim in and out points to the frame.' },
  { n: '03', t: 'Style captions', d: 'Generate or paste a transcript, split into cues, pick a chase style, position and casing.' },
  { n: '04', t: 'Add voice and export', d: 'Record or synthesize narration, preview the composite, and export an MP4 plus caption sidecars.' },
];

const LIMITS = [
  'WebCodecs support depends on your browser; when a codec is missing the studio shows an explicit error instead of a silent stub.',
  'On-device speech models download the first time they are used, then run locally. Offline use requires a previously cached model.',
  'Very long source files are bounded by your machine’s memory, not by a server quota.',
];

export default function StudioPage() {
  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-border bg-background">
        <img
          src="/assets/marketing/studio-optics-plate.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-right opacity-65"
        />
        <div aria-hidden="true" className="aww-hero-scrim pointer-events-none absolute inset-0 -z-10" />
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className="font-heading text-[clamp(2.6rem,5vw,4.5rem)] font-normal leading-[1.02] tracking-[-0.032em] text-foreground">
              Short-form edits, rendered in your browser.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Clip a long recording into vertical cuts, style the captions, record a voiceover and
              export an MP4 — without sending your footage to a render farm.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/demo?next=%2Fapp%2Fsummit-agency%2Fcreative-studio"
                className="mkt-power-btn inline-flex min-h-[46px] items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-strong"
              >
                Open Creative Studio
              </Link>
              <Link
                href="/security"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-border bg-surface px-6 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-surface-elevated"
              >
                Privacy model
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface p-2">
              <div className="overflow-hidden rounded-xl bg-[#191E23]">
                <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#20272D] px-4 py-2.5">
                  <span className="text-xs font-medium text-[#98A4AD]">
                    Creative Studio · WebCodecs
                  </span>
                  <span className="rounded-full bg-[#69B6A2]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#A9DDD0]">
                    Local
                  </span>
                </div>
                <img
                  src="/assets/marketing/creative-studio-desktop.webp"
                  alt="Rexora Creative Studio with video timeline and caption controls"
                  className="w-full object-cover"
                  width={1440}
                  height={900}
                />
              </div>
            </div>
          </div>
        </div>
        </div>
      </section>

      <section className="border-y border-border bg-sidebar">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl font-normal tracking-[-0.025em] text-foreground">
            Built for the whole clip, not just the trim
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((c) => (
              <article key={c.title} className="mkt-holo mkt-reveal rounded-2xl border border-border bg-surface p-6">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                  <c.icon className="h-4 w-4" />
                </span>
                <h3 className="mt-4 font-heading text-base font-medium text-foreground">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{c.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-heading text-3xl font-normal tracking-[-0.025em] text-foreground">
              Four steps from raw file to publishable clip.
            </h2>
            <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface">
              <img
                src="/assets/marketing/voice-studio-desktop.webp"
                alt="Rexora Voice Studio controls for narration"
                loading="lazy"
                className="aspect-[16/10] w-full object-cover object-top"
              />
            </div>
          </div>
          <ol className="lg:col-span-7">
            {STEPS.map((s) => (
              <li key={s.n} className="flex gap-5 border-b border-border py-5 first:pt-0 last:border-b-0">
                <span className="font-mono text-xs text-primary">{s.n}</span>
                <div>
                  <p className="text-sm font-medium text-foreground">{s.t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{s.d}</p>
                </div>
              </li>
            ))}
            <li className="mt-6 rounded-2xl border border-border bg-surface p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Honest limits
              </div>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
                {LIMITS.map((l) => (
                  <li key={l} className="flex gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary/70" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </li>
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mkt-cta relative flex flex-col items-start justify-between gap-6 rounded-3xl border border-primary/20 bg-gradient-to-br from-surface via-surface to-surface-elevated p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-2xl font-medium tracking-[-0.02em] text-foreground">
              Try it on the sample project
            </h2>
            <p className="mt-1 max-w-xl text-sm text-muted">
              The sandbox opens directly on the Creative Studio with demo media loaded.
            </p>
          </div>
          <Link
            href="/demo?next=%2Fapp%2Fsummit-agency%2Fcreative-studio"
            className="mkt-power-btn inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-strong"
          >
            Open Creative Studio <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
