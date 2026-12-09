'use client';

import { Subtitles, Type } from 'lucide-react';
import {
  type AutoClipFontPreset,
  CAPTION_ACCENT_SWATCHES,
  type CaptionCase,
  type CaptionFontId,
  type CaptionPosition,
  FONT_PRESETS,
  SUBTITLE_CHASE_PRESETS,
  type SubtitleChaseStyle,
  TRANSITION_PRESETS,
  type TransitionStyle,
} from '@/services/localAutoClipper';

export interface ClipperStylingGridProps {
  fontId: CaptionFontId;
  setFontId: (id: CaptionFontId) => void;
  resolvedFont: AutoClipFontPreset;
  accentHex: string;
  setAccentHex: (hex: string) => void;
  captionPos: CaptionPosition;
  setCaptionPos: (pos: CaptionPosition) => void;
  captionCase: CaptionCase;
  setCaptionCase: (c: CaptionCase) => void;
  fontSizeScale: number;
  setFontSizeScale: (scale: number) => void;
  chaseStyle: SubtitleChaseStyle;
  setChaseStyle: (style: SubtitleChaseStyle) => void;
  transition: TransitionStyle;
  setTransition: (style: TransitionStyle) => void;
  transitionDurationSec: number;
  setTransitionDurationSec: (sec: number) => void;
  isClipping: boolean;
  renderProgress: number;
  renderStage: string;
  ffmpegLogs: string[];
}

export function ClipperStylingGrid({
  fontId,
  setFontId,
  resolvedFont,
  accentHex,
  setAccentHex,
  captionPos,
  setCaptionPos,
  captionCase,
  setCaptionCase,
  fontSizeScale,
  setFontSizeScale,
  chaseStyle,
  setChaseStyle,
  transition,
  setTransition,
  transitionDurationSec,
  setTransitionDurationSec,
  isClipping,
  renderProgress,
  renderStage,
  ffmpegLogs,
}: ClipperStylingGridProps) {
  return (
    <>
      {/* Auto-Font + Subtitle Chasing + Transition Controls Bento Strip */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border/60">
                  {/* Auto-Font & Styling */}
                  <div className="p-3.5 rounded-xl border border-border bg-surface-elevated/50 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                        <Type className="w-3.5 h-3.5 text-primary" />
                        <span>Auto-Font &amp; Kinetic Typography</span>
                      </span>
                      <span className="text-[10px] font-mono text-primary">
                        {fontId === 'auto' ? `Auto → ${resolvedFont.label}` : resolvedFont.tagline}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setFontId('auto')}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-mono transition-colors text-left ${
                          fontId === 'auto'
                            ? 'bg-primary text-background border-primary font-bold'
                            : 'bg-background border-border text-muted hover:text-foreground'
                        }`}
                      >
                        Auto Match
                      </button>
                      {FONT_PRESETS.map((fp) => (
                        <button
                          key={fp.id}
                          type="button"
                          onClick={() => {
                            setFontId(fp.id);
                            setAccentHex(fp.defaultAccentHex);
                          }}
                          style={{ fontFamily: fp.cssFamily }}
                          title={fp.recommendedFor}
                          className={`px-2.5 py-1.5 rounded-lg border text-xs text-left truncate transition-colors ${
                            fontId === fp.id
                              ? 'bg-primary/15 border-primary text-primary'
                              : 'bg-background border-border text-foreground hover:border-primary/40'
                          }`}
                        >
                          {fp.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {CAPTION_ACCENT_SWATCHES.map((sw) => (
                          <button
                            key={sw.hex}
                            type="button"
                            onClick={() => setAccentHex(sw.hex)}
                            title={sw.label}
                            aria-label={`Caption accent ${sw.label}`}
                            className={`w-5 h-5 rounded-full border-2 transition-transform ${
                              accentHex === sw.hex ? 'border-white scale-110' : 'border-transparent opacity-80'
                            }`}
                            style={{ backgroundColor: sw.hex }}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-mono">
                        {(['top', 'center', 'bottom'] as CaptionPosition[]).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setCaptionPos(p)}
                            className={`px-1.5 py-0.5 rounded border uppercase ${
                              captionPos === p
                                ? 'bg-primary/20 border-primary text-primary'
                                : 'border-border text-muted hover:text-foreground'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                        {(['upper', 'title', 'natural'] as CaptionCase[]).map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setCaptionCase(c)}
                            className={`px-1.5 py-0.5 rounded border uppercase ${
                              captionCase === c
                                ? 'bg-primary/20 border-primary text-primary'
                                : 'border-border text-muted hover:text-foreground'
                            }`}
                          >
                            {c === 'upper' ? 'AA' : c === 'title' ? 'Aa' : 'aa'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-mono text-muted">
                      <span>Scale: {fontSizeScale.toFixed(1)}×</span>
                      <input
                        type="range"
                        min={0.8}
                        max={1.4}
                        step={0.1}
                        value={fontSizeScale}
                        onChange={(e) => setFontSizeScale(Number(e.target.value))}
                        className="flex-1 accent-[#23C7AD]"
                        aria-label="Caption font scale"
                      />
                    </div>
                  </div>

                  {/* Subtitle Chasing + Transitions Picker */}
                  <div className="p-3.5 rounded-xl border border-border bg-surface-elevated/50 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                        <Subtitles className="w-3.5 h-3.5 text-primary" />
                        <span>Subtitle Chasing &amp; Video Transitions</span>
                      </span>
                      <span className="text-[10px] font-mono text-muted">xfade • libass</span>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-muted block mb-1">
                        Word-by-Word Subtitle Chasing Mode
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {SUBTITLE_CHASE_PRESETS.map((cp) => (
                          <button
                            key={cp.id}
                            type="button"
                            onClick={() => setChaseStyle(cp.id)}
                            title={cp.description}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-mono text-left truncate transition-colors ${
                              chaseStyle === cp.id
                                ? 'bg-primary text-background border-primary font-semibold'
                                : 'bg-background border-border text-muted hover:text-foreground'
                            }`}
                          >
                            {cp.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] font-mono text-muted">
                          Transition FX ({transitionDurationSec.toFixed(2)}s)
                        </label>
                        <input
                          type="range"
                          min={0.25}
                          max={0.75}
                          step={0.05}
                          value={transitionDurationSec}
                          onChange={(e) => setTransitionDurationSec(Number(e.target.value))}
                          className="w-24 accent-[#23C7AD]"
                          aria-label="Transition duration"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {TRANSITION_PRESETS.map((tp) => (
                          <button
                            key={tp.id}
                            type="button"
                            onClick={() => setTransition(tp.id)}
                            title={tp.description}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-mono flex items-center justify-between gap-1 transition-colors ${
                              transition === tp.id
                                ? 'bg-primary/15 border-primary text-primary font-semibold'
                                : 'bg-background border-border text-muted hover:text-foreground'
                            }`}
                          >
                            <span className="truncate">{tp.label}</span>
                            <span className="text-[9px] opacity-75 shrink-0">{tp.badge}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress & Local WebCodecs Render Log */}
                {(isClipping || ffmpegLogs.length > 0) && (
                  <div className="p-3 rounded-xl border border-border bg-surface-elevated/60 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-primary">{renderStage || 'WebCodecs encoding'}</span>
                      <span>{renderProgress}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-background overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-200"
                        style={{ width: `${renderProgress}%` }}
                      />
                    </div>
                    {ffmpegLogs.length > 0 && (
                      <div className="text-[10px] font-mono text-muted truncate">
                        {ffmpegLogs[ffmpegLogs.length - 1]}
                      </div>
                    )}
                  </div>
                )}
    </>
  );
}
