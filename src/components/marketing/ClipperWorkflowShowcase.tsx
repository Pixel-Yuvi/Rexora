'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Captions, Mic, Scissors, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

type CaptionPresetId = 'bounce' | 'pill' | 'sweep' | 'rapid';

const CAPTION_PRESETS: Array<{
  id: CaptionPresetId;
  label: string;
  desc: string;
  highlightClass: string;
}> = [
  {
    id: 'bounce',
    label: 'Kinetic Bounce',
    desc: 'Active word scales up in champagne gold for maximum scroll-stop.',
    highlightClass: 'text-[#e7cfa0] scale-110 inline-block font-extrabold',
  },
  {
    id: 'pill',
    label: 'Backdrop Pill',
    desc: 'High-contrast dark pill card behind the spoken word.',
    highlightClass: 'rounded-md bg-[#34d399] px-2 py-0.5 text-[#06120e] font-extrabold',
  },
  {
    id: 'sweep',
    label: 'Karaoke Sweep',
    desc: 'Smooth left-to-right progress highlight exported as ASS \\kf tags.',
    highlightClass: 'bg-gradient-to-r from-[#e7cfa0] to-[#34d399] bg-clip-text text-transparent font-extrabold',
  },
  {
    id: 'rapid',
    label: 'Rapid Pop',
    desc: 'One punchy word per beat ideal for high-energy Shorts & Reels.',
    highlightClass: 'text-white underline decoration-[#d4af6e] decoration-2 underline-offset-4 font-extrabold',
  },
];

const DEMO_WORDS = ['Stop', 'paying', 'five', 'tools', 'to', 'ship', 'one', 'reel.'];

const PIPELINE_STEPS = [
  {
    id: 'ingest',
    label: '01 · Smart Clip',
    icon: Scissors,
    title: '16:9 widescreen → 9:16 vertical short',
    body: 'Browser Web Worker analyzes audio RMS peaks and silence gaps locally without uploading gigabytes of raw footage.',
    image: '/assets/marketing/creative-studio-desktop.webp',
    alt: 'Rexora Auto-Clipper vertical framing and highlight timeline',
  },
  {
    id: 'captions',
    label: '02 · Word Captions',
    icon: Captions,
    title: 'Styled SRT, VTT & ASS karaoke subtitles',
    body: 'Pick safe-zone placement, font presets, casing, and word-chasing styles—then export directly or burn into WebCodecs MP4.',
    image: '/assets/marketing/media-desktop.webp',
    alt: 'Rexora Media Library managing video assets and exports',
  },
  {
    id: 'audio',
    label: '03 · Voice Studio',
    icon: Mic,
    title: 'Clean waveforms & 16-bit PCM WAV export',
    body: 'Trim dead air, shape voiceover levels, preview waveforms live, and pair audio directly with your short-form timeline.',
    image: '/assets/marketing/voice-studio-desktop.webp',
    alt: 'Rexora Voice Studio audio waveform editing interface',
  },
];

