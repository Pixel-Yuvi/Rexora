'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { httpCreativeProjectService, type CreativeProjectDto } from '@/adapters/http-api-adapter';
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
  validateVideoFileInput,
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
import { AudioWaveBadge, AnimeSignalGraphics, prefersReducedMotion, useAnimeStagger } from '@/lib/motion';
import {
  Film,
  Download,
  Send,
  Clapperboard,
  Scissors,
  Video,
  CheckCircle2,
  Shield,
  Terminal,
  Copy,
  Check,
  Subtitles,
  AudioWaveform,
  Bot,
  History,
  LayoutGrid,
  XCircle,
  RotateCcw,
  Save,
} from 'lucide-react';

type StudioTab = 'overview' | 'clipper' | 'voice' | 'motion' | 'ai' | 'history';
import { ClipperIngestPanel } from './ClipperIngestPanel';
import { ClipperStylingGrid } from './ClipperStylingGrid';
import { MotionGeneratorPanel } from './MotionGeneratorPanel';
import { VideoTimelineEditor, type TimelineSegment } from './VideoTimelineEditor';
import { VoiceStudioPanel } from './VoiceStudioPanel';
import { AiCreationPanel } from './AiCreationPanel';
import { CreativeOverviewPanel } from './CreativeOverviewPanel';
import { ExportHistoryPanel, type StudioExportHistoryItem } from './ExportHistoryPanel';
import type { ExportedAudioResult } from '@/services/voiceStudioAudio';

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
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<StudioTab>('clipper');

  const pageRef = useRef<HTMLDivElement>(null);
  const reducedMotionRef = useRef<HTMLDivElement>(null);
  useAnimeStagger(
    prefersReducedMotion() ? reducedMotionRef : pageRef,
    '[data-anime-stagger]',
    [activeTab],
  );

  useEffect(() => {
    const t = searchParams?.get('tab') as StudioTab | null;
    if (t && ['overview', 'clipper', 'voice', 'motion', 'ai', 'history'].includes(t)) {
      setActiveTab(t);
    }
  }, [searchParams]);

  // Shared Export History & Project Persistence State
  const [exportHistory, setExportHistory] = useState<StudioExportHistoryItem[]>([]);
  const [savedProjects, setSavedProjects] = useState<CreativeProjectDto[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | undefined>(undefined);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [voiceTeleprompterText, setVoiceTeleprompterText] = useState<string>('');

  const refreshProjects = useCallback(async () => {
    if (!isAuthenticated || !currentWorkspace?.id) {
      setSavedProjects([]);
      return;
    }
    try {
      const items = await httpCreativeProjectService.listProjects(currentWorkspace.id);
      setSavedProjects(items);
    } catch {
      // ignore initial project list errors cleanly
    }
  }, [isAuthenticated, currentWorkspace?.id]);

  useEffect(() => {
    void refreshProjects();
  }, [refreshProjects]);

  const committedVaultUrlsRef = useRef<Set<string>>(new Set());
  const exportHistoryUrlsRef = useRef<Set<string>>(new Set());

  const recordExportHistory = useCallback((item: StudioExportHistoryItem) => {
    exportHistoryUrlsRef.current.add(item.url);
    setExportHistory((prev) => {
      const next = [item, ...prev.filter((x) => x.id !== item.id)];
      if (next.length > 20) {
        const evicted = next.slice(20);
        for (const ev of evicted) {
          exportHistoryUrlsRef.current.delete(ev.url);
          if (!committedVaultUrlsRef.current.has(ev.url)) {
            URL.revokeObjectURL(ev.url);
          }
        }
        return next.slice(0, 20);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const histUrls = exportHistoryUrlsRef.current;
    const vaultUrls = committedVaultUrlsRef.current;
    return () => {
      histUrls.forEach((u) => {
        if (!vaultUrls.has(u)) {
          URL.revokeObjectURL(u);
        }
      });
      histUrls.clear();
    };
  }, []);

  // =========================================================================
  // TAB 1: LOCAL AI AUTO-CLIPPER V2 + TIMELINE + WEBCODECS MIT STATE
  // =========================================================================
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [ingestError, setIngestError] = useState<string | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [targetClipSec, setTargetClipSec] = useState<number>(15);
  const [maxClips, setMaxClips] = useState<number>(5);
  const [framingMode, setFramingMode] = useState<ClipFramingMode>('9x16-crop');
  const [cropFocus, setCropFocus] = useState<CropFocusBias>('center');
  const [resolutionScale, setResolutionScale] = useState<'720p' | '1080p'>('720p');
  const [transcriptText, setTranscriptText] = useState<string>('');
  const [showTranscriptBox, setShowTranscriptBox] = useState<boolean>(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingSample, setIsGeneratingSample] = useState(false);
  const [analysis, setAnalysis] = useState<VideoAnalysisResult | null>(null);
  const [selectedClip, setSelectedClip] = useState<DetectedHighlightClip | null>(null);
  const [compileClipIds, setCompileClipIds] = useState<string[]>([]);

  // Timeline segments with Undo / Redo stack
  const [timelineSegments, setTimelineSegments] = useState<TimelineSegment[]>([]);
  const [activeSegmentId, setActiveSegmentId] = useState<string | null>(null);
  const [undoStack, setUndoStack] = useState<TimelineSegment[][]>([]);
  const [redoStack, setRedoStack] = useState<TimelineSegment[][]>([]);
  const [timelinePlayheadSec, setTimelinePlayheadSec] = useState<number>(0);
  const [isSourcePlaying, setIsSourcePlaying] = useState<boolean>(false);
  const isPreviewingSelectionRef = useRef<boolean>(false);
  const [isPreviewingSelection, setIsPreviewingSelection] = useState<boolean>(false);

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
  const [renderError, setRenderError] = useState<string | null>(null);
  const [renderedShort, setRenderedShort] = useState<RenderedShortResult | null>(null);
  const [ffmpegLogs, setFfmpegLogs] = useState<string[]>([]);

  const sourceVideoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const analysisReqIdRef = useRef<number>(0);
  const renderAbortRef = useRef<AbortController | null>(null);

  const commitTimelineSegments = (next: TimelineSegment[]) => {
    setUndoStack((u) => [...u.slice(-14), timelineSegments]);
    setRedoStack([]);
    setTimelineSegments(next);
    setHasUnsavedChanges(true);
  };

  const handleUndoTimeline = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1]!;
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, timelineSegments]);
    setTimelineSegments(prev);
  };

  const handleRedoTimeline = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1]!;
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, timelineSegments]);
    setTimelineSegments(next);
  };

  const handleSeekTimeline = (sec: number) => {
    setTimelinePlayheadSec(sec);
    if (sourceVideoRef.current) {
      sourceVideoRef.current.currentTime = sec;
    }
  };

  const handleToggleSourcePlay = () => {
    const vid = sourceVideoRef.current;
    if (!vid) return;
    isPreviewingSelectionRef.current = false;
    setIsPreviewingSelection(false);
    if (vid.paused) {
      vid.play().catch(() => undefined);
      setIsSourcePlaying(true);
    } else {
      vid.pause();
      setIsSourcePlaying(false);
    }
  };

  const handleToggleSelectionPreview = () => {
    const vid = sourceVideoRef.current;
    if (!vid) return;
    if (isPreviewingSelectionRef.current && !vid.paused) {
      vid.pause();
      isPreviewingSelectionRef.current = false;
      setIsPreviewingSelection(false);
      setIsSourcePlaying(false);
      return;
    }
    const safeStart = Math.max(0, trimStartSec);
    vid.currentTime = safeStart;
    setTimelinePlayheadSec(safeStart);
    setPreviewClockSec(0);
    isPreviewingSelectionRef.current = true;
    setIsPreviewingSelection(true);
    vid
      .play()
      .then(() => setIsSourcePlaying(true))
      .catch(() => {
        isPreviewingSelectionRef.current = false;
        setIsPreviewingSelection(false);
        setIsSourcePlaying(false);
      });
  };

  const formatClipClock = (sec: number): string => {
    const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
    const m = Math.floor(safe / 60);
    const s = safe - m * 60;
    return `${String(m).padStart(2, '0')}:${s.toFixed(1).padStart(4, '0')}`;
  };

  const applyTrimBounds = (nextStartRaw: number, nextEndRaw: number) => {
    if (!analysis) return;
    const maxDur = analysis.durationSec;
    const nextStart = Math.max(0, Math.min(Math.max(0, maxDur - 0.2), Number(nextStartRaw.toFixed(2))));
    const nextEnd = Math.min(maxDur, Math.max(nextStart + 0.2, Number(nextEndRaw.toFixed(2))));
    setTrimStartSec(nextStart);
    setTrimEndSec(nextEnd);
    setPreviewClockSec(0);
    if (activeSegmentId) {
      setTimelineSegments((prev) =>
        prev.map((s) =>
          s.id === activeSegmentId ? { ...s, startSec: nextStart, endSec: nextEnd } : s,
        ),
      );
    }
  };

  const handleSelectTimelineSegment = (seg: TimelineSegment) => {
    setActiveSegmentId(seg.id);
    setTrimStartSec(seg.startSec);
    setTrimEndSec(seg.endSec);
    handleSeekTimeline(seg.startSec);
  };

  const handleSplitAtPlayhead = () => {
    const active = timelineSegments.find((s) => s.id === activeSegmentId) ?? timelineSegments[0];
    if (!active) return;
    const splitPt = Number(timelinePlayheadSec.toFixed(2));
    if (splitPt <= active.startSec + 0.5 || splitPt >= active.endSec - 0.5) {
      addToast({
        type: 'info',
        title: 'Move Playhead Inside Segment',
        message: 'Place playhead at least 0.5s inside the active segment bounds before splitting.',
      });
      return;
    }
    const left: TimelineSegment = { ...active, label: `${active.label} A`, endSec: splitPt };
    const right: TimelineSegment = {
      id: `${active.id}_split_${Date.now()}`,
      label: `${active.label} B`,
      startSec: splitPt,
      endSec: active.endSec,
    };
    const next: TimelineSegment[] = [];
    for (const s of timelineSegments) {
      if (s.id === active.id) next.push(left, right);
      else next.push(s);
    }
    commitTimelineSegments(next);
    setActiveSegmentId(right.id);
    setTrimStartSec(right.startSec);
    setTrimEndSec(right.endSec);
  };

  const handleDuplicateSegment = (id: string) => {
    const idx = timelineSegments.findIndex((s) => s.id === id);
    if (idx === -1) return;
    const src = timelineSegments[idx]!;
    const dup: TimelineSegment = {
      ...src,
      id: `${src.id}_dup_${Date.now()}`,
      label: `${src.label} Copy`,
    };
    const next = [...timelineSegments];
    next.splice(idx + 1, 0, dup);
    commitTimelineSegments(next);
    setActiveSegmentId(dup.id);
  };

  const handleMoveSegment = (id: string, dir: -1 | 1) => {
    const idx = timelineSegments.findIndex((s) => s.id === id);
    const targetIdx = idx + dir;
    if (idx < 0 || targetIdx < 0 || targetIdx >= timelineSegments.length) return;
    const next = [...timelineSegments];
    const [item] = next.splice(idx, 1);
    next.splice(targetIdx, 0, item!);
    commitTimelineSegments(next);
  };

  const handleDeleteSegment = (id: string) => {
    if (timelineSegments.length <= 1) return;
    const next = timelineSegments.filter((s) => s.id !== id);
    commitTimelineSegments(next);
    if (activeSegmentId === id && next[0]) {
      handleSelectTimelineSegment(next[0]);
    }
  };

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
    [fontId, selectedClip?.recommendedFontId],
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
        setPreviewClockSec((prev) =>
          prev + 0.1 >= activeClipDur ? 0 : Number((prev + 0.1).toFixed(2)),
        );
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [activeTab, chaseStyle, activeClipDur, trimStartSec]);

  const chasingCues = useMemo(() => {
    const startIdx = analysis
      ? Math.max(
          0,
          Math.floor(
            (trimStartSec / Math.max(1, analysis.durationSec)) * analysis.envelope100ms.length,
          ),
        )
      : 0;
    const endIdx = analysis
      ? Math.min(
          analysis.envelope100ms.length,
          Math.max(
            startIdx + 5,
            Math.ceil(
              (trimEndSec / Math.max(1, analysis.durationSec)) * analysis.envelope100ms.length,
            ),
          ),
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
  }, [
    analysis,
    trimStartSec,
    trimEndSec,
    activeClipDur,
    hookCaption,
    selectedClip?.hookCaption,
    chaseStyle,
    captionCase,
  ]);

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
    [
      trimStartSec,
      trimEndSec,
      framingMode,
      cropFocus,
      transition,
      fontId,
      chaseStyle,
      burnIntoVideo,
      compileClipIds.length,
    ],
  );

  const handleAddQueuedFiles = (files: File[]) => {
    setQueuedFiles((prev) => {
      const merged = [...prev];
      for (const f of files) {
        if (!merged.some((x) => x.name === f.name && x.size === f.size)) merged.push(f);
      }
      return merged;
    });
    if (files[0]) {
      void handleLoadSourceVideo(files[0]);
    }
  };

  const handleLoadSourceVideo = async (
    file: File,
    clipLen = targetClipSec,
    clipCap = maxClips,
    scriptOverride = transcriptText,
  ) => {
    const reqId = ++analysisReqIdRef.current;
    setIngestError(null);
    setRenderError(null);
    try {
      validateVideoFileInput(file);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unsupported video file';
      setIngestError(msg);
      addToast({ type: 'error', title: 'Unsupported Video Format', message: msg });
      return;
    }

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
      const initialSegments: TimelineSegment[] = result.clips.map((c) => ({
        id: c.id,
        label: c.label,
        startSec: c.startSec,
        endSec: c.endSec,
      }));
      setTimelineSegments(initialSegments);
      setUndoStack([]);
      setRedoStack([]);
      if (top) {
        setActiveSegmentId(top.id);
        setTrimStartSec(top.startSec);
        setTrimEndSec(top.endSec);
        setTimelinePlayheadSec(top.startSec);
        setHookCaption(top.hookCaption);
        setHasUnsavedChanges(true);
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
      const msg = err instanceof Error ? err.message : 'Unable to decode local video file';
      safeRevokeUrl(sourcePreviewUrl);
      setSourceFile(null);
      setSourcePreviewUrl(null);
      setAnalysis(null);
      setSelectedClip(null);
      setTimelineSegments([]);
      setIngestError(msg);
      addToast({
        type: 'error',
        title: 'Video Scan Failed',
        message: msg,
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
    renderAbortRef.current?.abort();
    const controller = new AbortController();
    renderAbortRef.current = controller;

    setIsClipping(true);
    setRenderError(null);
    setRenderProgress(4);
    setRenderStage('Initializing MIT WebCodecs + mp4-muxer pipeline...');
    setFfmpegLogs([]);

    try {
      const out = await renderShortWithWebCodecs({
        file: sourceFile,
        startSec: trimStartSec,
        endSec: trimEndSec,
        framing: framingMode,
        cropFocus,
        transition,
        transitionDurationSec,
        resolutionScale,
        hasAudio: analysis?.hasAudio ?? true,
        signal: controller.signal,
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
      recordExportHistory({
        id: `exp_clip_${Date.now()}`,
        source: 'clipper',
        title: selectedClip?.suggestedTitle || sourceFile.name,
        filename: out.filename,
        mimeType: 'video/mp4',
        sizeBytes: out.sizeBytes,
        durationSec: out.durationSec,
        aspectRatio: out.aspectRatio,
        width: out.width,
        height: out.height,
        url: out.url,
        createdAt: new Date().toISOString(),
      });
      addToast({
        type: 'success',
        title: out.subtitlesBurned
          ? 'MP4 + Subtitle Chasing Rendered'
          : 'MP4 Short Rendered Locally',
        message: `WebCodecs encoded ${out.durationSec.toFixed(1)}s (${(out.sizeBytes / 1024 / 1024).toFixed(2)} MB) with ${resolvedFont.label}.`,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setRenderStage('Export cancelled by user');
        addToast({
          type: 'info',
          title: 'Render Cancelled',
          message: 'Local WebCodecs encode stopped cleanly.',
        });
      } else {
        const msg =
          err instanceof Error
            ? err.message
            : typeof err === 'string' && err.trim()
              ? err
              : 'Local WebCodecs execution error';
        setRenderError(msg);
        setFfmpegLogs((prev) => [...prev.slice(-5), `ERROR: ${msg}`]);
        addToast({
          type: 'error',
          title: 'WebCodecs Render Failed',
          message: msg,
        });
      }
    } finally {
      if (renderAbortRef.current === controller) renderAbortRef.current = null;
      setIsClipping(false);
    }
  };

  const handleCancelRender = () => {
    renderAbortRef.current?.abort();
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

    renderAbortRef.current?.abort();
    const controller = new AbortController();
    renderAbortRef.current = controller;

    setIsClipping(true);
    setRenderError(null);
    setRenderProgress(4);
    setRenderStage(`Compiling ${chosen.length} moments with ${transition} transition...`);
    setFfmpegLogs([]);

    try {
      const totalReelDur = Math.max(
        1.2,
        chosen.reduce((acc, c) => acc + c.durationSec, 0),
      );
      const reelCues = buildChasingCaptionCues({
        durationSec: totalReelDur,
        scriptText: chosen
          .map((c) =>
            c.id === selectedClip?.id && hookCaption.trim() ? hookCaption.trim() : c.hookCaption,
          )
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
        resolutionScale,
        hasAudio: analysis.hasAudio,
        signal: controller.signal,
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
      recordExportHistory({
        id: `exp_reel_${Date.now()}`,
        source: 'clipper',
        title: `${chosen.length}-Clip Transition Reel (${out.aspectRatio})`,
        filename: out.filename,
        mimeType: 'video/mp4',
        sizeBytes: out.sizeBytes,
        durationSec: out.durationSec,
        aspectRatio: out.aspectRatio,
        width: out.width,
        height: out.height,
        url: out.url,
        createdAt: new Date().toISOString(),
      });
      addToast({
        type: 'success',
        title: `${chosen.length}-Clip Transition Reel Ready`,
        message: `Stitched with ${transition} transition + ${resolvedFont.label} locally (${(out.sizeBytes / 1024 / 1024).toFixed(2)} MB).`,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setRenderStage('Reel compilation cancelled');
        addToast({
          type: 'info',
          title: 'Render Cancelled',
          message: 'Transition reel compilation cancelled cleanly.',
        });
      } else {
        const msg =
          err instanceof Error
            ? err.message
            : typeof err === 'string' && err.trim()
              ? err
              : 'Local WebCodecs compilation error';
        setRenderError(msg);
        setFfmpegLogs((prev) => [...prev.slice(-5), `ERROR: ${msg}`]);
        addToast({
          type: 'error',
          title: 'Transition Reel Failed',
          message: msg,
        });
      }
    } finally {
      if (renderAbortRef.current === controller) renderAbortRef.current = null;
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
    triggerTextDownload(
      srtContent,
      `${selectedClip?.id || 'rexora_clip'}.srt`,
      'Subtitles Exported (.srt)',
    );
  };

  const handleDownloadAss = () => {
    const assText = generateAssKaraokeSubtitles({
      cues: chasingCues,
      width: framingMode === '16x9' ? 1280 : 720,
      height:
        framingMode === '16x9'
          ? 720
          : framingMode === '1x1'
            ? 720
            : framingMode === '4x5'
              ? 900
              : 1280,
      fontPreset: resolvedFont,
      chaseStyle: chaseStyle === 'off' ? 'sweep' : chaseStyle,
      position: captionPos,
      accentHex,
      fontSizeScale,
    });
    triggerTextDownload(
      assText,
      `${selectedClip?.id || 'rexora_clip'}_karaoke.ass`,
      'Karaoke ASS Exported (.ass)',
    );
  };

  const handleDownloadVtt = () => {
    const vttText = generateClipVttSubtitles(chasingCues);
    triggerTextDownload(
      vttText,
      `${selectedClip?.id || 'rexora_clip'}.vtt`,
      'WebVTT Exported (.vtt)',
    );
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

  const saveProjectSnapshot = async (lastExportMediaId?: string) => {
    const projectTitle =
      selectedClip?.suggestedTitle ||
      sourceFile?.name.replace(/\.[^.]+$/, '') ||
      'Rexora Creative Project';
    const snapshot = {
      framingMode,
      cropFocus,
      resolutionScale,
      trimStartSec,
      trimEndSec,
      hookCaption,
      transcriptText,
      timelineSegments,
      fontId,
      chaseStyle,
      captionPos,
      captionCase,
      accentHex,
      transition,
      voiceTeleprompterText,
    };
    const mode: 'clipper' | 'voice' | 'motion' =
      activeTab === 'voice' ? 'voice' : activeTab === 'motion' ? 'motion' : 'clipper';

    if (!isAuthenticated || !currentWorkspace?.id) {
      setHasUnsavedChanges(false);
      addToast({
        type: 'info',
        title: 'Sandbox Snapshot Updated',
        message: 'Saved in browser session state. Sign in to persist projects to Supabase.',
      });
      return;
    }

    try {
      const saved = await httpCreativeProjectService.saveProject(currentWorkspace.id, {
        id: activeProjectId,
        title: projectTitle,
        mode,
        projectState: snapshot,
        lastExportMediaId,
      });
      setActiveProjectId(saved.id);
      setHasUnsavedChanges(false);
      await refreshProjects();
      addToast({
        type: 'success',
        title: 'Project Saved to Workspace',
        message: `"${saved.title}" persisted cleanly.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Project Save Failed',
        message: err instanceof Error ? err.message : 'Unable to save workspace creative project.',
      });
    }
  };

  const handleLoadSavedProject = (proj: CreativeProjectDto) => {
    const st = (proj.projectState || {}) as Record<string, unknown>;
    setActiveProjectId(proj.id);
    if (typeof st.framingMode === 'string') setFramingMode(st.framingMode as ClipFramingMode);
    if (typeof st.cropFocus === 'string') setCropFocus(st.cropFocus as CropFocusBias);
    if (st.resolutionScale === '720p' || st.resolutionScale === '1080p')
      setResolutionScale(st.resolutionScale);
    if (typeof st.fontId === 'string') setFontId(st.fontId as CaptionFontId);
    if (typeof st.chaseStyle === 'string') setChaseStyle(st.chaseStyle as SubtitleChaseStyle);
    if (typeof st.captionPos === 'string') setCaptionPos(st.captionPos as CaptionPosition);
    if (typeof st.captionCase === 'string') setCaptionCase(st.captionCase as CaptionCase);
    if (typeof st.accentHex === 'string') setAccentHex(st.accentHex);
    if (typeof st.transition === 'string') setTransition(st.transition as TransitionStyle);
    if (typeof st.hookCaption === 'string') setHookCaption(st.hookCaption);
    if (typeof st.transcriptText === 'string') setTranscriptText(st.transcriptText);
    if (typeof st.trimStartSec === 'number') setTrimStartSec(st.trimStartSec);
    if (typeof st.trimEndSec === 'number') setTrimEndSec(st.trimEndSec);
    if (typeof st.voiceTeleprompterText === 'string')
      setVoiceTeleprompterText(st.voiceTeleprompterText);
    if (Array.isArray(st.timelineSegments))
      setTimelineSegments(st.timelineSegments as TimelineSegment[]);
    setActiveTab(proj.mode === 'voice' ? 'voice' : proj.mode === 'motion' ? 'motion' : 'clipper');
    setHasUnsavedChanges(false);
    addToast({
      type: 'success',
      title: 'Project Restored',
      message: `Loaded "${proj.title}" parameters.`,
    });
  };

  const handleDeleteSavedProject = async (projectId: string) => {
    if (!isAuthenticated || !currentWorkspace?.id) return;
    try {
      await httpCreativeProjectService.deleteProject(projectId, currentWorkspace.id);
      if (activeProjectId === projectId) setActiveProjectId(undefined);
      await refreshProjects();
      addToast({
        type: 'info',
        title: 'Project Deleted',
        message: 'Removed saved creative project.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err instanceof Error ? err.message : 'Unable to delete saved project.',
      });
    }
  };

  const handleSaveAudioToVault = async (
    exported: ExportedAudioResult,
    title: string,
    openInComposer: boolean,
  ) => {
    try {
      let createdId: string;
      if (isAuthenticated) {
        const file = new File([exported.blob], exported.filename, { type: exported.mimeType });
        const created = await uploadFile(file);
        createdId = created.id;
      } else {
        committedVaultUrlsRef.current.add(exported.url);
        const created = uploadDemoMedia({
          title,
          filename: exported.filename,
          fileType: 'audio',
          mimeType: exported.mimeType,
          sizeBytes: exported.sizeBytes,
          width: 0,
          height: 0,
          aspectRatio: '16:9',
          durationSeconds: exported.durationSec,
          url: exported.url,
          tags: ['voice-studio', exported.format, 'local-audio'],
        });
        createdId = created.id;
      }
      addToast({
        type: 'success',
        title: 'Audio Saved to Media Library',
        message: `"${title}" stored cleanly in workspace vault.`,
      });
      if (openInComposer) {
        router.push(`/app/${currentWorkspace.slug}/studio?mediaId=${createdId}`);
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Audio Save Failed',
        message: err instanceof Error ? err.message : 'Unable to upload audio export.',
      });
    }
  };

  const handleSaveHistoryItemToVault = async (
    item: StudioExportHistoryItem,
    openInComposer: boolean,
  ) => {
    try {
      let createdId: string;
      if (isAuthenticated) {
        const res = await fetch(item.url);
        const blob = await res.blob();
        const file = new File([blob], item.filename, { type: item.mimeType });
        const created = await uploadFile(file);
        createdId = created.id;
      } else {
        committedVaultUrlsRef.current.add(item.url);
        const fileType = item.mimeType.startsWith('audio/')
          ? 'audio'
          : item.mimeType.startsWith('video/')
            ? 'video'
            : 'image';
        const created = uploadDemoMedia({
          title: item.title,
          filename: item.filename,
          fileType,
          mimeType: item.mimeType,
          sizeBytes: item.sizeBytes,
          width: item.width ?? 1080,
          height: item.height ?? 1920,
          durationSeconds: item.durationSec,
          aspectRatio: (item.aspectRatio as '16:9' | '9:16' | '1:1' | '4:5') || '9:16',
          url: item.url,
          tags: ['creative-studio', item.source],
        });
        createdId = created.id;
      }
      addToast({
        type: 'success',
        title: 'Saved to Media Library',
        message: `"${item.title}" added to workspace Media Vault.`,
      });
      if (openInComposer) {
        router.push(`/app/${currentWorkspace.slug}/studio?mediaId=${createdId}`);
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Upload Failed',
        message: err instanceof Error ? err.message : 'Unable to save export to Media Vault.',
      });
    }
  };

  const handleSaveShortToVault = async (openInComposer: boolean) => {
    if (!renderedShort) return;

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
        committedVaultUrlsRef.current.add(renderedShort.url);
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
        message:
          err instanceof Error ? err.message : 'Unable to save exported clip to workspace vault.',
      });
    }
  };

  // =========================================================================
  return (
    <div ref={pageRef} className="space-y-7">
      {/* Studio Header + Calm Mode Switcher */}
      <div data-anime-stagger className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-3">
            <AudioWaveBadge className="mt-0.5 hidden h-9 w-9 shrink-0 sm:block" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
                  Creative studio
                </h1>
                <span className="text-xs text-muted">On-device · WebCodecs</span>
                {hasUnsavedChanges && (
                  <Badge
                    variant="warning"
                    className="text-[11px]"
                  >
                    Unsaved changes
                  </Badge>
                )}
              </div>
              <p className="mt-1 text-[13px] text-muted">
                Trim video locally, record voiceovers, build motion layouts, and draft hooks — media
                stays on your device until you save to Media library
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void saveProjectSnapshot()}
            className="shrink-0 gap-1.5 self-start sm:self-auto"
          >
            <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Save project</span>
          </Button>
        </div>

        <div className="overflow-x-auto pb-1">
          <AnimatedTabs
            size="sm"
            value={activeTab}
            onChange={setActiveTab}
            className="whitespace-nowrap"
            options={[
              {
                id: 'overview',
                label: (
                  <>
                    <LayoutGrid className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                    <span>Overview</span>
                  </>
                ),
              },
              {
                id: 'clipper',
                label: (
                  <>
                    <Scissors className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                    <span>Video clipper</span>
                  </>
                ),
              },
              {
                id: 'voice',
                label: (
                  <>
                    <AudioWaveform className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                    <span>Voice studio</span>
                  </>
                ),
              },
              {
                id: 'motion',
                label: (
                  <>
                    <Clapperboard className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                    <span>Motion</span>
                  </>
                ),
              },
              {
                id: 'ai',
                label: (
                  <>
                    <Bot className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                    <span>AI creation</span>
                  </>
                ),
              },
              {
                id: 'history',
                label: (
                  <>
                    <History className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                    <span>Exports ({exportHistory.length})</span>
                  </>
                ),
              },
            ]}
          />
        </div>
      </div>

      {activeTab === 'overview' && (
        <div data-anime-stagger>
          <CreativeOverviewPanel
            onNavigate={setActiveTab}
            exportCount={exportHistory.length}
            savedProjects={savedProjects}
            isAuthenticated={isAuthenticated}
          />
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 1: LOCAL AI AUTO-CLIPPER V2 + TIMELINE + WEBCODECS MIT         */}
      {/* =================================================================== */}
      {activeTab === 'clipper' && (
        <div data-anime-stagger className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <ClipperIngestPanel
            fileInputRef={fileInputRef}
            sourceFile={sourceFile}
            queuedFiles={queuedFiles}
            ingestError={ingestError}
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
            handleAddQueuedFiles={handleAddQueuedFiles}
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
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Export resolution scale"
                    value={resolutionScale}
                    onChange={(e) => setResolutionScale(e.target.value as '720p' | '1080p')}
                    className="px-2 py-1.5 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground"
                  >
                    <option value="720p">720p Fast</option>
                    <option value="1080p">1080p HD</option>
                  </select>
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
                  {isClipping ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={handleCancelRender}
                      className="gap-1.5 text-xs"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel Render</span>
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      disabled={!sourceFile || isClipping}
                      onClick={handleRenderShort}
                      className="gap-1.5 text-xs"
                    >
                      <Scissors className="w-3.5 h-3.5" />
                      <span>Render Short via WebCodecs (.mp4)</span>
                    </Button>
                  )}
                </div>
              </CardHeader>

              <CardContent className="p-4 space-y-4">
                {renderError && (
                  <div
                    role="alert"
                    className="p-2.5 rounded-xl border border-danger/40 bg-danger/10 text-xs text-danger flex items-center justify-between gap-2"
                  >
                    <span>{renderError}</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleRenderShort}
                      className="gap-1 text-xs"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Retry</span>
                    </Button>
                  </div>
                )}

                {showFilterRecipe && (
                  <div className="p-3 rounded-xl border border-primary/30 bg-background/90 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-primary">
                      <span>GENERATED WEBCODECS PIPELINE (CANVAS2D + MP4-MUXER MIT)</span>
                      <button
                        type="button"
                        onClick={handleCopyRecipe}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-elevated border border-border text-foreground hover:border-primary/50"
                      >
                        {copiedRecipe ? (
                          <Check className="w-3 h-3 text-primary" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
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
                          onTimeUpdate={() => {
                            const vid = sourceVideoRef.current;
                            if (!vid) return;
                            const t = vid.currentTime;
                            setTimelinePlayheadSec(t);
                            if (isPreviewingSelectionRef.current && t >= trimEndSec - 0.04) {
                              vid.pause();
                              vid.currentTime = Math.min(vid.duration || trimEndSec, trimEndSec);
                              isPreviewingSelectionRef.current = false;
                              setIsPreviewingSelection(false);
                              setIsSourcePlaying(false);
                            }
                          }}
                          onPlay={() => setIsSourcePlaying(true)}
                          onPause={() => {
                            setIsSourcePlaying(false);
                            isPreviewingSelectionRef.current = false;
                            setIsPreviewingSelection(false);
                          }}
                          onEnded={() => {
                            setIsSourcePlaying(false);
                            isPreviewingSelectionRef.current = false;
                            setIsPreviewingSelection(false);
                          }}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-2 p-6 pb-28 text-center">
                          <span className="text-xs font-medium text-foreground/85">
                            Import a video to preview live
                          </span>
                          <span className="max-w-[200px] text-[11px] leading-relaxed text-muted">
                            MP4, MOV, or WebM — trimmed locally inside your browser
                          </span>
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
                          Chase Clock: {previewClockSec.toFixed(1)}s / {activeClipDur.toFixed(1)}s (
                          {resolvedFont.label})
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

                    {/* Interactive Zoomable Timeline, Playhead, Split/Dup/Reorder & Metadata */}
                    {analysis && (
                      <VideoTimelineEditor
                        durationSec={analysis.durationSec}
                        playheadSec={timelinePlayheadSec}
                        isPlaying={isSourcePlaying}
                        waveform={analysis.waveform}
                        segments={timelineSegments}
                        activeSegmentId={activeSegmentId}
                        trimStartSec={trimStartSec}
                        trimEndSec={trimEndSec}
                        canUndo={undoStack.length > 0}
                        canRedo={redoStack.length > 0}
                        metadata={{
                          fileName: analysis.fileName,
                          width: analysis.width,
                          height: analysis.height,
                          sizeBytes: analysis.sizeBytes,
                          hasAudio: analysis.hasAudio,
                          audioChannels: analysis.audioChannels,
                          sampleRate: analysis.sampleRate,
                        }}
                        onSeek={handleSeekTimeline}
                        onTogglePlay={handleToggleSourcePlay}
                        onSelectSegment={handleSelectTimelineSegment}
                        onSplitAtPlayhead={handleSplitAtPlayhead}
                        onDuplicateSegment={handleDuplicateSegment}
                        onMoveSegment={handleMoveSegment}
                        onDeleteSegment={handleDeleteSegment}
                        onUndo={handleUndoTimeline}
                        onRedo={handleRedoTimeline}
                      />
                    )}

                    {/* Fine Trim Controls (Sliders + Exact Seconds + Selection Preview) */}
                    {analysis && (
                      <div className="space-y-3 rounded-xl border border-border bg-surface-elevated/40 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                          <span className="text-muted">
                            Selection: <strong className="text-foreground">{formatClipClock(trimStartSec)}</strong>
                            {' → '}
                            <strong className="text-foreground">{formatClipClock(trimEndSec)}</strong>
                            {' '}
                            <span className="text-primary">
                              ({Math.max(0.2, trimEndSec - trimStartSec).toFixed(1)}s)
                            </span>
                          </span>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={handleToggleSelectionPreview}
                            className="h-7 px-2.5 text-[11px] font-mono"
                          >
                            {isPreviewingSelection ? 'Stop Selection Preview' : 'Preview Selection'}
                          </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label htmlFor="clip-trim-start" className="text-[11px] font-mono text-muted">
                                Start (s)
                              </label>
                              <input
                                id="clip-trim-start"
                                type="number"
                                min={0}
                                max={Math.max(0, Number((analysis.durationSec - 0.2).toFixed(2)))}
                                step={0.1}
                                value={trimStartSec}
                                onChange={(e) => {
                                  const v = Number(e.target.value);
                                  if (Number.isFinite(v)) applyTrimBounds(v, trimEndSec);
                                }}
                                className="w-20 rounded border border-border bg-background px-2 py-0.5 text-right text-[11px] font-mono text-foreground"
                              />
                            </div>
                            <input
                              type="range"
                              aria-label="Clip start time slider"
                              min={0}
                              max={Math.max(0.2, analysis.durationSec - 0.2)}
                              step={0.1}
                              value={trimStartSec}
                              onChange={(e) => applyTrimBounds(Number(e.target.value), trimEndSec)}
                              className="w-full accent-[#23C7AD]"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label htmlFor="clip-trim-end" className="text-[11px] font-mono text-muted">
                                End (s)
                              </label>
                              <input
                                id="clip-trim-end"
                                type="number"
                                min={Math.min(analysis.durationSec, Number((trimStartSec + 0.2).toFixed(2)))}
                                max={analysis.durationSec}
                                step={0.1}
                                value={trimEndSec}
                                onChange={(e) => {
                                  const v = Number(e.target.value);
                                  if (Number.isFinite(v)) applyTrimBounds(trimStartSec, v);
                                }}
                                className="w-20 rounded border border-border bg-background px-2 py-0.5 text-right text-[11px] font-mono text-foreground"
                              />
                            </div>
                            <input
                              type="range"
                              aria-label="Clip end time slider"
                              min={Math.min(analysis.durationSec, trimStartSec + 0.2)}
                              max={analysis.durationSec}
                              step={0.1}
                              value={trimEndSec}
                              onChange={(e) => applyTrimBounds(trimStartSec, Number(e.target.value))}
                              className="w-full accent-[#23C7AD]"
                            />
                          </div>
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
                            muted
                            playsInline
                            loop
                            className="max-h-[270px] w-auto rounded-xl border border-primary/30"
                          />
                          <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-mono">
                            <Badge variant="outline" className="border-primary/40 text-primary">
                              {renderedShort.width}×{renderedShort.height} • {renderedShort.durationSec.toFixed(1)}s
                            </Badge>
                            {renderedShort.codec && (
                              <Badge variant="outline" className="border-border text-muted">
                                {renderedShort.codec}
                              </Badge>
                            )}
                            <Badge variant="outline" className="border-border text-muted">
                              {renderedShort.audioIncluded ? 'Audio: AAC' : 'Video Only'}
                            </Badge>
                            <Badge variant="outline" className="border-border text-muted">
                              {renderedShort.subtitlesBurned
                                ? `Burned ${chaseStyle}`
                                : 'Clean Video'}
                            </Badge>
                          </div>
                          {!renderedShort.audioIncluded && renderedShort.audioNote && (
                            <p className="mt-1.5 text-center text-[10px] font-mono text-muted">
                              {renderedShort.audioNote}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="text-center space-y-3 p-3 w-full">
                          <Film className="w-7 h-7 text-primary/60 mx-auto" />
                          <div className="text-xs font-semibold text-foreground">
                            WebCodecs MIT Render Stage
                          </div>
                          <AnimeSignalGraphics bars={16} />
                          <div className="text-[11px] font-mono text-muted leading-relaxed">
                            Single Short or Multi-Moment Transition Reel renders cleanly on device
                            with Canvas2D + mp4-muxer.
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
      {activeTab === 'voice' && (
        <div data-anime-stagger>
          <VoiceStudioPanel
            scriptPromptText={voiceTeleprompterText || hookCaption}
            onSaveAudioToVault={handleSaveAudioToVault}
            onRecordExportHistory={recordExportHistory}
            addToast={addToast}
          />
        </div>
      )}
      {activeTab === 'motion' && (
        <div data-anime-stagger>
          <MotionGeneratorPanel
            uploadMedia={async (payload) => {
              if (isAuthenticated) {
                const res = await fetch(payload.url);
                const blob = await res.blob();
                const file = new File([blob], payload.filename, {
                  type: payload.mimeType || 'image/png',
                });
                const created = await uploadFile(file);
                return { id: created.id, title: created.title || payload.title };
              }
              const created = uploadDemoMedia(payload);
              return { id: created.id, title: created.title };
            }}
            addToast={addToast}
            onOpenStudioWithMedia={(mediaId) =>
              router.push(`/app/${currentWorkspace.slug}/studio?mediaId=${mediaId}`)
            }
            onRecordExportHistory={recordExportHistory}
          />
        </div>
      )}
      {activeTab === 'ai' && (
        <div data-anime-stagger>
          <AiCreationPanel
            workspaceId={currentWorkspace.id}
            isAuthenticated={isAuthenticated}
            initialText={transcriptText || hookCaption}
            onApplyToClipperCaptions={(text) => {
              setTranscriptText(text);
              setHookCaption(text.split(/\r?\n/)[0]?.slice(0, 120) || text.slice(0, 120));
              setActiveTab('clipper');
              addToast({
                type: 'success',
                title: 'Sent to Clipper',
                message: 'Script applied to subtitle chasing.',
              });
            }}
            onSendToVoiceTeleprompter={(text) => {
              setVoiceTeleprompterText(text);
              setActiveTab('voice');
              addToast({
                type: 'success',
                title: 'Sent to Voice Studio',
                message: 'Script loaded into Voice Studio teleprompter.',
              });
            }}
            addToast={addToast}
          />
        </div>
      )}
      {activeTab === 'history' && (
        <div data-anime-stagger>
          <ExportHistoryPanel
            exportsList={exportHistory}
            savedProjects={savedProjects}
            isAuthenticated={isAuthenticated}
            hasUnsavedLocalChanges={hasUnsavedChanges}
            onSaveProjectSnapshot={saveProjectSnapshot}
            onLoadProject={handleLoadSavedProject}
            onDeleteProject={handleDeleteSavedProject}
            onSaveExportToVault={handleSaveHistoryItemToVault}
          />
        </div>
      )}
    </div>
  );
};
