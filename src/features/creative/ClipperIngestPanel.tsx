'use client';

import type { DragEvent, RefObject } from 'react';
import { Check, Cpu, Layers, Loader2, Sparkles, Upload, Wand2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Tilt3DCard } from '@/components/ui/Tilt3DCard';
import {
  type ClipFramingMode,
  type CropFocusBias,
  type DetectedHighlightClip,
  type VideoAnalysisResult,
  getViralScoreBreakdown,
  resolveFontPreset,
} from '@/services/localAutoClipper';

export interface FramingOptionSpec {
  id: ClipFramingMode;
  label: string;
  sub: string;
}

export interface ClipperIngestPanelProps {
  fileInputRef: RefObject<HTMLInputElement | null>;
  sourceFile: File | null;
  queuedFiles?: File[];
  ingestError?: string | null;
  analysis: VideoAnalysisResult | null;
  selectedClip: DetectedHighlightClip | null;
  compileClipIds: string[];
  showTranscriptBox: boolean;
  setShowTranscriptBox: (updater: (v: boolean) => boolean) => void;
  transcriptText: string;
  setTranscriptText: (value: string) => void;
  targetClipSec: number;
  setTargetClipSec: (value: number) => void;
  maxClips: number;
  setMaxClips: (value: number) => void;
  isAnalyzing: boolean;
  isGeneratingSample: boolean;
  isClipping: boolean;
  cropFocus: CropFocusBias;
  setCropFocus: (bias: CropFocusBias) => void;
  framingMode: ClipFramingMode;
  setFramingMode: (mode: ClipFramingMode) => void;
  framingOptions: readonly FramingOptionSpec[];
  handleLoadSourceVideo: (
    file: File,
    clipLen?: number,
    clipCap?: number,
    scriptOverride?: string,
  ) => void;
  handleAddQueuedFiles?: (files: File[]) => void;
  handleGenerateLocalDemo: () => void;
  handleSelectHighlight: (clip: DetectedHighlightClip) => void;
  handleCompileReel: () => void;
  toggleCompileClip: (clipId: string) => void;
}

