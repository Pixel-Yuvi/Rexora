import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Captions, Cpu, Mic, Scissors, Sliders } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Creative Studio — Rexora',
  description:
    'Browser-native WebCodecs video clipping, mp4-muxer export, kinetic subtitles, and Voice Studio workflows.',
};

const STUDIO_CAPABILITIES = [
  {
    title: 'Browser-Native WebCodecs Clipper',
    description:
      'Decode, trim, and re-encode video frames directly inside the browser using hardware-accelerated WebCodecs and mp4-muxer.',
    icon: Scissors,
    tag: 'Client-Side',
  },
  {
    title: 'Kinetic Subtitle Presets',
    description:
      'Word-by-word animated captions with customizable typography, high-contrast outlines, and safe-zone positioning for 9:16 Reels and Shorts.',
    icon: Captions,
    tag: 'Typography',
  },
  {
    title: 'Voice Studio Panel',
    description:
      'Audio workflow controls for voiceover previews, pacing checks, and clean mix integration right alongside your timeline.',
    icon: Mic,
    tag: 'Audio',
  },
  {
    title: 'Timeline & Aspect Framing',
    description:
      'Switch between 16:9, 9:16, and 1:1 framing presets with instant timeline scrubbing and export history tracking.',
    icon: Sliders,
    tag: 'Framing',
  },
];

export default function StudioPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-3.5 py-1 font-mono text-xs text-teal-300">
            <Cpu className="h-3.5 w-3.5" />
            WebCodecs + mp4-muxer · Zero GPL Server Lock-In
          </div>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Creative Studio engineered for fast browser-native cuts.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-zinc-300 sm:text-lg">
            Rexora’s Creative Studio combines an interactive video timeline, subtitle chasing,
            aspect-ratio presets, and Voice Studio controls directly in the browser—keeping exports
            snappy and license-clean.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/app/summit-agency/creative-studio"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-6 py-3.5 text-sm font-semibold text-zinc-950 hover:brightness-110"
            >
              Launch Creative Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/features"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              All Platform Modules
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#0b100e] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <span className="font-mono text-xs text-zinc-300">
                Motion Preview · rexora-motion.webm
              </span>
              <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
                Royalty-Free Studio Asset
              </span>
            </div>
            <video
              src="/rexora-motion.webm"
              poster="/assets/promo/19-creative-studio-clipper.png"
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

      <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2">
        {STUDIO_CAPABILITIES.map((cap) => {
          const Icon = cap.icon;
          return (
            <div key={cap.title} className="rounded-3xl border border-white/10 bg-[#0b100e] p-7">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-emerald-300">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-white/10 px-3 py-1 font-mono text-[11px] text-zinc-400">
                  {cap.tag}
                </span>
              </div>
              <h2 className="mt-5 font-display text-xl font-semibold text-white">{cap.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{cap.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
