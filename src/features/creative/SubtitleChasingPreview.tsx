'use client';

import React, { useMemo } from 'react';
import {
  AutoClipFontPreset,
  CaptionPhraseCue,
  CaptionPosition,
  SubtitleChaseStyle,
  TransitionStyle,
} from '@/services/localAutoClipper';

interface SubtitleChasingPreviewProps {
  cues: CaptionPhraseCue[];
  currentTimeSec: number;
  clipDurationSec: number;
  fontPreset: AutoClipFontPreset;
  chaseStyle: SubtitleChaseStyle;
  position: CaptionPosition;
  accentHex: string;
  fontSizeScale: number;
  showSafeZone?: boolean;
  transition?: TransitionStyle;
}

export const SubtitleChasingPreview: React.FC<SubtitleChasingPreviewProps> = ({
  cues,
  currentTimeSec,
  clipDurationSec,
  fontPreset,
  chaseStyle,
  position,
  accentHex,
  fontSizeScale,
  showSafeZone = false,
  transition = 'cut',
}) => {
  const normalizedTime = Math.max(0, Math.min(clipDurationSec, currentTimeSec));

  const activeCue = useMemo(() => {
    if (cues.length === 0) return null;
    const exact = cues.find((c) => normalizedTime >= c.startSec && normalizedTime <= c.endSec);
    if (exact) return exact;
    return cues.reduce<CaptionPhraseCue | null>(
      (acc, c) => (normalizedTime >= c.startSec ? c : acc),
      cues[0] ?? null,
    );
  }, [cues, normalizedTime]);

  if (chaseStyle === 'off' || !activeCue) {
    return showSafeZone ? <SafeZoneGuides /> : null;
  }

  const posClass =
    position === 'top'
      ? 'top-6 items-start'
      : position === 'center'
        ? 'inset-y-0 items-center'
        : 'bottom-10 items-end';

  const scaledRem = Math.max(0.85, Math.min(1.65, 1.08 * fontSizeScale));

  // Subtle transition entrance visual in first 0.35s of preview loop
  const inTransitionEdge = transition !== 'cut' && normalizedTime < 0.35;

  return (
    <>
      {showSafeZone && <SafeZoneGuides />}

      {inTransitionEdge && (
        <div
          className="pointer-events-none absolute inset-0 z-10 border-2 rounded-xl transition-opacity"
          style={{
            borderColor: accentHex,
            backgroundColor:
              transition === 'fadewhite' ? 'rgba(255,255,255,0.22)' : `${accentHex}18`,
          }}
        />
      )}

      <div
        className={`pointer-events-none absolute inset-x-3 z-20 flex justify-center ${posClass}`}
      >
        <div
          className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-center px-2.5 py-1.5 rounded-lg max-w-[92%]"
          style={{
            fontFamily: fontPreset.cssFamily,
            fontSize: `${scaledRem}rem`,
            lineHeight: 1.15,
            backgroundColor: chaseStyle === 'pill' ? 'rgba(5, 9, 11, 0.55)' : 'transparent',
            textShadow: '0 2px 6px rgba(0, 0, 0, 0.92), 0 0 2px rgba(0, 0, 0, 0.95)',
          }}
        >
          {activeCue.words.map((wordCue, idx) => {
            const activeWordFallback =
              activeCue.words.find(
                (w) => normalizedTime >= w.startSec && normalizedTime <= w.endSec,
              ) ?? activeCue.words[0];
            const isActive =
              (normalizedTime >= wordCue.startSec && normalizedTime <= wordCue.endSec) ||
              (wordCue === activeWordFallback && chaseStyle === 'rapid');
            const isPassed = normalizedTime > wordCue.endSec;

            if (chaseStyle === 'rapid') {
              if (!isActive) {
                return null;
              }
              return (
                <span
                  key={`${activeCue.index}-${idx}`}
                  className="inline-block px-2 py-0.5 rounded font-extrabold tracking-wide transition-transform duration-100 scale-110"
                  style={{ color: accentHex }}
                >
                  {wordCue.word}
                </span>
              );
            }

            if (chaseStyle === 'pill') {
              return (
                <span
                  key={`${activeCue.index}-${idx}`}
                  className="inline-block px-1.5 py-0.5 rounded-md transition-[background-color,color,transform] duration-100"
                  style={{
                    backgroundColor: isActive ? accentHex : 'transparent',
                    color: isActive ? '#05090B' : isPassed ? '#FFFFFF' : 'rgba(255,255,255,0.78)',
                    transform: isActive ? 'scale(1.06)' : 'scale(1)',
                    textShadow: isActive ? 'none' : undefined,
                  }}
                >
                  {wordCue.word}
                </span>
              );
            }

            if (chaseStyle === 'bounce') {
              return (
                <span
                  key={`${activeCue.index}-${idx}`}
                  className="inline-block transition-transform duration-100"
                  style={{
                    color: isActive ? accentHex : isPassed ? '#FFFFFF' : 'rgba(255,255,255,0.68)',
                    transform: isActive ? 'scale(1.18) translateY(-2px)' : 'scale(1)',
                  }}
                >
                  {wordCue.word}
                </span>
              );
            }

            if (chaseStyle === 'underline') {
              return (
                <span
                  key={`${activeCue.index}-${idx}`}
                  className="inline-block transition-colors duration-100 border-b-2"
                  style={{
                    color: isActive ? accentHex : '#FFFFFF',
                    borderColor: isActive ? accentHex : 'transparent',
                  }}
                >
                  {wordCue.word}
                </span>
              );
            }

            if (chaseStyle === 'dual') {
              return (
                <span
                  key={`${activeCue.index}-${idx}`}
                  className="inline-block transition-colors duration-100"
                  style={{
                    color: isActive ? accentHex : '#FFFFFF',
                    fontWeight: isActive ? 800 : 600,
                    opacity: isActive ? 1 : 0.85,
                  }}
                >
                  {wordCue.word}
                </span>
              );
            }

            // Default: 'sweep' karaoke progressive fill
            return (
              <span
                key={`${activeCue.index}-${idx}`}
                className="inline-block transition-colors duration-100"
                style={{
                  color: isActive || isPassed ? accentHex : '#FFFFFF',
                  opacity: isActive || isPassed ? 1 : 0.84,
                }}
              >
                {wordCue.word}
              </span>
            );
          })}
        </div>
      </div>
    </>
  );
};

const SafeZoneGuides: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 z-10 border border-dashed border-primary/50 rounded-xl">
    <div className="absolute top-2 left-2 text-[9px] font-mono px-1.5 py-0.5 rounded bg-background/70 text-primary">
      9:16 SAFE FRAME
    </div>
    {/* Right-side social engagement button safe zone */}
    <div className="absolute right-1.5 bottom-14 w-7 h-28 rounded border border-dashed border-amber-400/55 bg-amber-400/10 flex items-center justify-center">
      <span className="text-[8px] font-mono text-amber-300 -rotate-90 whitespace-nowrap">
        UI ICONS
      </span>
    </div>
    {/* Bottom description safe zone */}
    <div className="absolute inset-x-2 bottom-1.5 h-8 rounded border border-dashed border-amber-400/55 bg-amber-400/10 flex items-center justify-center">
      <span className="text-[8px] font-mono text-amber-300">CAPTION / CTA OVERLAY ZONE</span>
    </div>
  </div>
);
