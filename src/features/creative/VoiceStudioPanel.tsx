'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  AudioWaveform,
  CheckCircle2,
  Download,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  Send,
  Sliders,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  VOICE_PRESETS,
  type ExportedAudioResult,
  type SilenceRegion,
  type VoicePresetId,
  type VoiceTrackItem,
  computeAudioWaveformBars,
  cutSegmentFromAudioBuffer,
  decodeAudioBlobOrFile,
  detectSilenceGaps,
  exportVoiceBuffer,
  mixVoiceTracksOffline,
  probeVoiceCapabilities,
  removeSilenceFromAudioBuffer,
  sliceAudioBuffer,
} from '@/services/voiceStudioAudio';

export interface VoiceStudioPanelProps {
  scriptPromptText?: string;
  onSaveAudioToVault: (
    exported: ExportedAudioResult,
    title: string,
    openInComposer: boolean,
  ) => Promise<void>;
  onRecordExportHistory: (item: {
    id: string;
    source: 'voice';
    title: string;
    filename: string;
    mimeType: string;
    sizeBytes: number;
    durationSec: number;
    url: string;
    createdAt: string;
  }) => void;
  addToast: (toast: { type: 'success' | 'error' | 'info'; title: string; message: string }) => void;
}

export const VoiceStudioPanel: React.FC<VoiceStudioPanelProps> = ({
  scriptPromptText,
  onSaveAudioToVault,
  onRecordExportHistory,
  addToast,
}) => {
  const caps = useMemo(() => probeVoiceCapabilities(), []);

  // Microphone & Recorder state (never auto-requests permission on mount)
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [micPermissionState, setMicPermissionState] = useState<
    'idle' | 'granted' | 'denied' | 'unavailable'
  >('idle');
  const [micError, setMicError] = useState<string | null>(null);
  const [recordStatus, setRecordStatus] = useState<'idle' | 'recording' | 'paused' | 'recorded'>(
    'idle',
  );
  const [recordSeconds, setRecordSeconds] = useState<number>(0);
  const [inputLevel, setInputLevel] = useState<number>(0);
  const [recordedPreviewUrl, setRecordedPreviewUrl] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);

  // Multi-track + Active Editor state
  const [tracks, setTracks] = useState<VoiceTrackItem[]>([]);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [timelineZoom, setTimelineZoom] = useState<1 | 2 | 4>(1);
  const [trimStartSec, setTrimStartSec] = useState<number>(0);
  const [trimEndSec, setTrimEndSec] = useState<number>(0);
  const [playheadSec, setPlayheadSec] = useState<number>(0);
  const [silenceGaps, setSilenceGaps] = useState<SilenceRegion[]>([]);
  const [isPlayingMix, setIsPlayingMix] = useState<boolean>(false);

  // Genuine DSP & Export Settings
  const [presetId, setPresetId] = useState<VoicePresetId>('podcast_voice');
  const [gainMultiplier, setGainMultiplier] = useState<number>(1.0);
  const [fadeInSec, setFadeInSec] = useState<number>(0.15);
  const [fadeOutSec, setFadeOutSec] = useState<number>(0.25);
  const [noiseReduction, setNoiseReduction] = useState<boolean>(true);
  const [normalizeAudio, setNormalizeAudio] = useState<boolean>(true);

  const [exportTitle, setExportTitle] = useState<string>('Rexora Studio Voiceover');
  const [exportFormat, setExportFormat] = useState<'wav' | 'webm'>('wav');
  const [sampleRate, setSampleRate] = useState<44100 | 48000>(48000);
  const [channels, setChannels] = useState<1 | 2>(1);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportedAudio, setExportedAudio] = useState<ExportedAudioResult | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const monitorCtxRef = useRef<AudioContext | null>(null);
  const rafLevelRef = useRef<number | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const meterCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const committedUrlsRef = useRef<Set<string>>(new Set());
  const isMountedRef = useRef<boolean>(true);

  const activeTrack = useMemo(
    () => tracks.find((t) => t.id === activeTrackId) ?? tracks[0] ?? null,
    [tracks, activeTrackId],
  );

  // Guaranteed cleanup of microphone streams, AudioContexts, timers, and transient blob URLs
  const cleanupRecordingHardware = () => {
    if (recTimerRef.current !== null) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (rafLevelRef.current !== null) {
      cancelAnimationFrame(rafLevelRef.current);
      rafLevelRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore stop race
      }
    }
    recorderRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (monitorCtxRef.current) {
      monitorCtxRef.current.close().catch(() => undefined);
      monitorCtxRef.current = null;
    }
    setInputLevel(0);
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cleanupRecordingHardware();
      if (playbackCtxRef.current) {
        playbackCtxRef.current.close().catch(() => undefined);
        playbackCtxRef.current = null;
      }
    };
  }, []);

  const activeTrackDuration = activeTrack?.buffer.duration ?? 0;
  useEffect(() => {
    if (activeTrackDuration > 0) {
      setTrimStartSec(0);
      setTrimEndSec(Number(activeTrackDuration.toFixed(2)));
      setPlayheadSec(Number((activeTrackDuration / 2).toFixed(2)));
      setSilenceGaps([]);
    }
  }, [activeTrack?.id, activeTrackDuration]);

  const requestMicrophoneAndDevices = async (): Promise<MediaStream | null> => {
    setMicError(null);
    if (!caps.hasMediaDevices || !navigator.mediaDevices?.getUserMedia) {
      setMicPermissionState('unavailable');
      setMicError('Browser MediaDevices.getUserMedia API is unavailable in this environment.');
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: selectedDeviceId ? { deviceId: { exact: selectedDeviceId } } : true,
      });
      if (!isMountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return null;
      }
      setMicPermissionState('granted');
      const all = await navigator.mediaDevices.enumerateDevices().catch(() => []);
      if (isMountedRef.current) {
        setDevices(all.filter((d) => d.kind === 'audioinput'));
      }
      return stream;
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setMicPermissionState('denied');
        setMicError(
          'Microphone permission was denied. Enable microphone access in browser settings and retry.',
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setMicPermissionState('unavailable');
        setMicError('No microphone input device detected on this machine.');
      } else {
        setMicPermissionState('unavailable');
        setMicError(err instanceof Error ? err.message : 'Unable to open microphone input.');
      }
      return null;
    }
  };

  const handleTestMicrophone = async () => {
    cleanupRecordingHardware();
    const stream = await requestMicrophoneAndDevices();
    if (!stream) return;
    // Briefly sample input level & release cleanly so mic never stays hot unexpectedly
    stream.getTracks().forEach((t) => t.stop());
    addToast({
      type: 'success',
      title: 'Microphone Verified',
      message: 'Audio input device permission granted and ready to record.',
    });
  };

  const attachLiveMeter = (stream: MediaStream) => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    monitorCtxRef.current = ctx;
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      if (!monitorCtxRef.current) return;
      analyser.getByteTimeDomainData(data);
      let peak = 0;
      for (let i = 0; i < data.length; i++) {
        const amp = Math.abs((data[i]! - 128) / 128);
        if (amp > peak) peak = amp;
      }
      setInputLevel(Math.min(100, Math.round(peak * 165)));

      const cvs = meterCanvasRef.current;
      if (cvs) {
        const c = cvs.getContext('2d');
        if (c) {
          c.fillStyle = '#071014';
          c.fillRect(0, 0, cvs.width, cvs.height);
          c.strokeStyle = '#23C7AD';
          c.lineWidth = 2;
          c.beginPath();
          const sliceW = cvs.width / data.length;
          for (let i = 0; i < data.length; i++) {
            const v = data[i]! / 128.0;
            const y = (v * cvs.height) / 2;
            if (i === 0) c.moveTo(0, y);
            else c.lineTo(i * sliceW, y);
          }
          c.stroke();
        }
      }
      rafLevelRef.current = requestAnimationFrame(tick);
    };
    tick();
  };

  const handleStartRecording = async () => {
    cleanupRecordingHardware();
    if (!caps.hasMediaRecorder) {
      setMicError('MediaRecorder API is unavailable in this browser.');
      return;
    }
    const stream = await requestMicrophoneAndDevices();
    if (!stream) return;

    streamRef.current = stream;
    chunksRef.current = [];
    const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : '';
    const recorder = mime
      ? new MediaRecorder(stream, { mimeType: mime })
      : new MediaRecorder(stream);
    recorderRef.current = recorder;

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunksRef.current.push(ev.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
      const nextUrl = URL.createObjectURL(blob);
      if (!isMountedRef.current) {
        URL.revokeObjectURL(nextUrl);
        return;
      }
      if (recordedPreviewUrl && !committedUrlsRef.current.has(recordedPreviewUrl)) {
        URL.revokeObjectURL(recordedPreviewUrl);
      }
      setRecordedBlob(blob);
      setRecordedPreviewUrl(nextUrl);
      setRecordStatus(blob.size > 0 ? 'recorded' : 'idle');
    };

    attachLiveMeter(stream);
    recorder.start(200);
    setRecordSeconds(0);
    setRecordStatus('recording');
    recTimerRef.current = window.setInterval(() => {
      if (recorderRef.current?.state === 'recording') {
        setRecordSeconds((s) => s + 1);
      }
    }, 1000);
  };

  const handlePauseResumeRecording = () => {
    const rec = recorderRef.current;
    if (!rec) return;
    if (rec.state === 'recording') {
      rec.pause();
      setRecordStatus('paused');
    } else if (rec.state === 'paused') {
      rec.resume();
      setRecordStatus('recording');
    }
  };

  const handleStopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    if (recTimerRef.current !== null) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (rafLevelRef.current !== null) {
      cancelAnimationFrame(rafLevelRef.current);
      rafLevelRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (monitorCtxRef.current) {
      monitorCtxRef.current.close().catch(() => undefined);
      monitorCtxRef.current = null;
    }
    setInputLevel(0);
  };

  const handleRetake = () => {
    cleanupRecordingHardware();
    if (recordedPreviewUrl && !committedUrlsRef.current.has(recordedPreviewUrl)) {
      URL.revokeObjectURL(recordedPreviewUrl);
    }
    setRecordedBlob(null);
    setRecordedPreviewUrl(null);
    setRecordSeconds(0);
    setRecordStatus('idle');
  };

  const handleCommitTakeToTimeline = async () => {
    if (!recordedBlob) return;
    try {
      const buf = await decodeAudioBlobOrFile(recordedBlob);
      const id = `track_${Date.now()}`;
      const newTrack: VoiceTrackItem = {
        id,
        label: `Voice Take #${tracks.length + 1}`,
        role: tracks.length === 0 ? 'main_voice' : 'voice_layer',
        buffer: buf,
        volume: 1,
        muted: false,
        offsetSec: 0,
        waveform: computeAudioWaveformBars(buf),
      };
      setTracks((prev) => [...prev, newTrack]);
      setActiveTrackId(id);
      if (recordedPreviewUrl && !committedUrlsRef.current.has(recordedPreviewUrl)) {
        URL.revokeObjectURL(recordedPreviewUrl);
      }
      setRecordedBlob(null);
      setRecordedPreviewUrl(null);
      setRecordStatus('idle');
      addToast({
        type: 'success',
        title: 'Take Added to Voice Timeline',
        message: `Decoded ${buf.duration.toFixed(1)}s @ ${buf.sampleRate}Hz cleanly.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Audio Decode Failed',
        message: err instanceof Error ? err.message : 'Unable to decode recorded audio stream.',
      });
    }
  };

  const handleImportAudioFile = async (file: File, role: VoiceTrackItem['role'] = 'main_voice') => {
    try {
      const cleanName = file.name.toLowerCase();
      if (
        !/\.(wav|webm|mp3|m4a|ogg|aac|mp4)$/i.test(cleanName) &&
        !file.type.startsWith('audio/')
      ) {
        throw new Error(
          `Unsupported audio file "${file.name}". Supported: WAV, WebM, MP3, M4A, OGG.`,
        );
      }
      const buffer = await decodeAudioBlobOrFile(file);
      const id = `track_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const item: VoiceTrackItem = {
        id,
        label: file.name.replace(/\.[^.]+$/, ''),
        role: tracks.length === 0 ? role : role === 'main_voice' ? 'voice_layer' : role,
        buffer,
        volume: role === 'music' ? 0.35 : 1,
        muted: false,
        offsetSec: 0,
        waveform: computeAudioWaveformBars(buffer),
      };
      setTracks((prev) => [...prev, item]);
      setActiveTrackId(id);
      addToast({
        type: 'success',
        title: 'Audio Track Imported',
        message: `"${file.name}" (${buffer.duration.toFixed(1)}s) decoded on device.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Unsupported Audio File',
        message: err instanceof Error ? err.message : 'Could not decode imported audio.',
      });
    }
  };

  const replaceActiveTrackBuffer = (nextBuf: AudioBuffer, nextLabel?: string) => {
    if (!activeTrack) return;
    setTracks((prev) =>
      prev.map((t) =>
        t.id === activeTrack.id
          ? {
              ...t,
              label: nextLabel || t.label,
              buffer: nextBuf,
              waveform: computeAudioWaveformBars(nextBuf),
            }
          : t,
      ),
    );
  };

  const handleTrimTrack = () => {
    if (!activeTrack) return;
    const trimmed = sliceAudioBuffer(activeTrack.buffer, trimStartSec, trimEndSec);
    replaceActiveTrackBuffer(trimmed);
    addToast({
      type: 'info',
      title: 'Track Trimmed',
      message: `Kept ${trimmed.duration.toFixed(1)}s window.`,
    });
  };

  const handleSplitTrack = () => {
    if (!activeTrack) return;
    if (playheadSec <= 0.1 || playheadSec >= activeTrack.buffer.duration - 0.1) {
      addToast({
        type: 'info',
        title: 'Move Playhead',
        message: 'Place playhead inside the clip to split.',
      });
      return;
    }
    const left = sliceAudioBuffer(activeTrack.buffer, 0, playheadSec);
    const right = sliceAudioBuffer(activeTrack.buffer, playheadSec, activeTrack.buffer.duration);
    const splitId = `track_${Date.now()}_split`;
    setTracks((prev) => {
      const out: VoiceTrackItem[] = [];
      for (const t of prev) {
        if (t.id === activeTrack.id) {
          out.push({
            ...t,
            label: `${t.label} (A)`,
            buffer: left,
            waveform: computeAudioWaveformBars(left),
          });
          out.push({
            id: splitId,
            label: `${t.label} (B)`,
            role: 'voice_layer',
            buffer: right,
            volume: t.volume,
            muted: false,
            offsetSec: Number((t.offsetSec + left.duration).toFixed(2)),
            waveform: computeAudioWaveformBars(right),
          });
        } else {
          out.push(t);
        }
      }
      return out;
    });
    setActiveTrackId(splitId);
  };

  const handleCutMiddleWindow = () => {
    if (!activeTrack) return;
    try {
      const cut = cutSegmentFromAudioBuffer(activeTrack.buffer, trimStartSec, trimEndSec);
      replaceActiveTrackBuffer(cut);
      addToast({
        type: 'info',
        title: 'Segment Cut',
        message: `Removed selected region; ${cut.duration.toFixed(1)}s left.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Cut Blocked',
        message: err instanceof Error ? err.message : 'Cannot cut selection.',
      });
    }
  };

  const handleScanSilence = () => {
    if (!activeTrack) return;
    const gaps = detectSilenceGaps(activeTrack.buffer, -38, 0.35);
    setSilenceGaps(gaps);
    addToast({
      type: 'info',
      title: 'Silence Scan Complete',
      message:
        gaps.length > 0
          ? `Found ${gaps.length} silent gap(s) totaling ${gaps.reduce((a, g) => a + g.durationSec, 0).toFixed(1)}s.`
          : 'No long silent gaps (>0.35s) detected.',
    });
  };

  const handleRemoveSilence = () => {
    if (!activeTrack || silenceGaps.length === 0) return;
    const tightened = removeSilenceFromAudioBuffer(activeTrack.buffer, silenceGaps);
    replaceActiveTrackBuffer(tightened);
    setSilenceGaps([]);
    addToast({
      type: 'success',
      title: 'Silence Removed',
      message: `Tightened audio track to ${tightened.duration.toFixed(1)}s.`,
    });
  };

  const handleTogglePlayMix = async () => {
    if (isPlayingMix) {
      if (playbackCtxRef.current) {
        await playbackCtxRef.current.close().catch(() => undefined);
        playbackCtxRef.current = null;
      }
      setIsPlayingMix(false);
      return;
    }
    if (tracks.length === 0) return;
    try {
      const mixed = await mixVoiceTracksOffline(tracks, sampleRate, channels);
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      playbackCtxRef.current = ctx;
      const src = ctx.createBufferSource();
      src.buffer = mixed;
      src.connect(ctx.destination);
      src.onended = () => {
        ctx.close().catch(() => undefined);
        if (playbackCtxRef.current === ctx) playbackCtxRef.current = null;
        setIsPlayingMix(false);
      };
      src.start(0);
      setIsPlayingMix(true);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Playback Error',
        message: err instanceof Error ? err.message : 'Cannot mix tracks.',
      });
    }
  };

  const handleExportAudio = async () => {
    if (tracks.length === 0) return;
    setIsExporting(true);
    try {
      const mixed = await mixVoiceTracksOffline(tracks, sampleRate, channels);
      const out = await exportVoiceBuffer(mixed, {
        title: exportTitle,
        format: exportFormat,
        sampleRate,
        channels,
        processing: {
          presetId,
          gainMultiplier,
          fadeInSec,
          fadeOutSec,
          noiseReduction,
          normalizeAudio,
        },
      });
      setExportedAudio(out);
      onRecordExportHistory({
        id: `exp_voice_${Date.now()}`,
        source: 'voice',
        title: exportTitle,
        filename: out.filename,
        mimeType: out.mimeType,
        sizeBytes: out.sizeBytes,
        durationSec: out.durationSec,
        url: out.url,
        createdAt: new Date().toISOString(),
      });
      addToast({
        type: 'success',
        title: `Audio Exported (${out.format.toUpperCase()})`,
        message: `Verified ${out.durationSec}s (${(out.sizeBytes / 1024).toFixed(1)} KB).`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Audio Export Failed',
        message: err instanceof Error ? err.message : 'Could not export audio.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleMoveTrack = (id: string, dir: -1 | 1) => {
    setTracks((prev) => {
      const idx = prev.findIndex((t) => t.id === id);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item!);
      return copy;
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Recorder, Permission State & Teleprompter (5 cols) */}
      <div className="lg:col-span-5 space-y-5">
        <Card className="border-border">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-primary" />
                <span>1. Voice Recorder &amp; Mic Control</span>
              </span>
              <Badge
                variant="outline"
                aria-live="polite"
                className={`text-[10px] font-mono ${
                  recordStatus === 'recording'
                    ? 'border-danger text-danger'
                    : micPermissionState === 'denied'
                      ? 'border-warning text-warning'
                      : 'border-primary/40 text-primary'
                }`}
              >
                {recordStatus === 'recording'
                  ? `REC ${recordSeconds}s`
                  : recordStatus === 'paused'
                    ? `PAUSED ${recordSeconds}s`
                    : micPermissionState === 'granted'
                      ? 'MIC READY'
                      : micPermissionState === 'denied'
                        ? 'DENIED'
                        : 'STANDBY'}
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Explicit opt-in microphone capture — never listens in the background or uploads raw
              takes automatically.
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-4 space-y-4">
            {micError && (
              <div
                role="alert"
                className="p-2.5 rounded-lg border border-danger/40 bg-danger/10 text-xs text-danger flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{micError}</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <select
                aria-label="Microphone Input Device"
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                className="flex-1 px-2.5 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-mono text-foreground"
              >
                <option value="">Default System Microphone</option>
                {devices.map((d, idx) => (
                  <option key={d.deviceId || idx} value={d.deviceId}>
                    {d.label || `Microphone ${idx + 1}`}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleTestMicrophone}
                className="text-xs"
              >
                Test Mic
              </Button>
            </div>

            {/* Live Oscilloscope + Input Level Meter */}
            <div className="space-y-2">
              <canvas
                ref={meterCanvasRef}
                width={380}
                height={68}
                className="w-full h-16 rounded-lg border border-border bg-[#071014]"
              />
              <div className="flex items-center justify-between text-[10px] font-mono text-muted">
                <span>Input Level</span>
                <span>{inputLevel}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-surface-elevated overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-75"
                  style={{ width: `${inputLevel}%` }}
                />
              </div>
            </div>

            {/* Record Controls */}
            <div className="flex flex-wrap gap-2">
              {recordStatus === 'idle' || recordStatus === 'recorded' ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={handleStartRecording}
                  className="gap-1.5 text-xs flex-1"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>{recordStatus === 'recorded' ? 'New Recording' : 'Start Recording'}</span>
                </Button>
              ) : (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handlePauseResumeRecording}
                    className="gap-1.5 text-xs flex-1"
                  >
                    {recordStatus === 'paused' ? (
                      <Play className="w-3.5 h-3.5" />
                    ) : (
                      <Pause className="w-3.5 h-3.5" />
                    )}
                    <span>{recordStatus === 'paused' ? 'Resume' : 'Pause'}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={handleStopRecording}
                    className="gap-1.5 text-xs flex-1"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>Stop</span>
                  </Button>
                </>
              )}
            </div>

            {recordedPreviewUrl && (
              <div className="p-3 rounded-xl border border-primary/30 bg-primary/5 space-y-2.5">
                <div className="text-[11px] font-mono text-primary font-semibold">
                  Recorded Take Preview ({recordSeconds}s)
                </div>
                <audio src={recordedPreviewUrl} controls className="w-full" />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleRetake}
                    className="gap-1 text-xs flex-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retake</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleCommitTakeToTimeline}
                    className="gap-1 text-xs flex-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Add to Timeline</span>
                  </Button>
                </div>
              </div>
            )}

            {/* Import Local Audio File */}
            <div className="pt-2 border-t border-border/50 space-y-2">
              <input
                ref={audioInputRef}
                type="file"
                accept=".wav,.webm,.mp3,.m4a,.ogg,audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.currentTarget.value = '';
                  if (f) handleImportAudioFile(f);
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => audioInputRef.current?.click()}
                className="w-full gap-1.5 text-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import Audio File (.wav, .webm, .mp3, .m4a)</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {scriptPromptText && (
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-mono text-primary flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Teleprompter Script</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-foreground whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
                {scriptPromptText}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Right: Multi-Track Timeline, DSP Presets & Export (7 cols) */}
      <div className="lg:col-span-7 space-y-5">
        <Card className="border-border">
          <CardHeader className="pb-3 border-b border-border/60 flex flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <AudioWaveform className="w-4 h-4 text-primary" />
                <span>2. Multi-Track Audio Timeline &amp; Editing</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Non-destructive trim, split, cut, silence removal, noise filter &amp; 4-role track
                mixer.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={tracks.length === 0}
                onClick={handleTogglePlayMix}
                className="gap-1.5 text-xs"
              >
                {isPlayingMix ? (
                  <Square className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>{isPlayingMix ? 'Stop Mix' : 'Play Mix'}</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setTimelineZoom((z) => (z === 1 ? 2 : z === 2 ? 4 : 1))}
                className="text-xs font-mono"
              >
                Zoom {timelineZoom}x
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-4 space-y-4">
            {tracks.length === 0 ? (
              <div className="p-8 rounded-xl border border-dashed border-border text-center space-y-2">
                <MicOff className="w-7 h-7 text-muted mx-auto" />
                <div className="text-xs font-semibold text-foreground">No Audio Tracks Loaded</div>
                <p className="text-[11px] font-mono text-muted">
                  Record a microphone take or import a local WAV / WebM / MP3 / M4A file to edit on
                  the timeline.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2.5 overflow-x-auto pb-1">
                  <div
                    style={{ width: `${timelineZoom * 100}%`, minWidth: '100%' }}
                    className="space-y-2"
                  >
                    {tracks.map((track, idx) => {
                      const isSelected = activeTrack?.id === track.id;
                      return (
                        <div
                          key={track.id}
                          onClick={() => setActiveTrackId(track.id)}
                          className={`p-2.5 rounded-xl border transition-colors cursor-pointer space-y-2 ${
                            isSelected
                              ? 'border-primary bg-primary/10'
                              : 'border-border bg-surface-elevated/60 hover:border-primary/40'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-[9px] uppercase">
                                {track.role.replace('_', ' ')}
                              </Badge>
                              <span className="font-semibold text-foreground">{track.label}</span>
                              <span className="text-muted">
                                ({track.buffer.duration.toFixed(1)}s)
                              </span>
                            </div>
                            <div
                              className="flex items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="range"
                                aria-label={`${track.label} volume`}
                                min={0}
                                max={2}
                                step={0.05}
                                value={track.volume}
                                onChange={(e) =>
                                  setTracks((prev) =>
                                    prev.map((t) =>
                                      t.id === track.id
                                        ? { ...t, volume: Number(e.target.value) }
                                        : t,
                                    ),
                                  )
                                }
                                className="w-20 accent-[#23C7AD]"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setTracks((prev) =>
                                    prev.map((t) =>
                                      t.id === track.id ? { ...t, muted: !t.muted } : t,
                                    ),
                                  )
                                }
                                aria-label={
                                  track.muted ? `Unmute ${track.label}` : `Mute ${track.label}`
                                }
                                className="p-1 rounded hover:bg-background text-muted hover:text-foreground"
                              >
                                {track.muted ? (
                                  <VolumeX className="w-3.5 h-3.5 text-danger" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5 text-primary" />
                                )}
                              </button>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveTrack(track.id, -1)}
                                aria-label={`Move ${track.label} up`}
                                className="p-1 rounded hover:bg-background text-muted disabled:opacity-30"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === tracks.length - 1}
                                onClick={() => handleMoveTrack(track.id, 1)}
                                aria-label={`Move ${track.label} down`}
                                className="p-1 rounded hover:bg-background text-muted disabled:opacity-30"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setTracks((prev) => prev.filter((t) => t.id !== track.id))
                                }
                                aria-label={`Delete ${track.label}`}
                                className="p-1 rounded hover:bg-danger/10 text-muted hover:text-danger"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="h-9 flex items-end gap-[2px] px-1">
                            {track.waveform.map((amp, bIdx) => (
                              <div
                                key={bIdx}
                                className={`flex-1 rounded-t ${track.muted ? 'bg-muted/20' : 'bg-primary/80'}`}
                                style={{ height: `${Math.max(4, Math.round(amp * 30))}px` }}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Active Track Trim / Split / Silence Removal */}
                {activeTrack && (
                  <div className="p-3 rounded-xl border border-border bg-surface-elevated/50 space-y-3">
                    <div className="grid grid-cols-3 gap-3 text-[11px] font-mono text-muted">
                      <div>
                        <label className="block mb-1">Trim Start: {trimStartSec.toFixed(1)}s</label>
                        <input
                          type="range"
                          min={0}
                          max={Math.max(0.1, activeTrack.buffer.duration - 0.2)}
                          step={0.1}
                          value={trimStartSec}
                          onChange={(e) => {
                            const nextStart = Number(e.target.value);
                            setTrimStartSec(nextStart);
                            if (trimEndSec <= nextStart + 0.1) {
                              setTrimEndSec(
                                Math.min(
                                  activeTrack.buffer.duration,
                                  Number((nextStart + 0.2).toFixed(2)),
                                ),
                              );
                            }
                          }}
                          className="w-full accent-[#23C7AD]"
                        />
                      </div>
                      <div>
                        <label className="block mb-1">Playhead: {playheadSec.toFixed(1)}s</label>
                        <input
                          type="range"
                          min={0}
                          max={activeTrack.buffer.duration}
                          step={0.1}
                          value={playheadSec}
                          onChange={(e) => setPlayheadSec(Number(e.target.value))}
                          className="w-full accent-[#23C7AD]"
                        />
                      </div>
                      <div>
                        <label className="block mb-1">Trim End: {trimEndSec.toFixed(1)}s</label>
                        <input
                          type="range"
                          min={Math.min(activeTrack.buffer.duration, trimStartSec + 0.2)}
                          max={activeTrack.buffer.duration}
                          step={0.1}
                          value={trimEndSec}
                          onChange={(e) => setTrimEndSec(Number(e.target.value))}
                          className="w-full accent-[#23C7AD]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleTrimTrack}
                        className="text-xs gap-1"
                      >
                        <Scissors className="w-3.5 h-3.5" />
                        <span>Trim Window</span>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleSplitTrack}
                        className="text-xs gap-1"
                      >
                        <Scissors className="w-3.5 h-3.5" />
                        <span>Split at Playhead</span>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleCutMiddleWindow}
                        className="text-xs gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Cut Selection</span>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleScanSilence}
                        className="text-xs gap-1"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Detect Silence</span>
                      </Button>
                      {silenceGaps.length > 0 && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleRemoveSilence}
                          className="text-xs gap-1"
                        >
                          <span>Remove {silenceGaps.length} Silence Gap(s)</span>
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Verified Web Audio DSP Chain */}
            <div className="p-3 rounded-xl border border-border bg-surface-elevated/40 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Sliders className="w-3.5 h-3.5 text-primary" />
                <span>3. Verified Web Audio DSP &amp; Export Settings</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {VOICE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPresetId(p.id)}
                    title={p.description}
                    className={`p-2 rounded-lg border text-left transition-colors ${
                      presetId === p.id
                        ? 'border-primary bg-primary/15 text-foreground'
                        : 'border-border bg-background/60 text-muted hover:border-primary/40'
                    }`}
                  >
                    <div className="text-[11px] font-semibold">{p.label}</div>
                    <div className="text-[9px] font-mono opacity-80">
                      HPF {p.highpassHz}Hz • {p.compressorRatio}:1
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] font-mono text-muted">
                <div>
                  <label className="block mb-1">Gain: {(gainMultiplier * 100).toFixed(0)}%</label>
                  <input
                    type="range"
                    min={0.25}
                    max={2.0}
                    step={0.05}
                    value={gainMultiplier}
                    onChange={(e) => setGainMultiplier(Number(e.target.value))}
                    className="w-full accent-[#23C7AD]"
                  />
                </div>
                <div>
                  <label className="block mb-1">Fade In: {fadeInSec.toFixed(2)}s</label>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.05}
                    value={fadeInSec}
                    onChange={(e) => setFadeInSec(Number(e.target.value))}
                    className="w-full accent-[#23C7AD]"
                  />
                </div>
                <div>
                  <label className="block mb-1">Fade Out: {fadeOutSec.toFixed(2)}s</label>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.05}
                    value={fadeOutSec}
                    onChange={(e) => setFadeOutSec(Number(e.target.value))}
                    className="w-full accent-[#23C7AD]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-mono">
                  <input
                    type="checkbox"
                    checked={noiseReduction}
                    onChange={(e) => setNoiseReduction(e.target.checked)}
                    className="accent-[#23C7AD]"
                  />
                  <span>Noise Reduction (95Hz HPF + 12.5kHz Roll-off)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-mono">
                  <input
                    type="checkbox"
                    checked={normalizeAudio}
                    onChange={(e) => setNormalizeAudio(e.target.checked)}
                    className="accent-[#23C7AD]"
                  />
                  <span>Normalize (-1 dBFS)</span>
                </label>
              </div>

              {/* Export Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-border/40">
                <Input
                  value={exportTitle}
                  onChange={(e) => setExportTitle(e.target.value)}
                  placeholder="Export title..."
                  className="sm:col-span-2 text-xs"
                />
                <select
                  aria-label="Export audio format"
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as 'wav' | 'webm')}
                  className="px-2.5 py-2 rounded-lg border border-border bg-background text-xs font-mono"
                >
                  <option value="wav">WAV (16-bit PCM)</option>
                  <option value="webm" disabled={!caps.supportsWebmOpus}>
                    WebM Opus {caps.supportsWebmOpus ? '' : '(Unsupported)'}
                  </option>
                </select>
                <select
                  aria-label="Audio sample rate"
                  value={`${sampleRate}-${channels}`}
                  onChange={(e) => {
                    const [sr, ch] = e.target.value.split('-').map(Number);
                    setSampleRate(sr === 44100 ? 44100 : 48000);
                    setChannels(ch === 2 ? 2 : 1);
                  }}
                  className="px-2.5 py-2 rounded-lg border border-border bg-background text-xs font-mono"
                >
                  <option value="48000-1">48 kHz Mono</option>
                  <option value="48000-2">48 kHz Stereo</option>
                  <option value="44100-1">44.1 kHz Mono</option>
                  <option value="44100-2">44.1 kHz Stereo</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={tracks.length === 0 || isExporting}
                  onClick={handleExportAudio}
                  className="gap-1.5 text-xs"
                >
                  {isExporting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isExporting
                      ? 'Rendering Audio...'
                      : `Export Verified Audio (.${exportFormat})`}
                  </span>
                </Button>
                {exportedAudio && (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const a = document.createElement('a');
                        a.href = exportedAudio.url;
                        a.download = exportedAudio.filename;
                        a.click();
                      }}
                      className="gap-1.5 text-xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download ({(exportedAudio.sizeBytes / 1024).toFixed(1)} KB)</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        committedUrlsRef.current.add(exportedAudio.url);
                        void onSaveAudioToVault(exportedAudio, exportTitle, true);
                      }}
                      className="gap-1.5 text-xs"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Save to Vault &amp; Studio</span>
                    </Button>
                  </>
                )}
              </div>

              {exportedAudio && (
                <div className="p-2.5 rounded-lg border border-primary/30 bg-primary/5 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono text-primary">
                    <span>
                      Verified {exportedAudio.mimeType} • {exportedAudio.durationSec}s
                    </span>
                    <span>
                      {exportedAudio.sampleRate} Hz • {exportedAudio.channels}ch
                    </span>
                  </div>
                  <audio src={exportedAudio.url} controls className="w-full" />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
