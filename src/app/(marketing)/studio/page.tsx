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
  title: 'Creative Studio — Rexora',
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
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/[0.07] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Creative Studio
            </div>
            <h1 className="mt-6 font-heading text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.035em] text-[#F2F5F7] sm:text-6xl">
              Short-form edits, rendered in{' '}
              <span className="mkt-energy-text bg-gradient-to-r from-emerald-300 to-teal-300 bg-clip-text text-transparent">
                your browser.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A7B0BD] sm:text-lg">
              Clip a long recording into vertical cuts, style the captions, record a voiceover and
              export an MP4 — without sending your footage to a render farm.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/demo?next=%2Fapp%2Fsummit-agency%2Fcreative-studio"
                className="mkt-power-btn inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-sm font-semibold text-[#04120C] hover:bg-emerald-400"
              >
                Open Creative Studio <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/security"
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-5 py-3.5 text-sm font-semibold text-[#F2F5F7] hover:border-white/25"
              >
                Privacy model
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0C0F14] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]">
              <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7C8798]">
                  Creative Studio · WebCodecs
                </span>
                <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-300">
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
      </section>

      <section className="border-y border-white/[0.07] bg-[#0A0C10]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.03em] text-[#F2F5F7]">
            Built for the whole clip, not just the trim
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((c) => (
              <article key={c.title} className="mkt-holo mkt-reveal rounded-2xl border border-white/[0.08] bg-[#0C0F14] p-6">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300">
                  <c.icon className="h-4 w-4" />
                </span>
                <h3 className="mt-4 font-heading text-base font-semibold text-[#F2F5F7]">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">{c.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
              Workflow
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] text-[#F2F5F7]">
              Four steps from raw file to publishable clip.
            </h2>
            <div className="mt-8 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0C0F14]">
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
              <li key={s.n} className="flex gap-5 border-b border-white/[0.07] py-5 first:pt-0 last:border-b-0">
                <span className="font-mono text-xs text-emerald-300">{s.n}</span>
                <div>
                  <p className="text-sm font-semibold text-[#F2F5F7]">{s.t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#98A2B3]">{s.d}</p>
                </div>
              </li>
            ))}
            <li className="mt-6 rounded-2xl border border-white/[0.08] bg-[#0C0F14] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#F2F5F7]">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                Honest limits
              </div>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#98A2B3]">
                {LIMITS.map((l) => (
                  <li key={l} className="flex gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-400/70" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </li>
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mkt-cta relative flex flex-col items-start justify-between gap-6 rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-[#0D1512] via-[#0A1220] to-[#0C0F14] p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-[#F2F5F7]">
              Try it on the sample project
            </h2>
            <p className="mt-1 max-w-xl text-sm text-[#A7B0BD]">
              The sandbox opens directly on the Creative Studio with demo media loaded.
            </p>
          </div>
          <Link
            href="/demo?next=%2Fapp%2Fsummit-agency%2Fcreative-studio"
            className="mkt-power-btn inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-[#04120C] hover:bg-emerald-400"
          >
            Open Creative Studio <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
