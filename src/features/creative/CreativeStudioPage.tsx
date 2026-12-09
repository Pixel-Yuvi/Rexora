'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useWorkspaceMedia } from '@/hooks/useWorkspaceMedia';
import { useWorkspace } from '@/app/providers/WorkspaceProvider';
import { useToast } from '@/components/ui/toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  analyzeVideoForClips,
  buildChasingCaptionCues,
  buildWebCodecsRecipePreview,
  compileHighlightReelWithWebCodecs,
  generateAssKaraokeSubtitles,
  generateClipSrtSubtitles,
  generateClipVttSubtitles,
  generateLocalTestSourceVideo,
  renderShortWithWebCodecs,
  resolveFontPreset,
  type CaptionCase,
  type CaptionFontId,
  type CaptionPosition,
  type ClipFramingMode,
  type CropFocusBias,
  type DetectedHighlightClip,
  type RenderedShortResult,
  type SubtitleChaseStyle,
  type TransitionStyle,
  type VideoAnalysisResult,
} from '@/services/localAutoClipper';
import { SubtitleChasingPreview } from './SubtitleChasingPreview';
import { AnimatedTabs } from '@/components/ui/MotionPrimitives';
import { AudioWaveBadge, AnimeSignalGraphics } from '@/lib/motion';
import {
  Film,
  Download,
  Send,
  Clapperboard,
  Scissors,
  Video,
  CheckCircle2,
  Loader2,
  Shield,
  Terminal,
  Copy,
  Check,
  Subtitles,
} from 'lucide-react';

type StudioTab = 'clipper' | 'motion';
import { ClipperIngestPanel } from './ClipperIngestPanel';
import { ClipperStylingGrid } from './ClipperStylingGrid';
import { MotionGeneratorPanel } from './MotionGeneratorPanel';

const FRAMING_OPTIONS: Array<{ id: ClipFramingMode; label: string; sub: string }> = [
  { id: '9x16-crop', label: '9:16 Smart Crop', sub: 'Full vertical Reels / YT Shorts' },
  { id: '9x16-blur', label: '9:16 Blur Stack', sub: 'Full widescreen + blur backdrop' },
  { id: '9x16-split', label: '9:16 Split Reaction', sub: 'Dual stacked focal crop' },
  { id: '4x5', label: '4:5 Feed Portrait', sub: 'High-reach IG / LinkedIn' },
  { id: '1x1', label: '1:1 Square', sub: 'Square social feed' },
  { id: '16x9', label: '16:9 Landscape', sub: 'YouTube HD widescreen' },
];