export const ClipperWorkflowShowcase: React.FC = () => {
  const [stepId, setStepId] = useState<string>('ingest');
  const [preset, setPreset] = useState<CaptionPresetId>('bounce');
  const [activeWordIdx, setActiveWordIdx] = useState<number>(3);
  const prefersReduced = useReducedMotion();

  const currentStep = PIPELINE_STEPS.find((s) => s.id === stepId) ?? PIPELINE_STEPS[0]!;
  const currentPreset = CAPTION_PRESETS.find((p) => p.id === preset) ?? CAPTION_PRESETS[0]!;

  return (
    <div className="overflow-hidden rounded-[32px] border border-[#d4af6e]/25 bg-[#090a0d]/92 shadow-[0_32px_90px_-32px_rgba(0,0,0,0.9)]">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Interactive Caption & Step Column */}
        <div className="border-b border-white/[0.08] p-6 sm:p-9 lg:col-span-5 lg:border-b-0 lg:border-r">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#34d399]/30 bg-[#34d399]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#6ee7b7]">
            <Sparkles className="h-3 w-3" />
            Built-In Local Video Engine
          </div>
          <h3 className="mt-4 font-heading text-2xl font-bold tracking-[-0.02em] text-[#f5f2ea] sm:text-3xl">
            From raw footage to captioned reel in-tab.
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#a8a194]">
            Powered by browser WebCodecs and <code className="font-mono text-xs text-[#e7cfa0]">mp4-muxer</code>—no cloud render queue, no watermark, zero GPL server lock-in.
          </p>

          {/* Step Selector */}
          <div className="mt-6 space-y-2.5">
            {PIPELINE_STEPS.map((s) => {
              const Icon = s.icon;
              const selected = s.id === currentStep.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStepId(s.id)}
                  className={cn(
                    'flex w-full items-start gap-3.5 rounded-2xl border p-3.5 text-left transition-all',
                    selected
                      ? 'border-[#d4af6e]/45 bg-[#d4af6e]/10'
                      : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20',
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
                      selected
                        ? 'border-[#d4af6e]/40 bg-[#d4af6e]/15 text-[#e7cfa0]'
                        : 'border-white/10 bg-black/40 text-[#8e877a]',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#e7cfa0]">
                      {s.label}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#f5f2ea]">{s.title}</p>
                    {selected && (
                      <p className="mt-1 text-xs leading-relaxed text-[#b6afa0]">{s.body}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Caption Style Picker */}
          <div className="mt-6 rounded-2xl border border-white/[0.08] bg-black/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8e877a]">
                Caption Preset Preview
              </span>
              <div className="flex flex-wrap gap-1">
                {CAPTION_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPreset(p.id);
                      setActiveWordIdx((i) => (i + 1) % DEMO_WORDS.length);
                    }}
                    className={cn(
                      'rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider transition-colors',
                      preset === p.id
                        ? 'bg-[#d4af6e] text-[#0b0a08] font-bold'
                        : 'bg-white/[0.05] text-[#9e978a] hover:text-[#f5f2ea]',
                    )}
                  >
                    {p.label.split(' ')[1] ?? p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex min-h-[56px] flex-wrap items-center justify-center gap-x-2 gap-y-1.5 rounded-xl border border-white/[0.06] bg-[radial-gradient(circle_at_center,rgba(212,175,114,0.14),rgba(5,6,8,0.98))] px-3 py-3 text-center text-base font-bold tracking-tight text-white/75">
              {DEMO_WORDS.map((word, idx) => {
                const isActive = idx === activeWordIdx;
                return (
                  <button
                    key={word}
                    type="button"
                    onClick={() => setActiveWordIdx(idx)}
                    className={cn(
                      'transition-all duration-150 focus:outline-none',
                      isActive ? currentPreset.highlightClass : 'text-white/65 hover:text-white',
                    )}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-center text-[11px] text-[#8e877a]">{currentPreset.desc}</p>
          </div>

          <Link
            href="/app/summit-agency/creative-studio"
            className="luxury-gold-btn rexora-sheen mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-[#0b0a08] transition-transform hover:-translate-y-[1px]"
          >
            Open Creative Studio
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Right Live Preview Frame */}
        <div className="flex flex-col justify-between bg-[#060709] p-6 sm:p-9 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#e7cfa0]">
              Captured From Live Workspace
            </span>
            <div className="flex items-center gap-2 font-mono text-[10px] text-[#8e877a]">
              <span>16:9</span>
              <span className="text-[#d4af6e]">→</span>
              <span>9:16</span>
              <span>·</span>
              <span>1:1</span>
              <span>·</span>
              <span>4:5</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep.id}
              initial={prefersReduced ? false : { opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden rounded-2xl border border-[#d4af6e]/20 bg-black shadow-2xl"
            >
              <img
                src={currentStep.image}
                alt={currentStep.alt}
                className="aspect-[16/10] w-full object-cover object-top"
              />
            </motion.div>
          </AnimatePresence>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              { label: 'Export Formats', val: 'MP4 · WAV' },
              { label: 'Subtitles', val: 'SRT · VTT · ASS' },
              { label: 'Upload Required', val: 'Zero (Local)' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-center"
              >
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#8e877a]">
                  {stat.label}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#f5f2ea] sm:text-sm">{stat.val}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