export function ClipperIngestPanel({
  fileInputRef,
  sourceFile,
  queuedFiles = [],
  ingestError,
  analysis,
  selectedClip,
  compileClipIds,
  showTranscriptBox,
  setShowTranscriptBox,
  transcriptText,
  setTranscriptText,
  targetClipSec,
  setTargetClipSec,
  maxClips,
  setMaxClips,
  isAnalyzing,
  isGeneratingSample,
  isClipping,
  cropFocus,
  setCropFocus,
  framingMode,
  setFramingMode,
  framingOptions,
  handleLoadSourceVideo,
  handleAddQueuedFiles,
  handleGenerateLocalDemo,
  handleSelectHighlight,
  handleCompileReel,
  toggleCompileClip,
}: ClipperIngestPanelProps) {
  return (
    <>
      {/* Left Column: Long-Form Ingest, Reframe & Best Moments (5 cols) */}
      <div className="lg:col-span-5 space-y-5">
        <Tilt3DCard intensity={3}>
          <Card className="border-0 bg-transparent shadow-none">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-primary" />
                  <span>1. Long-Form Ingest &amp; Smart Reframe</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowTranscriptBox((v) => !v)}
                  className="text-[10px] font-mono px-2 py-0.5 rounded border border-border bg-surface-elevated text-primary hover:border-primary/50"
                >
                  {showTranscriptBox ? 'Hide Script' : '+ Script / Transcript'}
                </button>
              </CardTitle>
              <CardDescription className="text-xs">
                100ms speech-boundary snapping + MIT WebCodecs MP4 (zero cloud upload)
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-4 space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v"
                multiple
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  e.currentTarget.value = '';
                  if (files.length > 0) {
                    if (handleAddQueuedFiles) handleAddQueuedFiles(files);
                    else handleLoadSourceVideo(files[0]!);
                  }
                }}
              />

              <div
                onDragOver={(e: DragEvent<HTMLDivElement>) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const files = Array.from(e.dataTransfer.files || []);
                  if (files.length > 0) {
                    if (handleAddQueuedFiles) handleAddQueuedFiles(files);
                    else handleLoadSourceVideo(files[0]!);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className="p-4 rounded-xl border border-dashed border-primary/40 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer text-center space-y-1.5"
              >
                <Upload className="w-5 h-5 text-primary mx-auto" />
                <div className="text-xs font-semibold text-foreground">
                  {sourceFile ? sourceFile.name : 'Drop Long-Form MP4 / WebM / MOV / M4V or select'}
                </div>
                <div className="text-[11px] font-mono text-muted">
                  {sourceFile
                    ? `${(sourceFile.size / 1024 / 1024).toFixed(2)} MB • ${analysis?.durationSec ?? '...'}s • ${analysis?.width ?? 0}×${analysis?.height ?? 0}`
                    : 'Podcasts, webinars, interviews & gaming clips stay 100% on-device'}
                </div>
              </div>

              {ingestError && (
                <div
                  role="alert"
                  className="p-2.5 rounded-lg border border-danger/40 bg-danger/10 text-xs text-danger"
                >
                  {ingestError}
                </div>
              )}

              {queuedFiles.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {queuedFiles.map((qf) => (
                    <button
                      key={`${qf.name}-${qf.size}`}
                      type="button"
                      onClick={() => handleLoadSourceVideo(qf)}
                      className={`px-2 py-1 rounded border text-[10px] font-mono transition-colors ${
                        sourceFile?.name === qf.name && sourceFile?.size === qf.size
                          ? 'border-primary bg-primary/15 text-primary'
                          : 'border-border bg-surface-elevated text-muted hover:text-foreground'
                      }`}
                    >
                      {qf.name}
                    </button>
                  ))}
                </div>
              )}

              {showTranscriptBox && (
                <div className="space-y-1.5">
                  <label className="text-[11px] font-mono text-muted block">
                    Transcript / Hook Script (Drives Word Chasing &amp; Moment Titles)
                  </label>
                  <Textarea
                    rows={2}
                    value={transcriptText}
                    onChange={(e) => setTranscriptText(e.target.value)}
                    placeholder="Paste speech lines or key hooks to anchor word-by-word subtitle chasing..."
                    className="text-xs"
                  />
                </div>
              )}

              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[10px] font-mono text-muted block mb-1">
                      Clip Length
                    </label>
                    <select
                      value={targetClipSec}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        setTargetClipSec(next);
                        if (sourceFile) handleLoadSourceVideo(sourceFile, next, maxClips);
                      }}
                      className="w-full px-2.5 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground"
                    >
                      <option value={15}>15s Viral Hook</option>
                      <option value={30}>30s YT Short</option>
                      <option value={45}>45s Deep Cut</option>
                      <option value={60}>60s Full Reel</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-muted block mb-1">
                      Best Moments
                    </label>
                    <select
                      value={maxClips}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        setMaxClips(next);
                        if (sourceFile) handleLoadSourceVideo(sourceFile, targetClipSec, next);
                      }}
                      className="w-full px-2.5 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground"
                    >
                      <option value={3}>Top 3 Moments</option>
                      <option value={5}>Top 5 Moments</option>
                      <option value={8}>Top 8 Moments</option>
                    </select>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isGeneratingSample || isAnalyzing}
                  onClick={handleGenerateLocalDemo}
                  className="w-full gap-1.5 text-xs h-9"
                >
                  {isGeneratingSample ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  )}
                  <span>Generate Test Video (Local Multi-Beat Demo)</span>
                </Button>
              </div>

              {/* Framing Mode Selector + Subject Focus */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[11px] font-mono text-muted">
                    WebCodecs Aspect Ratio &amp; Reframe
                  </label>
                  <div className="flex items-center gap-1 rounded-md border border-border bg-surface-elevated p-0.5 text-[10px] font-mono">
                    {(['left', 'center', 'right'] as CropFocusBias[]).map((bias) => (
                      <button
                        key={bias}
                        type="button"
                        onClick={() => setCropFocus(bias)}
                        className={`px-1.5 py-0.5 rounded uppercase transition-colors ${
                          cropFocus === bias
                            ? 'bg-primary text-background font-bold'
                            : 'text-muted hover:text-foreground'
                        }`}
                      >
                        {bias}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {framingOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFramingMode(opt.id)}
                      className={`p-2 rounded-xl border text-left transition-colors ${
                        framingMode === opt.id
                          ? 'bg-primary/15 border-primary text-primary'
                          : 'bg-surface-elevated border-border text-muted hover:text-foreground'
                      }`}
                    >
                      <div className="text-xs font-semibold">{opt.label}</div>
                      <div className="text-[10px] opacity-80 leading-tight mt-0.5">{opt.sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </Tilt3DCard>

        {/* Detected Best Moments & Compilation Queue */}
        <Card className="border-border">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span>2. AI Best Moments ({analysis?.clips.length ?? 0})</span>
              </span>
              {analysis && analysis.clips.length >= 2 && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!sourceFile || isClipping || compileClipIds.length < 2}
                  onClick={handleCompileReel}
                  className="h-7 px-2.5 text-[11px] gap-1 border-primary/40 text-primary hover:bg-primary/10"
                >
                  <Layers className="w-3 h-3" />
                  <span>Compile Reel ({compileClipIds.length})</span>
                </Button>
              )}
            </CardTitle>
          </CardHeader>

          <CardContent className="pt-4 space-y-2.5">
            {isAnalyzing ? (
              <div className="p-6 text-center text-xs font-mono text-muted flex flex-col items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <span>Scanning 100ms audio envelope &amp; snapping vocal boundaries...</span>
              </div>
            ) : !analysis ? (
              <div className="p-5 text-center rounded-xl border border-dashed border-border text-xs text-muted font-mono">
                Load a video or click &ldquo;Generate Test Video&rdquo; to detect precision
                highlights &amp; auto-font matches.
              </div>
            ) : (
              analysis.clips.map((clip) => {
                const isSelected = selectedClip?.id === clip.id;
                const isIncludedInReel = compileClipIds.includes(clip.id);
                const breakdown = getViralScoreBreakdown(clip);
                const recFont = resolveFontPreset('auto', clip.recommendedFontId);
                return (
                  <div
                    key={clip.id}
                    className={`p-3 rounded-xl border transition-colors space-y-2 ${
                      isSelected
                        ? 'bg-primary/10 border-primary shadow-sm'
                        : 'bg-surface-elevated/60 border-border hover:border-primary/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectHighlight(clip)}
                        className="text-left flex-1 min-w-0"
                      >
                        <div className="text-xs font-bold text-foreground truncate">
                          {clip.label} • {clip.startSec}s – {clip.endSec}s
                        </div>
                        <div className="text-[10px] font-mono text-muted truncate mt-0.5">
                          Auto-Font: {recFont.label} • Chase: {clip.recommendedChaseStyle}
                        </div>
                      </button>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge
                          variant="outline"
                          className="text-[10px] font-mono border-primary/40 text-primary"
                        >
                          {clip.viralScore}/100
                        </Badge>
                        <button
                          type="button"
                          onClick={() => toggleCompileClip(clip.id)}
                          title="Include in multi-moment Transition Reel"
                          aria-label={`Toggle ${clip.label} in compilation reel`}
                          className={`h-6 w-6 rounded-md border flex items-center justify-center text-[10px] transition-colors ${
                            isIncludedInReel
                              ? 'bg-primary text-background border-primary'
                              : 'bg-background border-border text-muted hover:text-foreground'
                          }`}
                        >
                          {isIncludedInReel ? <Check className="w-3.5 h-3.5" /> : '+'}
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono text-muted">
                      <span className="px-1.5 py-0.5 rounded bg-background/70 border border-border">
                        Hook {breakdown.hook}%
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-background/70 border border-border">
                        Pacing {breakdown.pacing}%
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-background/70 border border-border">
                        Audio {breakdown.audio}%
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {clip.reasonTags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded bg-background/60 border border-border text-[10px] font-mono text-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