export const CreativeStudioPage: React.FC = () => {
  const { isAuthenticated, uploadFile, uploadDemoMedia } = useWorkspaceMedia();
  const { currentWorkspace } = useWorkspace();
  const { addToast } = useToast();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<StudioTab>('clipper');

  // =========================================================================
  // TAB 1: LOCAL AI AUTO-CLIPPER V2 + FFMPEG WASM STATE
  // =========================================================================
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [targetClipSec, setTargetClipSec] = useState<number>(15);
  const [maxClips, setMaxClips] = useState<number>(5);
  const [framingMode, setFramingMode] = useState<ClipFramingMode>('9x16-crop');
  const [cropFocus, setCropFocus] = useState<CropFocusBias>('center');
  const [transcriptText, setTranscriptText] = useState<string>('');
  const [showTranscriptBox, setShowTranscriptBox] = useState<boolean>(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingSample, setIsGeneratingSample] = useState(false);
  const [analysis, setAnalysis] = useState<VideoAnalysisResult | null>(null);
  const [selectedClip, setSelectedClip] = useState<DetectedHighlightClip | null>(null);
  const [compileClipIds, setCompileClipIds] = useState<string[]>([]);

  const [trimStartSec, setTrimStartSec] = useState<number>(0);
  const [trimEndSec, setTrimEndSec] = useState<number>(15);
  const [hookCaption, setHookCaption] = useState<string>('');

  // Auto-Font, Subtitle Chasing & Transitions v2 Controls
  const [fontId, setFontId] = useState<CaptionFontId>('auto');
  const [chaseStyle, setChaseStyle] = useState<SubtitleChaseStyle>('sweep');
  const [captionPos, setCaptionPos] = useState<CaptionPosition>('bottom');
  const [captionCase, setCaptionCase] = useState<CaptionCase>('upper');
  const [accentHex, setAccentHex] = useState<string>('#23C7AD');
  const [fontSizeScale, setFontSizeScale] = useState<number>(1);
  const [burnIntoVideo, setBurnIntoVideo] = useState<boolean>(true);
  const [showSafeZone, setShowSafeZone] = useState<boolean>(true);

  const [transition, setTransition] = useState<TransitionStyle>('zoomin');
  const [transitionDurationSec, setTransitionDurationSec] = useState<number>(0.4);
  const [previewClockSec, setPreviewClockSec] = useState<number>(0);
  const [showFilterRecipe, setShowFilterRecipe] = useState<boolean>(false);
  const [copiedRecipe, setCopiedRecipe] = useState<boolean>(false);

  const [renderProgress, setRenderProgress] = useState<number>(0);
  const [renderStage, setRenderStage] = useState<string>('');
  const [isClipping, setIsClipping] = useState(false);
  const [renderedShort, setRenderedShort] = useState<RenderedShortResult | null>(null);
  const [ffmpegLogs, setFfmpegLogs] = useState<string[]>([]);

  const sourceVideoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const committedVaultUrlsRef = useRef<Set<string>>(new Set());
  const analysisReqIdRef = useRef<number>(0);

  const safeRevokeUrl = (url?: string | null) => {
    if (url && !committedVaultUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
    }
  };

  useEffect(() => {
    const committedUrls = committedVaultUrlsRef.current;
    return () => {
      if (sourcePreviewUrl && !committedUrls.has(sourcePreviewUrl)) {
        URL.revokeObjectURL(sourcePreviewUrl);
      }
    };
  }, [sourcePreviewUrl]);

  const activeClipDur = Math.max(1.2, Number((trimEndSec - trimStartSec).toFixed(2)));
  const resolvedFont = useMemo(
    () => resolveFontPreset(fontId, selectedClip?.recommendedFontId ?? 'montserrat'),
    [fontId, selectedClip?.recommendedFontId]
  );

  // Sync live word-chasing ticker cleanly even before user clicks Play
  useEffect(() => {
    if (activeTab !== 'clipper' || chaseStyle === 'off') return;
    const timer = window.setInterval(() => {
      const vid = sourceVideoRef.current;
      if (vid && !vid.paused && vid.duration > 0) {
        const rel = Math.max(0, Math.min(activeClipDur, vid.currentTime - trimStartSec));
        setPreviewClockSec(rel);
      } else {
        setPreviewClockSec((prev) => (prev + 0.1 >= activeClipDur ? 0 : Number((prev + 0.1).toFixed(2))));
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [activeTab, chaseStyle, activeClipDur, trimStartSec]);

  const chasingCues = useMemo(() => {
    const startIdx = analysis
      ? Math.max(0, Math.floor((trimStartSec / Math.max(1, analysis.durationSec)) * analysis.envelope100ms.length))
      : 0;
    const endIdx = analysis
      ? Math.min(
          analysis.envelope100ms.length,
          Math.max(startIdx + 5, Math.ceil((trimEndSec / Math.max(1, analysis.durationSec)) * analysis.envelope100ms.length))
        )
      : 0;
    const envelopeSlice = analysis?.envelope100ms.slice(startIdx, endIdx);
    return buildChasingCaptionCues({
      durationSec: activeClipDur,
      scriptText: hookCaption || selectedClip?.hookCaption || '',
      chaseStyle,
      casing: captionCase,
      envelopeSlice,
    });
  }, [analysis, trimStartSec, trimEndSec, activeClipDur, hookCaption, selectedClip?.hookCaption, chaseStyle, captionCase]);

  const liveRecipeCommand = useMemo(
    () =>
      buildWebCodecsRecipePreview({
        startSec: trimStartSec,
        endSec: trimEndSec,
        framing: framingMode,
        cropFocus,
        transition,
        fontId,
        chaseStyle,
        burnSubtitles: burnIntoVideo,
        segmentCount: Math.max(1, compileClipIds.length),
      }),
    [trimStartSec, trimEndSec, framingMode, cropFocus, transition, fontId, chaseStyle, burnIntoVideo, compileClipIds.length]
  );

  const handleLoadSourceVideo = async (
    file: File,
    clipLen = targetClipSec,
    clipCap = maxClips,
    scriptOverride = transcriptText
  ) => {
    const reqId = ++analysisReqIdRef.current;
    safeRevokeUrl(sourcePreviewUrl);
    safeRevokeUrl(renderedShort?.url);
    setRenderedShort(null);
    setSourceFile(file);
    setSourcePreviewUrl(URL.createObjectURL(file));
    setIsAnalyzing(true);
    setAnalysis(null);
    setFfmpegLogs([]);

    try {
      const result = await analyzeVideoForClips(file, {
        targetClipSec: clipLen,
        maxClips: clipCap,
        transcriptText: scriptOverride,
      });
      if (reqId !== analysisReqIdRef.current) return;
      setAnalysis(result);
      const top = result.clips[0] || null;
      setSelectedClip(top);
      setCompileClipIds(result.clips.slice(0, Math.min(3, result.clips.length)).map((c) => c.id));
      if (top) {
        setTrimStartSec(top.startSec);
        setTrimEndSec(top.endSec);
        setHookCaption(top.hookCaption);
        if (fontId === 'auto') {
          setAccentHex(resolveFontPreset('auto', top.recommendedFontId).defaultAccentHex);
        }
      }
      addToast({
        type: 'success',
        title: 'AI Precision Hook Scan Complete',
        message: `Found ${result.clips.length} boundary-snapped moments in "${file.name}" (${result.durationSec}s).`,
      });
    } catch (err) {
      if (reqId !== analysisReqIdRef.current) return;
      addToast({
        type: 'error',
        title: 'Video Scan Failed',
        message: err instanceof Error ? err.message : 'Unable to decode local video file',
      });
    } finally {
      if (reqId === analysisReqIdRef.current) {
        setIsAnalyzing(false);
      }
    }
  };

  const handleSelectHighlight = (clip: DetectedHighlightClip) => {
    setSelectedClip(clip);
    setTrimStartSec(clip.startSec);
    setTrimEndSec(clip.endSec);
    setHookCaption(clip.hookCaption);
    setPreviewClockSec(0);
    if (fontId === 'auto') {
      setAccentHex(resolveFontPreset('auto', clip.recommendedFontId).defaultAccentHex);
    }
    if (sourceVideoRef.current) {
      sourceVideoRef.current.currentTime = clip.startSec;
      sourceVideoRef.current.play().catch(() => undefined);
    }
  };

  const toggleCompileClip = (clipId: string) => {
    if (compileClipIds.includes(clipId)) {
      setCompileClipIds((prev) => prev.filter((id) => id !== clipId));
      return;
    }
    if (compileClipIds.length >= 5) {
      addToast({
        type: 'info',
        title: 'Reel Limit Reached (5 Clips)',
        message: 'Multi-moment xfade compilation supports up to 5 selected clips per render.',
      });
      return;
    }
    setCompileClipIds((prev) => [...prev, clipId]);
  };

  const handleGenerateLocalDemo = async () => {
    setIsGeneratingSample(true);
    try {
      const file = await generateLocalTestSourceVideo(10);
      await handleLoadSourceVideo(file, 3.5, 4);
    } finally {
      setIsGeneratingSample(false);
    }
  };

  const handleRenderShort = async () => {
    if (!sourceFile) return;
    setIsClipping(true);
    setRenderProgress(4);
    setRenderStage('Initializing MIT WebCodecs + mp4-muxer pipeline...');
    setFfmpegLogs([]);

    try {
      safeRevokeUrl(renderedShort?.url);
      const out = await renderShortWithWebCodecs({
        file: sourceFile,
        startSec: trimStartSec,
        endSec: trimEndSec,
        framing: framingMode,
        cropFocus,
        transition,
        transitionDurationSec,
        hasAudio: analysis?.hasAudio ?? true,
        subtitles: {
          cues: chasingCues,
          fontId,
          recommendedFontId: selectedClip?.recommendedFontId,
          chaseStyle,
          position: captionPos,
          casing: captionCase,
          accentHex,
          fontSizeScale,
          burnIntoVideo,
        },
        onProgress: (pct, stage) => {
          setRenderProgress(pct);
          setRenderStage(stage);
        },
        onLog: (line) => {
          setFfmpegLogs((prev) => [...prev.slice(-6), line]);
        },
      });
      setRenderedShort(out);
      addToast({
        type: 'success',
        title: out.subtitlesBurned ? 'MP4 + Subtitle Chasing Rendered' : 'MP4 Short Rendered Locally',
        message: `WebCodecs encoded ${out.durationSec.toFixed(1)}s (${(out.sizeBytes / 1024 / 1024).toFixed(2)} MB) with ${resolvedFont.label}.`,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'string' && err.trim()
          ? err
          : 'Local WebCodecs execution error';
      setFfmpegLogs((prev) => [...prev.slice(-5), `ERROR: ${msg}`]);
      addToast({
        type: 'error',
        title: 'WebCodecs Render Failed',
        message: msg,
      });
    } finally {
      setIsClipping(false);
    }
  };

  const handleCompileReel = async () => {
    if (!sourceFile || !analysis) return;
    const chosen = analysis.clips.filter((c) => compileClipIds.includes(c.id));
    if (chosen.length < 2) {
      addToast({
        type: 'info',
        title: 'Select 2+ Best Moments',
        message: 'Check at least 2 highlighted moments to stitch them with a transition.',
      });
      return;
    }

    setIsClipping(true);
    setRenderProgress(4);
    setRenderStage(`Compiling ${chosen.length} moments with ${transition} transition...`);
    setFfmpegLogs([]);

    try {
      safeRevokeUrl(renderedShort?.url);
      const td = transition === 'cut' ? 0 : Math.min(0.75, Math.max(0.2, transitionDurationSec));
      const totalReelDur = Math.max(
        1.2,
        chosen.reduce((acc, c) => acc + c.durationSec, 0) - Math.max(0, chosen.length - 1) * td
      );
      const reelCues = buildChasingCaptionCues({
        durationSec: totalReelDur,
        scriptText: chosen
          .map((c) => (c.id === selectedClip?.id && hookCaption.trim() ? hookCaption.trim() : c.hookCaption))
          .join('. '),
        chaseStyle,
        casing: captionCase,
      });

      const out = await compileHighlightReelWithWebCodecs({
        file: sourceFile,
        segments: chosen.map((c) => ({ startSec: c.startSec, endSec: c.endSec, label: c.label })),
        framing: framingMode,
        cropFocus,
        transition,
        transitionDurationSec,
        hasAudio: analysis.hasAudio,
        subtitles: {
          cues: reelCues,
          fontId,
          recommendedFontId: chosen[0]?.recommendedFontId,
          chaseStyle,
          position: captionPos,
          casing: captionCase,
          accentHex,
          fontSizeScale,
          burnIntoVideo,
        },
        onProgress: (pct, stage) => {
          setRenderProgress(pct);
          setRenderStage(stage);
        },
        onLog: (line) => {
          setFfmpegLogs((prev) => [...prev.slice(-6), line]);
        },
      });
      setRenderedShort(out);
      addToast({
        type: 'success',
        title: `${chosen.length}-Clip Transition Reel Ready`,
        message: `Stitched with ${transition} transition + ${resolvedFont.label} locally (${(out.sizeBytes / 1024 / 1024).toFixed(2)} MB).`,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'string' && err.trim()
          ? err
          : 'Local WebCodecs compilation error';
      setFfmpegLogs((prev) => [...prev.slice(-5), `ERROR: ${msg}`]);
      addToast({
        type: 'error',
        title: 'Transition Reel Failed',
        message: msg,
      });
    } finally {
      setIsClipping(false);
    }
  };

  const handleDownloadShort = () => {
    if (!renderedShort) return;
    const a = document.createElement('a');
    a.href = renderedShort.url;
    a.download = renderedShort.filename;
    a.click();
  };

  const triggerTextDownload = (content: string, filename: string, title: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title, message: `Exported ${filename} cleanly.` });
  };

  const handleDownloadSrt = () => {
    const srtContent = generateClipSrtSubtitles(chasingCues);
    triggerTextDownload(srtContent, `${selectedClip?.id || 'rexora_clip'}.srt`, 'Subtitles Exported (.srt)');
  };

  const handleDownloadAss = () => {
    const assText = generateAssKaraokeSubtitles({
      cues: chasingCues,
      width: framingMode === '16x9' ? 1280 : 720,
      height: framingMode === '16x9' ? 720 : framingMode === '1x1' ? 720 : framingMode === '4x5' ? 900 : 1280,
      fontPreset: resolvedFont,
      chaseStyle: chaseStyle === 'off' ? 'sweep' : chaseStyle,
      position: captionPos,
      accentHex,
      fontSizeScale,
    });
    triggerTextDownload(assText, `${selectedClip?.id || 'rexora_clip'}_karaoke.ass`, 'Karaoke ASS Exported (.ass)');
  };

  const handleDownloadVtt = () => {
    const vttText = generateClipVttSubtitles(chasingCues);
    triggerTextDownload(vttText, `${selectedClip?.id || 'rexora_clip'}.vtt`, 'WebVTT Exported (.vtt)');
  };

  const handleCopyRecipe = async () => {
    try {
      await navigator.clipboard.writeText(liveRecipeCommand);
      setCopiedRecipe(true);
      setTimeout(() => setCopiedRecipe(false), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleSaveShortToVault = async (openInComposer: boolean) => {
    if (!renderedShort) return;
    committedVaultUrlsRef.current.add(renderedShort.url);

    try {
      let createdId: string;
      let createdTitle = `${selectedClip?.suggestedTitle || 'AI Clipped Short'} (${renderedShort.aspectRatio})`;

      if (isAuthenticated) {
        const res = await fetch(renderedShort.url);
        const blob = await res.blob();
        const file = new File([blob], renderedShort.filename, { type: 'video/mp4' });
        const created = await uploadFile(file);
        createdId = created.id;
        createdTitle = created.title || createdTitle;
      } else {
        const created = uploadDemoMedia({
          title: createdTitle,
          filename: renderedShort.filename,
          fileType: 'video',
          mimeType: 'video/mp4',
          sizeBytes: renderedShort.sizeBytes,
          width: renderedShort.width,
          height: renderedShort.height,
          durationSeconds: renderedShort.durationSec,
          aspectRatio: renderedShort.aspectRatio,
          url: renderedShort.url,
          tags: ['ai-auto-clipper', 'webcodecs-local', renderedShort.aspectRatio],
        });
        createdId = created.id;
      }

      addToast({
        type: 'success',
        title: 'Short Saved to Media Vault',
        message: `"${createdTitle}" added for multi-channel dispatch.`,
      });
      if (openInComposer) {
        router.push(`/app/${currentWorkspace.slug}/studio?mediaId=${createdId}`);
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Save to Vault Failed',
        message: err instanceof Error ? err.message : 'Unable to save exported clip to workspace vault.',
      });
    }
  };

  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Studio Header + Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <AudioWaveBadge className="w-10 h-10 shrink-0 hidden sm:block" />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
                Creative Motion Studio &amp; AI Auto-Clipper
              </h1>
              <Badge variant="outline" className="text-[10px] font-mono border-primary/40 text-primary">
                WebCodecs MIT • $0 Local Render
              </Badge>
            </div>
            <p className="text-xs text-muted font-mono mt-0.5">
              100ms VAD boundary clipping, Auto-Font Canvas burn-in, Subtitle Chasing &amp; WebCodecs mp4-muxer
            </p>
          </div>
        </div>

        <AnimatedTabs
          layoutId="creative-studio-tab"
          size="md"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            {
              id: 'clipper',
              label: (
                <>
                  <Scissors className="w-3.5 h-3.5" />
                  <span>AI Auto-Clipper (WebCodecs)</span>
                </>
              ),
            },
            {
              id: 'motion',
              label: (
                <>
                  <Clapperboard className="w-3.5 h-3.5" />
                  <span>3D Motion Generator</span>
                </>
              ),
            },
          ]}
        />
      </div>

      {/* =================================================================== */}
      {/* TAB 1: LOCAL AI AUTO-CLIPPER V2 + FFMPEG WASM                      */}
      {/* =================================================================== */}
      {activeTab === 'clipper' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">          <ClipperIngestPanel
            fileInputRef={fileInputRef}
            sourceFile={sourceFile}
            analysis={analysis}
            selectedClip={selectedClip}
            compileClipIds={compileClipIds}
            showTranscriptBox={showTranscriptBox}
            setShowTranscriptBox={setShowTranscriptBox}
            transcriptText={transcriptText}
            setTranscriptText={setTranscriptText}
            targetClipSec={targetClipSec}
            setTargetClipSec={setTargetClipSec}
            maxClips={maxClips}
            setMaxClips={setMaxClips}
            isAnalyzing={isAnalyzing}
            isGeneratingSample={isGeneratingSample}
            isClipping={isClipping}
            cropFocus={cropFocus}
            setCropFocus={setCropFocus}
            framingMode={framingMode}
            setFramingMode={setFramingMode}
            framingOptions={FRAMING_OPTIONS}
            handleLoadSourceVideo={handleLoadSourceVideo}
            handleGenerateLocalDemo={handleGenerateLocalDemo}
            handleSelectHighlight={handleSelectHighlight}
            handleCompileReel={handleCompileReel}
            toggleCompileClip={toggleCompileClip}
          />

          {/* Right Column: Auto-Font, Subtitle Chasing, Transitions & Exporter (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            <Card className="border-border overflow-hidden">
              <CardHeader className="pb-3 border-b border-border/60 flex flex-row flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-primary" />
                  <CardTitle className="text-sm font-semibold">
                    3. WebCodecs MIT Studio &amp; Subtitle Chasing
                  </CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFilterRecipe((v) => !v)}
                    className="gap-1.5 text-xs"
                  >
                    <Terminal className="w-3.5 h-3.5 text-primary" />
                    <span>{showFilterRecipe ? 'Hide Recipe' : 'WebCodecs Recipe'}</span>
                  </Button>
                  <Button
                    size="sm"
                    disabled={!sourceFile || isClipping}
                    onClick={handleRenderShort}
                    className="gap-1.5 text-xs"
                  >
                    {isClipping ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Scissors className="w-3.5 h-3.5" />
                    )}
                    <span>{isClipping ? 'Rendering...' : 'Render Short via WebCodecs (.mp4)'}</span>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="p-4 space-y-4">
                {showFilterRecipe && (
                  <div className="p-3 rounded-xl border border-primary/30 bg-background/90 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-primary">
                      <span>GENERATED WEBCODECS PIPELINE (CANVAS2D + MP4-MUXER MIT)</span>
                      <button
                        type="button"
                        onClick={handleCopyRecipe}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-elevated border border-border text-foreground hover:border-primary/50"
                      >
                        {copiedRecipe ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedRecipe ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <code className="block text-[10px] font-mono text-muted break-all leading-relaxed">
                      {liveRecipeCommand}
                    </code>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  {/* Source Video Player + Live Subtitle Chasing Stage + Trimmer */}
                  <div className="md:col-span-7 space-y-3">
                    <div className="aspect-video rounded-xl border border-border bg-[#05090B] flex items-center justify-center overflow-hidden relative">
                      {sourcePreviewUrl ? (
                        <video
                          ref={sourceVideoRef}
                          src={sourcePreviewUrl}
                          controls
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="text-xs font-mono text-muted text-center p-6">
                          Source video + Live WYSIWYG Subtitle Chasing preview renders here
                        </div>
                      )}

                      <SubtitleChasingPreview
                        cues={chasingCues}
                        currentTimeSec={previewClockSec}
                        clipDurationSec={activeClipDur}
                        fontPreset={resolvedFont}
                        chaseStyle={chaseStyle}
                        position={captionPos}
                        accentHex={accentHex}
                        fontSizeScale={fontSizeScale}
                        showSafeZone={showSafeZone}
                        transition={transition}
                      />
                    </div>

                    {/* Preview Scrub & Safe-Zone Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] font-mono text-muted">
                      <span className="flex items-center gap-1.5">
                        <Subtitles className="w-3.5 h-3.5 text-primary" />
                        <span>
                          Chase Clock: {previewClockSec.toFixed(1)}s / {activeClipDur.toFixed(1)}s ({resolvedFont.label})
                        </span>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowSafeZone((v) => !v)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border transition-colors ${
                            showSafeZone
                              ? 'border-primary/50 bg-primary/10 text-primary'
                              : 'border-border bg-surface-elevated text-muted'
                          }`}
                        >
                          <Shield className="w-3 h-3" />
                          <span>9:16 Safe Zone</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setBurnIntoVideo((v) => !v)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border transition-colors ${
                            burnIntoVideo
                              ? 'border-primary/50 bg-primary/10 text-primary'
                              : 'border-border bg-surface-elevated text-muted'
                          }`}
                        >
                          <span>{burnIntoVideo ? 'Burn-In: ON' : 'Burn-In: OFF'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Visual Audio Waveform with Active Clip Highlight */}
                    {analysis && (
                      <div className="p-3 rounded-xl border border-border bg-surface-elevated/60 space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono text-muted">
                          <span>100MS AUDIO ENVELOPE WAVEFORM</span>
                          <span>
                            Window: {trimStartSec.toFixed(1)}s → {trimEndSec.toFixed(1)}s (
                            {Math.max(0.5, trimEndSec - trimStartSec).toFixed(1)}s)
                          </span>
                        </div>
                        <div className="h-14 flex items-end gap-[2px]">
                          {analysis.waveform.map((amp, i) => {
                            const barTime = (i / analysis.waveform.length) * analysis.durationSec;
                            const inClip = barTime >= trimStartSec && barTime <= trimEndSec;
                            return (
                              <div
                                key={i}
                                onClick={() => {
                                  if (sourceVideoRef.current) sourceVideoRef.current.currentTime = barTime;
                                }}
                                title={`${barTime.toFixed(1)}s`}
                                className={`flex-1 rounded-t cursor-pointer transition-colors ${
                                  inClip ? 'bg-primary' : 'bg-muted/30 hover:bg-muted/60'
                                }`}
                                style={{ height: `${Math.max(12, Math.round(amp * 52))}px` }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Fine Trim Controls */}
                    {analysis && (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-mono text-muted block mb-1">
                            Start: {trimStartSec.toFixed(1)}s
                          </label>
                          <input
                            type="range"
                            min={0}
                            max={Math.max(0.5, analysis.durationSec - 1)}
                            step={0.2}
                            value={trimStartSec}
                            onChange={(e) => {
                              const nextStart = Number(e.target.value);
                              setTrimStartSec(nextStart);
                              if (trimEndSec <= nextStart + 1) {
                                setTrimEndSec(Math.min(analysis.durationSec, nextStart + 2));
                              }
                            }}
                            className="w-full accent-[#23C7AD]"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-mono text-muted block mb-1">
                            End: {trimEndSec.toFixed(1)}s
                          </label>
                          <input
                            type="range"
                            min={Math.min(analysis.durationSec, trimStartSec + 1)}
                            max={analysis.durationSec}
                            step={0.2}
                            value={trimEndSec}
                            onChange={(e) => setTrimEndSec(Number(e.target.value))}
                            className="w-full accent-[#23C7AD]"
                          />
                        </div>
                      </div>
                    )}

                    {/* Hook Caption Input */}
                    <div>
                      <label className="text-[11px] font-mono text-muted block mb-1">
                        Hook / Subtitle Chasing Copy
                      </label>
                      <Input
                        value={hookCaption}
                        onChange={(e) => setHookCaption(e.target.value)}
                        placeholder="Hook caption synced word-by-word across .ASS, .SRT & MP4 burn-in..."
                      />
                    </div>
                  </div>

                  {/* Rendered Output + Active Word Chasing Preview Card (5 cols) */}
                  <div className="md:col-span-5 space-y-3">
                    <div className="p-3 rounded-2xl border border-border bg-background flex flex-col items-center justify-center min-h-[290px] relative overflow-hidden">
                      {renderedShort ? (
                        <div className="relative flex flex-col items-center w-full">
                          <video
                            src={renderedShort.url}
                            controls
                            autoPlay
                            loop
                            className="max-h-[270px] w-auto rounded-xl border border-primary/30"
                          />
                          <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-mono">
                            <Badge variant="outline" className="border-primary/40 text-primary">
                              {resolvedFont.label}
                            </Badge>
                            <Badge variant="outline" className="border-border text-muted">
                              {renderedShort.subtitlesBurned ? `Burned ${chaseStyle}` : 'Clean Video'}
                            </Badge>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center space-y-3 p-3 w-full">
                          <Film className="w-7 h-7 text-primary/60 mx-auto" />
                          <div className="text-xs font-semibold text-foreground">
                            WebCodecs MIT Render Stage
                          </div>
                          <AnimeSignalGraphics bars={16} />
                          <div className="text-[11px] font-mono text-muted leading-relaxed">
                            Single Short or Multi-Moment Transition Reel renders cleanly on device with Canvas2D + mp4-muxer.
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Subtitle Export Formats (.mp4, .ass, .srt, .vtt, Schedule) */}
                    <div className="space-y-2">
                      {renderedShort && (
                        <div className="flex items-center justify-between text-[11px] font-mono text-primary">
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            MP4 Ready ({renderedShort.aspectRatio})
                          </span>
                          <span>{(renderedShort.sizeBytes / 1024 / 1024).toFixed(2)} MB</span>
                        </div>
                      )}
                      <div className="grid grid-cols-4 gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!renderedShort}
                          onClick={handleDownloadShort}
                          className="gap-1 text-[11px] px-1.5"
                        >
                          <Download className="w-3 h-3 shrink-0" />
                          <span>.mp4</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={chasingCues.length === 0}
                          onClick={handleDownloadAss}
                          className="gap-1 text-[11px] px-1.5"
                        >
                          <Download className="w-3 h-3 shrink-0" />
                          <span>.ass</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={chasingCues.length === 0}
                          onClick={handleDownloadSrt}
                          className="gap-1 text-[11px] px-1.5"
                        >
                          <Download className="w-3 h-3 shrink-0" />
                          <span>.srt</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={chasingCues.length === 0}
                          onClick={handleDownloadVtt}
                          className="gap-1 text-[11px] px-1.5"
                        >
                          <Download className="w-3 h-3 shrink-0" />
                          <span>.vtt</span>
                        </Button>
                      </div>
                      {renderedShort && (
                        <Button
                          size="sm"
                          onClick={() => handleSaveShortToVault(true)}
                          className="w-full gap-1.5 text-xs"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Save to Vault &amp; Open in Content Studio</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                <ClipperStylingGrid
                  fontId={fontId}
                  setFontId={setFontId}
                  resolvedFont={resolvedFont}
                  accentHex={accentHex}
                  setAccentHex={setAccentHex}
                  captionPos={captionPos}
                  setCaptionPos={setCaptionPos}
                  captionCase={captionCase}
                  setCaptionCase={setCaptionCase}
                  fontSizeScale={fontSizeScale}
                  setFontSizeScale={setFontSizeScale}
                  chaseStyle={chaseStyle}
                  setChaseStyle={setChaseStyle}
                  transition={transition}
                  setTransition={setTransition}
                  transitionDurationSec={transitionDurationSec}
                  setTransitionDurationSec={setTransitionDurationSec}
                  isClipping={isClipping}
                  renderProgress={renderProgress}
                  renderStage={renderStage}
                  ffmpegLogs={ffmpegLogs}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
      {activeTab === 'motion' && (
        <MotionGeneratorPanel
          uploadMedia={async (payload) => {
            if (isAuthenticated) {
              const res = await fetch(payload.url);
              const blob = await res.blob();
              const file = new File([blob], payload.filename, { type: payload.mimeType || 'image/png' });
              const created = await uploadFile(file);
              return { id: created.id, title: created.title || payload.title };
            }
            const created = uploadDemoMedia(payload);
            return { id: created.id, title: created.title };
          }}
          addToast={addToast}
          onOpenStudioWithMedia={(mediaId) => router.push(`/app/${currentWorkspace.slug}/studio?mediaId=${mediaId}`)}
        />
      )}
    </div>
  );
};
