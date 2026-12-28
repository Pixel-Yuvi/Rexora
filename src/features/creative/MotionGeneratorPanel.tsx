'use client';

import { useEffect, useRef, useState } from 'react';
import { Clapperboard, Download, Film, Pause, Play, RotateCcw, Send, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

function easeOutExpo(x: number): number {
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

type PresetId = 'launch-16x9' | 'reels-9x16' | 'proof-1x1' | 'spotlight-4x5';
type AccentKey = 'teal' | 'emerald' | 'amber';

interface MotionPreset {
  id: PresetId;
  label: string;
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:5';
  width: number;
  height: number;
  defaultHeadline: string;
  defaultSubheadline: string;
  defaultCta: string;
}

const PRESETS: MotionPreset[] = [
  {
    id: 'launch-16x9',
    label: 'YouTube Launch Promo (16:9)',
    aspectRatio: '16:9',
    width: 1280,
    height: 720,
    defaultHeadline: 'SOVEREIGN COMMAND',
    defaultSubheadline:
      'Plan, schedule, and ship multi-channel releases with deterministic reliability.',
    defaultCta: 'LIVE IN REXORA V2.0',
  },
  {
    id: 'reels-9x16',
    label: 'Instagram Reels Hook (9:16)',
    aspectRatio: '9:16',
    width: 720,
    height: 1280,
    defaultHeadline: 'ZERO-FRICTION DISPATCH',
    defaultSubheadline: 'Custom captions per channel with instant compliance previews.',
    defaultCta: 'SWIPE TO STUDIO',
  },
  {
    id: 'proof-1x1',
    label: 'Analytics Proof Card (1:1)',
    aspectRatio: '1:1',
    width: 900,
    height: 900,
    defaultHeadline: '+18.4% REACH VELOCITY',
    defaultSubheadline:
      'Unified YouTube, Instagram, and Facebook telemetry in one 3D bento cockpit.',
    defaultCta: 'EXPORT EXECUTIVE BRIEF',
  },
  {
    id: 'spotlight-4x5',
    label: 'Bang Motion Feed Spotlight (4:5)',
    aspectRatio: '4:5',
    width: 720,
    height: 900,
    defaultHeadline: 'CREATOR AUDIO + VIDEO',
    defaultSubheadline: 'Parametric kinetic typography paired with local Voice Studio narration.',
    defaultCta: 'PUBLISH FROM REXORA',
  },
];

const ACCENTS: Record<AccentKey, { label: string; primary: string; secondary: string }> = {
  teal: { label: 'Sovereign Teal', primary: '#23C7AD', secondary: '#14B88A' },
  emerald: { label: 'Signal Emerald', primary: '#14B88A', secondary: '#23C7AD' },
  amber: { label: 'Telemetry Cyan', primary: '#55A9DE', secondary: '#23C7AD' },
};

const SCENES = [
  { id: 0, label: '01 Hook', start: 0 },
  { id: 1, label: '02 Channels', start: 0.25 },
  { id: 2, label: '03 Telemetry', start: 0.55 },
  { id: 3, label: '04 Climax CTA', start: 0.8 },
];

export interface MotionGeneratorPanelProps {
  uploadMedia: (payload: {
    title: string;
    filename: string;
    fileType: 'image' | 'video';
    mimeType: string;
    sizeBytes: number;
    width: number;
    height: number;
    aspectRatio: '16:9' | '9:16' | '1:1' | '4:5';
    url: string;
    thumbnailUrl: string;
    tags: string[];
  }) => Promise<{ id: string; title: string }> | { id: string; title: string };
  addToast: (toast: { type: 'success' | 'error' | 'info'; title: string; message: string }) => void;
  onOpenStudioWithMedia: (mediaId: string) => void;
  onRecordExportHistory?: (item: {
    id: string;
    source: 'motion';
    title: string;
    filename: string;
    mimeType: string;
    sizeBytes: number;
    durationSec: number;
    aspectRatio: string;
    width: number;
    height: number;
    url: string;
    createdAt: string;
  }) => void;
}

export function MotionGeneratorPanel({
  uploadMedia,
  addToast,
  onOpenStudioWithMedia,
  onRecordExportHistory,
}: MotionGeneratorPanelProps) {
  // =========================================================================
  const [presetId, setPresetId] = useState<PresetId>('launch-16x9');
  const [accentKey, setAccentKey] = useState<AccentKey>('teal');
  const [durationSec, setDurationSec] = useState<number>(15);
  const [headline, setHeadline] = useState(PRESETS[0]!.defaultHeadline);
  const [subheadline, setSubheadline] = useState(PRESETS[0]!.defaultSubheadline);
  const [ctaText, setCtaText] = useState(PRESETS[0]!.defaultCta);

  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isRendering, setIsRendering] = useState(false);
  const [htmlTemplateMode, setHtmlTemplateMode] = useState<'canvas' | 'bang-motion' | 'promo'>(
    'canvas',
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);
  const progressRef = useRef<number>(0);
  const lastPaintTimeRef = useRef<number>(0);

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0]!;
  const accent = ACCENTS[accentKey];

  const handleSelectPreset = (nextId: PresetId) => {
    const next = PRESETS.find((p) => p.id === nextId);
    if (!next) return;
    setPresetId(nextId);
    setHeadline(next.defaultHeadline);
    setSubheadline(next.defaultSubheadline);
    setCtaText(next.defaultCta);
    setProgress(0);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = preset.width;
    const h = preset.height;
    const pad = Math.round(Math.min(w, h) * 0.08);
    const localProgress = Math.min(1, Math.max(0, progress));
    const animIn = easeOutExpo(Math.min(1, (localProgress % 0.25) / 0.14));

    ctx.fillStyle = '#05090B';
    ctx.fillRect(0, 0, w, h);

    // 3D volumetric horizon radial pool
    const grad = ctx.createRadialGradient(
      w * (0.55 + 0.15 * Math.sin(localProgress * Math.PI * 2)),
      h * 0.25,
      20,
      w * 0.65,
      h * 0.3,
      Math.max(w, h) * 0.72,
    );
    grad.addColorStop(0, `${accent.primary}32`);
    grad.addColorStop(0.5, `${accent.secondary}12`);
    grad.addColorStop(1, '#05090B00');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 3D Perspective floor grid lines
    ctx.strokeStyle = 'rgba(35, 199, 173, 0.08)';
    ctx.lineWidth = 1;
    const horizonY = Math.round(h * 0.56);
    const vanishX = w / 2;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(vanishX + i * 28, horizonY);
      ctx.lineTo(vanishX + i * 210, h);
      ctx.stroke();
    }
    for (let row = 0; row < 6; row++) {
      const y = horizonY + Math.pow((row + ((localProgress * 6) % 1)) / 6, 1.8) * (h - horizonY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const sceneIdx = SCENES.reduce((acc, s, idx) => (localProgress >= s.start ? idx : acc), 0);
    const sceneLabel = SCENES[sceneIdx]?.label ?? '01 Hook';

    ctx.fillStyle = `${accent.primary}22`;
    ctx.strokeStyle = `${accent.primary}88`;
    ctx.lineWidth = 2;
    const pillW = Math.min(360, w - pad * 2);
    ctx.beginPath();
    ctx.roundRect(pad, pad, pillW, 38, 19);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent.primary;
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillText(`REXORA 3D STUDIO • ${sceneLabel.toUpperCase()}`, pad + 18, pad + 24);

    const slideY = (1 - animIn) * 26;
    const headlineSize = preset.aspectRatio === '9:16' ? 54 : 62;
    ctx.fillStyle = '#F3F4F6';
    ctx.font = `800 ${headlineSize}px Inter, system-ui, sans-serif`;

    const words = headline.split(' ');
    const lines: string[] = [];
    let current = '';
    const maxTextW = w - pad * 2;
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxTextW && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    let textY = Math.round(h * 0.34) + slideY;
    for (const line of lines.slice(0, 3)) {
      ctx.fillText(line, pad, textY);
      textY += headlineSize + 10;
    }

    ctx.fillStyle = '#9CA3AF';
    ctx.font = '400 22px Inter, system-ui, sans-serif';
    const subWords = subheadline.split(' ');
    let subLine = '';
    let subY = textY + 18;
    for (const word of subWords) {
      const test = subLine ? `${subLine} ${word}` : word;
      if (ctx.measureText(test).width > maxTextW && subLine) {
        ctx.fillText(subLine, pad, subY);
        subLine = word;
        subY += 32;
      } else {
        subLine = test;
      }
    }
    if (subLine) ctx.fillText(subLine, pad, subY);

    const barBaseY = Math.round(h * 0.72);
    const barCount = 4;
    const barW = Math.floor((w - pad * 2 - (barCount - 1) * 16) / barCount);
    const heights = [0.52, 0.78, 0.94, 0.68];
    const labels = ['YOUTUBE', 'INSTAGRAM', 'FACEBOOK', 'VELOCITY'];
    for (let i = 0; i < barCount; i++) {
      const bx = pad + i * (barW + 16);
      const cardH = Math.round(h * 0.14);
      ctx.fillStyle = 'rgba(15, 23, 28, 0.88)';
      ctx.strokeStyle = 'rgba(35, 199, 173, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, barBaseY, barW, cardH, 14);
      ctx.fill();
      ctx.stroke();

      const fillRatio =
        (heights[i] ?? 0.6) * (0.4 + 0.6 * Math.abs(Math.sin(localProgress * Math.PI * 2 + i)));
      ctx.fillStyle = i % 2 === 0 ? accent.primary : accent.secondary;
      ctx.beginPath();
      ctx.roundRect(bx + 12, barBaseY + cardH - 22, Math.max(24, (barW - 24) * fillRatio), 8, 4);
      ctx.fill();

      ctx.fillStyle = '#9CA3AF';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(labels[i] ?? '', bx + 12, barBaseY + 28);
    }

    const ctaW = Math.min(360, w - pad * 2);
    const ctaY = h - pad - 44;
    ctx.fillStyle = accent.primary;
    ctx.beginPath();
    ctx.roundRect(pad, ctaY, ctaW, 44, 12);
    ctx.fill();

    ctx.fillStyle = '#05090B';
    ctx.font = '800 16px "JetBrains Mono", monospace';
    ctx.fillText(ctaText.toUpperCase(), pad + 20, ctaY + 28);
  }, [preset, accent, headline, subheadline, ctaText, progress]);

  useEffect(() => {
    if (!isPlaying) {
      lastFrameTimeRef.current = null;
      return;
    }

    progressRef.current = progress;
    const tick = (now: number) => {
      if (lastFrameTimeRef.current !== null) {
        const dt = (now - lastFrameTimeRef.current) / 1000;
        const next = progressRef.current + dt / durationSec;
        progressRef.current = next >= 1 ? 0 : next;
        // Throttle React state updates to ~15fps while canvas draws smoothly
        if (now - lastPaintTimeRef.current >= 66) {
          lastPaintTimeRef.current = now;
          setProgress(progressRef.current);
        }
      }
      lastFrameTimeRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, durationSec]);

  const handleSaveMotionToVault = async (openInComposer: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsRendering(true);

    try {
      const dataUrl = canvas.toDataURL('image/png');
      const created = await uploadMedia({
        title: `${headline} (${preset.aspectRatio})`,
        filename: `rexora-creative-${preset.id}-${Date.now()}.png`,
        fileType: 'image',
        mimeType: 'image/png',
        sizeBytes: Math.round(dataUrl.length * 0.75),
        width: preset.width,
        height: preset.height,
        aspectRatio: preset.aspectRatio,
        url: dataUrl,
        thumbnailUrl: dataUrl,
        tags: ['creative-studio', preset.id, accentKey],
      });

      addToast({
        type: 'success',
        title: 'Saved to Media Vault',
        message: `"${created.title}" is now ready for multi-channel publishing.`,
      });

      if (openInComposer) {
        onOpenStudioWithMedia(created.id);
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Save Failed',
        message:
          err instanceof Error ? err.message : 'Unable to save motion frame to workspace vault.',
      });
    } finally {
      setIsRendering(false);
    }
  };

  const handleExportMotionWebm = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (typeof MediaRecorder === 'undefined') {
      addToast({
        type: 'error',
        title: 'Export Unsupported',
        message: 'MediaRecorder API is unavailable in this browser.',
      });
      return;
    }
    setIsRendering(true);
    setProgress(0);
    setIsPlaying(true);

    let stream: MediaStream | null = null;
    try {
      stream = await canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const recordSec = Math.min(8, durationSec);
      await new Promise<void>((resolve, reject) => {
        let timer = 0;
        recorder.onerror = () => {
          window.clearTimeout(timer);
          reject(new Error('Motion WebM recording failed'));
        };
        recorder.onstop = () => {
          window.clearTimeout(timer);
          const blob = new Blob(chunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `rexora-motion-${preset.id}.webm`;
          a.click();
          onRecordExportHistory?.({
            id: `exp_motion_${Date.now()}`,
            source: 'motion',
            title: `${preset.label}`,
            filename: `rexora-motion-${preset.id}.webm`,
            mimeType: 'video/webm',
            sizeBytes: blob.size,
            durationSec: recordSec,
            aspectRatio: preset.aspectRatio,
            width: preset.width,
            height: preset.height,
            url,
            createdAt: new Date().toISOString(),
          });
          resolve();
        };
        recorder.start(200);
        timer = window.setTimeout(() => {
          if (recorder.state !== 'inactive') recorder.stop();
        }, recordSec * 1000);
      });

      addToast({
        type: 'success',
        title: 'Motion Video Exported',
        message: `Rendered ${recordSec}s animated .webm video locally.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Export Failed',
        message: err instanceof Error ? err.message : 'Unable to record local WebM stream',
      });
    } finally {
      stream?.getTracks().forEach((t) => t.stop());
      setIsRendering(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={isRendering}
          onClick={handleExportMotionWebm}
          className="gap-1.5 text-xs"
        >
          <Film className="w-3.5 h-3.5" />
          Export Video (.webm)
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={isRendering}
          onClick={() => handleSaveMotionToVault(false)}
          className="gap-1.5 text-xs"
        >
          <Download className="w-3.5 h-3.5" />
          Save Asset to Vault
        </Button>
        <Button
          size="sm"
          disabled={isRendering}
          onClick={() => handleSaveMotionToVault(true)}
          className="gap-1.5 text-xs shadow-sm"
        >
          <Send className="w-3.5 h-3.5" />
          Save &amp; Open in Content Studio
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-4 border-border">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Clapperboard className="w-4 h-4 text-primary" />
              <span>Composition Parameters</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Configure aspect ratio, 3D horizon palette, and campaign copy
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted block">Format Preset</label>
              <div className="space-y-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPreset(p.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition-colors flex items-center justify-between ${
                      presetId === p.id
                        ? 'bg-primary/10 border-primary text-primary font-semibold'
                        : 'bg-surface-elevated border-border text-muted hover:text-foreground'
                    }`}
                  >
                    <span>{p.label}</span>
                    <span className="font-mono text-[10px]">
                      {p.width}×{p.height}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted block">Headline Copy</label>
              <Input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                maxLength={60}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted block">Subheadline</label>
              <Input
                value={subheadline}
                onChange={(e) => setSubheadline(e.target.value)}
                maxLength={140}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted block">CTA Pill Label</label>
              <Input value={ctaText} onChange={(e) => setCtaText(e.target.value)} maxLength={40} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted block mb-1">Accent Palette</label>
                <select
                  value={accentKey}
                  onChange={(e) => setAccentKey(e.target.value as AccentKey)}
                  className="w-full px-2.5 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground"
                >
                  {Object.entries(ACCENTS).map(([key, cfg]) => (
                    <option key={key} value={key}>
                      {cfg.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted block mb-1">Loop Duration</label>
                <select
                  value={durationSec}
                  onChange={(e) => setDurationSec(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground"
                >
                  <option value={5}>5 Seconds</option>
                  <option value={15}>15 Seconds</option>
                  <option value={30}>30 Seconds</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8 border-border overflow-hidden">
          <CardHeader className="pb-3 border-b border-border/60 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-primary" />
              <CardTitle className="text-sm font-semibold">Live 3D Motion Stage</CardTitle>
              <Badge variant="outline" className="text-[10px] font-mono">
                {preset.aspectRatio} • {(progress * durationSec).toFixed(1)}s / {durationSec}s
              </Badge>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsPlaying((p) => !p)}
                className="gap-1.5 text-xs"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause' : 'Play'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setProgress(0);
                  setIsPlaying(true);
                }}
                aria-label="Restart playback"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
              <span className="text-[10px] font-mono text-muted">
                BANG MOTION (MIT) &amp; HYPERFRAMES SEEK PROTOCOL TEMPLATES
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setHtmlTemplateMode('canvas')}
                  className={`px-2 py-1 rounded text-[10px] font-mono border ${
                    htmlTemplateMode === 'canvas'
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-border text-muted'
                  }`}
                >
                  Interactive Canvas Stage
                </button>
                <button
                  type="button"
                  onClick={() => setHtmlTemplateMode('bang-motion')}
                  className={`px-2 py-1 rounded text-[10px] font-mono border ${
                    htmlTemplateMode === 'bang-motion'
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-border text-muted'
                  }`}
                >
                  Bang Motion HTML
                </button>
                <button
                  type="button"
                  onClick={() => setHtmlTemplateMode('promo')}
                  className={`px-2 py-1 rounded text-[10px] font-mono border ${
                    htmlTemplateMode === 'promo'
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-border text-muted'
                  }`}
                >
                  Rexora 24s Promo
                </button>
              </div>
            </div>

            <div className="w-full rounded-xl border border-border bg-[#05090B] flex items-center justify-center p-4 overflow-hidden">
              {htmlTemplateMode === 'canvas' ? (
                <canvas
                  ref={canvasRef}
                  width={preset.width}
                  height={preset.height}
                  className="max-h-[420px] max-w-full w-auto h-auto rounded-lg shadow-lg"
                />
              ) : (
                <div className="p-6 text-center space-y-3 max-w-md">
                  <Clapperboard className="w-8 h-8 text-primary mx-auto" />
                  <div className="text-sm font-semibold text-foreground">
                    {htmlTemplateMode === 'bang-motion'
                      ? 'Bang Motion MIT Template (30s)'
                      : 'Rexora Showcase Promo (24s)'}
                  </div>
                  <p className="text-xs text-muted font-mono">
                    Static HTML5 scenes open in an isolated full-viewport window under CSP
                    frame-ancestors security policy.
                  </p>
                  <a
                    href={
                      htmlTemplateMode === 'bang-motion'
                        ? '/rexora-motion.html'
                        : '/rexora-promo.html'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-background text-xs font-semibold"
                  >
                    Open Template in Standalone Tab
                  </a>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <input
                type="range"
                min={0}
                max={1000}
                value={Math.round(progress * 1000)}
                onChange={(e) => {
                  setIsPlaying(false);
                  setProgress(Number(e.target.value) / 1000);
                }}
                aria-label="Timeline scrubber"
                className="w-full accent-[#23C7AD] cursor-pointer"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {SCENES.map((scene) => (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => {
                        setProgress(scene.start);
                        setIsPlaying(false);
                      }}
                      className="px-2.5 py-1 rounded-md border border-border bg-surface-elevated hover:border-primary/50 text-[11px] font-mono text-muted hover:text-foreground transition-colors"
                    >
                      {scene.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-mono text-muted flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-primary" />
                  Client Canvas Render • Zero Cloud Cost
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
