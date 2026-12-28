'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Captions, Mic, Scissors } from 'lucide-react';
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
    desc: 'Active word scales up in soft brass for clear visual pacing.',
    highlightClass: 'text-[#C18A59] scale-110 inline-block font-extrabold',
  },
  {
    id: 'pill',
    label: 'Backdrop Pill',
    desc: 'High-contrast sage pill behind the spoken word.',
    highlightClass: 'rounded-md bg-[#69B6A2] px-2 py-0.5 text-[#0F1715] font-extrabold',
  },
  {
    id: 'sweep',
    label: 'Karaoke Sweep',
    desc: 'Smooth left-to-right progress highlight exported as ASS \\kf tags.',
    highlightClass: 'text-[#C18A59] underline decoration-[#69B6A2] decoration-2 underline-offset-4 font-extrabold',
  },
  {
    id: 'rapid',
    label: 'Rapid Pop',
    desc: 'One focused word per beat ideal for Shorts and Reels.',
    highlightClass: 'text-[#EEF1F0] underline decoration-[#C18A59] decoration-2 underline-offset-4 font-extrabold',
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
  const [mounted, setMounted] = useState(false);
  const prefersReduced = useReducedMotion();
  const reduceMotion = mounted && Boolean(prefersReduced);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const currentStep = PIPELINE_STEPS.find((s) => s.id === stepId) ?? PIPELINE_STEPS[0]!;
  const currentPreset = CAPTION_PRESETS.find((p) => p.id === preset) ?? CAPTION_PRESETS[0]!;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#2F3A43] bg-[#20272D]">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Interactive Caption & Step Column */}
        <div className="border-b border-[#2F3A43] p-6 sm:p-9 lg:col-span-5 lg:border-b-0 lg:border-r">
          <h3 className="font-heading text-2xl font-normal tracking-[-0.02em] text-[#EEF1F0] sm:text-3xl">
            From raw footage to captioned reel.
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#98A4AD]">
            Runs entirely on your device using WebCodecs and <code className="font-mono text-xs text-[#C18A59]">mp4-muxer</code>—zero watermarks and no cloud render queue.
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
                    'flex w-full items-start gap-3.5 rounded-xl border p-3.5 text-left transition-colors',
                    selected
                      ? 'border-[#69B6A2]/45 bg-[#29323A]'
                      : 'border-[#2F3A43] bg-transparent hover:border-[#35414A]',
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                      selected
                        ? 'bg-[#69B6A2]/20 text-[#69B6A2]'
                        : 'bg-[#29323A] text-[#98A4AD]',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-[#C18A59]">{s.label}</p>
                    <p className="mt-0.5 text-sm font-medium text-[#EEF1F0]">{s.title}</p>
                    {selected && (
                      <p className="mt-1 text-xs leading-relaxed text-[#98A4AD]">{s.body}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Caption Style Picker */}
          <div className="mt-6 rounded-xl border border-[#2F3A43] bg-[#191E23] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#98A4AD]">
                Caption preset preview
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
                      'rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors',
                      preset === p.id
                        ? 'bg-[#69B6A2] text-[#0F1715] font-semibold'
                        : 'bg-[#29323A] text-[#98A4AD] hover:text-[#EEF1F0]',
                    )}
                  >
                    {p.label.split(' ')[1] ?? p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex min-h-[56px] flex-wrap items-center justify-center gap-x-2 gap-y-1.5 rounded-lg border border-[#2F3A43] bg-[#100F0D] px-3 py-3 text-center text-base font-bold tracking-tight text-[#EEF1F0]/75">
              {DEMO_WORDS.map((word, idx) => {
                const isActive = idx === activeWordIdx;
                return (
                  <button
                    key={word}
                    type="button"
                    onClick={() => setActiveWordIdx(idx)}
                    className={cn(
                      'transition-colors duration-150 focus:outline-none',
                      isActive ? currentPreset.highlightClass : 'text-[#EEF1F0]/65 hover:text-[#EEF1F0]',
                    )}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-center text-xs text-[#98A4AD]">{currentPreset.desc}</p>
          </div>

          <Link
            href="/app/summit-agency/creative-studio"
            className="mkt-power-btn mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#69B6A2] px-5 py-3 text-sm font-medium text-[#0F1715] hover:bg-[#82C2B1]"
          >
            Open Creative Studio
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Right Live Preview Frame */}
        <div className="flex flex-col justify-between bg-[#191E23] p-6 sm:p-9 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-medium text-[#C18A59]">
              Captured from workspace
            </span>
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#98A4AD]">
              <span>16:9</span>
              <span className="text-[#69B6A2]">→</span>
              <span>9:16</span>
              <span>1:1</span>
              <span>4:5</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep.id}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden rounded-xl border border-[#2F3A43] bg-black"
            >
              <img
                src={currentStep.image}
                alt={currentStep.alt}
                className="aspect-[16/10] w-full object-cover object-top"
              />
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 grid grid-cols-3 divide-x divide-[#2F3A43] border-t border-[#2F3A43] pt-5">
            {[
              { label: 'Export formats', val: 'MP4, WAV' },
              { label: 'Subtitles', val: 'SRT, VTT, ASS' },
              { label: 'Upload required', val: 'None (Local)' },
            ].map((stat) => (
              <div key={stat.label} className="px-3 text-center">
                <p className="text-xs text-[#98A4AD]">{stat.label}</p>
                <p className="mt-1 text-sm font-medium text-[#EEF1F0]">{stat.val}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
