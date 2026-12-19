import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Captions, Cpu, Mic, Scissors, Sliders } from 'lucide-react';
import {
  EditorialReveal,
  HeadlineMaskReveal,
  SpecularSpotlightCard,
} from '@/components/marketing/LuxuryMotionPrimitives';
import { ShowcaseReelFrame } from '@/components/marketing/ShowcaseReelFrame';

export const metadata: Metadata = {
  title: 'Creative Studio — Rexora',
  description:
    'Browser-native WebCodecs video clipping, mp4-muxer export, kinetic subtitles, and Voice Studio workflows.',
};

const STUDIO_CAPABILITIES = [
  {
    index: '01',
    title: 'Browser-Native WebCodecs Clipper',
    description:
      'Decode, trim, and re-encode video frames directly inside the browser using hardware-accelerated WebCodecs and mp4-muxer.',
    icon: Scissors,
    tag: 'Client-Side',
  },
  {
    index: '02',
    title: 'Kinetic Subtitle Presets',
    description:
      'Word-by-word animated captions with customizable typography, high-contrast outlines, and safe-zone positioning for 9:16 Reels and Shorts.',
    icon: Captions,
    tag: 'Typography',
  },
  {
    index: '03',
    title: 'Voice Studio Panel',
    description:
      'Audio workflow controls for voiceover previews, silence removal, pacing checks, and clean 16-bit PCM WAV export right alongside your timeline.',
    icon: Mic,
    tag: 'Audio',
  },
  {
    index: '04',
    title: 'Timeline & Aspect Framing',
    description:
      'Switch between 16:9, 9:16, and 1:1 framing presets with instant timeline scrubbing and export history tracking.',
    icon: Sliders,
    tag: 'Framing',
  },
];

const EQ_HEIGHTS = [0.45, 0.82, 0.62, 1, 0.54, 0.9, 0.72, 0.4, 0.88, 0.64, 0.95, 0.5, 0.78, 0.58];

export default function StudioPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af6e]/30 bg-[#d4af6e]/10 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#e7cfa0]">
            <Cpu className="h-3.5 w-3.5" />
            WebCodecs + mp4-muxer · Zero GPL Server Lock-In
          </div>
          <HeadlineMaskReveal
            className="mt-5 sm:text-5xl lg:text-[3.6rem]"
            lines={[
              { text: 'Creative Studio' },
              { text: 'built for fast' },
              { text: 'browser-native cuts.', accent: true },
            ]}
          />
          <p className="mt-5 text-base leading-relaxed text-[#b6afa0] sm:text-lg">
            Rexora combines an interactive video timeline, subtitle chasing, aspect-ratio presets,
            and Voice Studio controls directly in the browser—keeping source media private on your
            device.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/app/summit-agency/creative-studio"
              className="luxury-gold-btn rexora-sheen inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-[#0b0a08]"
            >
              Launch Creative Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/features"
              className="inline-flex items-center gap-2 rounded-xl border border-[#d4af6e]/25 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-[#f5f2ea] hover:bg-[#d4af6e]/10"
            >
              All Platform Modules
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <ShowcaseReelFrame
            src="/rexora-motion.webm"
            poster="/assets/promo/19-creative-studio-clipper.png"
            label="Motion Preview · rexora-motion.webm"
            badge="Original Asset"
          />
        </div>
      </div>

      {/* Live Graphic Equalizer + 3-Step Pipeline */}
      <EditorialReveal className="mt-16">
        <SpecularSpotlightCard className="p-8">
          <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-6 md:flex-row md:items-center">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#e7cfa0]">
                Production Pipeline
              </p>
              <h2 className="mt-1.5 font-heading text-2xl font-bold text-[#f5f2ea]">
                From raw clip to vertical reel in-tab
              </h2>
            </div>

            {/* Subtle animated champagne audio waveform graphic */}
            <div
              aria-hidden="true"
              className="flex h-10 items-end gap-1 rounded-xl border border-[#d4af6e]/20 bg-white/[0.02] px-3 py-2"
            >
              {EQ_HEIGHTS.map((h, i) => (
                <span
                  key={i}
                  style={{
                    height: `${Math.round(h * 100)}%`,
                    animationDelay: `${i * 95}ms`,
                  }}
                  className="rexora-eq-bar w-1 rounded-full bg-gradient-to-t from-[#8c6d3f] via-[#d4af6e] to-[#f5e6c4]"
                />
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                num: '01 · Ingest',
                title: 'Local Worker Analysis',
                desc: 'Load MP4 or WebM clips straight into the browser Web Worker without uploading raw footage.',
              },
              {
                num: '02 · Style',
                title: 'Kinetic Captions & Frame',
                desc: 'Apply subtitle chasing styles, studio fonts, and 9:16 vertical safe-zone presets.',
              },
              {
                num: '03 · Export',
                title: 'WebCodecs + MP4 Mux',
                desc: 'Encode cleanly via hardware acceleration and package your deliverable with mp4-muxer.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#e7cfa0]">
                  {step.num}
                </p>
                <h3 className="mt-2 font-heading text-lg font-semibold text-[#f5f2ea]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#9e978a]">{step.desc}</p>
              </div>
            ))}
          </div>
        </SpecularSpotlightCard>
      </EditorialReveal>

      {/* Capability Cards */}
      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        {STUDIO_CAPABILITIES.map((cap, idx) => {
          const Icon = cap.icon;
          return (
            <EditorialReveal key={cap.title} delay={idx * 0.07}>
              <SpecularSpotlightCard className="h-full p-8">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#d4af6e]/25 bg-[#d4af6e]/10 text-[#e7cfa0]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#cfc8b8]">
                    {cap.index} · {cap.tag}
                  </span>
                </div>
                <h2 className="mt-5 font-heading text-xl font-bold text-[#f5f2ea]">{cap.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#a8a194]">{cap.description}</p>
              </SpecularSpotlightCard>
            </EditorialReveal>
          );
        })}
      </div>

      {/* Real Studio Visual Pair */}
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[
          {
            src: '/assets/promo/19-creative-studio-clipper.png',
            alt: 'Rexora Video Clipper timeline interface',
            title: 'Auto-Clipper Interface',
          },
          {
            src: '/assets/promo/20-voice-studio-waveform.png',
            alt: 'Rexora Voice Studio multi-track waveform interface',
            title: 'Voice Studio Waveform',
          },
        ].map((img, idx) => (
          <EditorialReveal key={img.src} delay={idx * 0.08}>
            <div className="overflow-hidden rounded-3xl border border-[#d4af6e]/20 bg-[#0a0b0e]">
              <img src={img.src} alt={img.alt} className="aspect-video w-full object-cover object-top" />
              <div className="border-t border-white/[0.07] px-5 py-3.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#e7cfa0]">
                  {img.title}
                </span>
              </div>
            </div>
          </EditorialReveal>
        ))}
      </div>
    </div>
  );
}
