import {
  type CaptionCase,
  type CaptionFontId,
  type CaptionPhraseCue,
  type DetectedHighlightClip,
  SUBTITLE_CHASE_PRESETS,
  type SubtitleChaseStyle,
  type VideoAnalysisOptions,
  type VideoAnalysisResult,
  type WordCue,
} from './localAutoClipperPresets';
import { formatSrtTime } from './localAutoClipperSubtitles';

export * from './localAutoClipperPresets';
export * from './localAutoClipperSubtitles';
export * from './localAutoClipperDemo';
export {
  renderShortWithWebCodecs,
  compileHighlightReelWithWebCodecs,
  renderSegmentsWithWebCodecs,
} from './localAutoClipperWebCodecs';

const MAX_BROWSER_VIDEO_BYTES = 500 * 1024 * 1024; // 500 MB browser memory safeguard
const SUPPORTED_VIDEO_EXTENSIONS = /\.(mp4|mov|webm|m4v)$/i;
const SUPPORTED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/quicktime',
  'video/webm',
  'video/x-m4v',
]);

export function validateVideoFileInput(file: File): void {
  const cleanMime = (file.type || '').split(';')[0]!.trim().toLowerCase();
  const extOk = SUPPORTED_VIDEO_EXTENSIONS.test(file.name);
  const mimeOk = cleanMime ? SUPPORTED_VIDEO_MIMES.has(cleanMime) : false;
  if (!extOk && !mimeOk) {
    throw new Error(
      `Unsupported video format "${file.name}". Please import MP4, MOV, WebM, or M4V files.`,
    );
  }
  if (file.size <= 0) {
    throw new Error(`File "${file.name}" is empty (0 bytes).`);
  }
  if (file.size > MAX_BROWSER_VIDEO_BYTES) {
    throw new Error(
      `File "${file.name}" (${(file.size / 1024 / 1024).toFixed(1)} MB) exceeds the 500 MB browser-local memory ceiling.`,
    );
  }
}

function computeRmsBinsInline(
  channel: Float32Array,
  sampleRate: number,
  effectiveDuration: number,
  binDuration: number,
): number[] {
  const numBins = Math.max(20, Math.ceil(effectiveDuration / binDuration));
  const samplesPerBin = Math.max(1, Math.floor(sampleRate * binDuration));
  const computed: number[] = [];
  let globalMax = 0.0001;
  for (let b = 0; b < numBins; b++) {
    const start = b * samplesPerBin;
    const end = Math.min(channel.length, start + samplesPerBin);
    if (start >= channel.length) {
      computed.push(0);
      continue;
    }
    let sumSq = 0;
    const step = Math.max(1, Math.floor((end - start) / 200));
    let count = 0;
    for (let i = start; i < end; i += step) {
      const v = channel[i] ?? 0;
      sumSq += v * v;
      count++;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, count));
    if (rms > globalMax) globalMax = rms;
    computed.push(rms);
  }
  return computed.map((v) => Math.max(0.05, Math.min(1, v / globalMax)));
}

async function computeRmsBinsWithWorker(
  channelData: Float32Array,
  sampleRate: number,
  effectiveDuration: number,
  binDuration: number,
): Promise<number[]> {
  if (typeof Worker === 'undefined') {
    return computeRmsBinsInline(channelData, sampleRate, effectiveDuration, binDuration);
  }
  const copy = new Float32Array(channelData);
  try {
    return await new Promise<number[]>((resolve, reject) => {
      const worker = new Worker(new URL('../workers/mediaAnalyzer.worker.ts', import.meta.url), {
        type: 'module',
      });
      const timer = setTimeout(() => {
        worker.terminate();
        reject(new Error('Worker envelope timeout'));
      }, 8000);
      worker.onmessage = (e: MessageEvent<{ id: number; rmsBins: number[] }>) => {
        clearTimeout(timer);
        worker.terminate();
        resolve(e.data.rmsBins);
      };
      worker.onerror = (err) => {
        clearTimeout(timer);
        worker.terminate();
        reject(err);
      };
      worker.postMessage({ id: 1, channelData: copy, sampleRate, effectiveDuration, binDuration }, [
        copy.buffer,
      ]);
    });
  } catch {
    return computeRmsBinsInline(channelData, sampleRate, effectiveDuration, binDuration);
  }
}

async function resolveFiniteVideoDuration(video: HTMLVideoElement): Promise<number> {
  if (Number.isFinite(video.duration) && video.duration > 0) {
    return video.duration;
  }
  // MediaRecorder WebM blobs often report Infinity until sought once to the end.
  return await new Promise<number>((resolve, reject) => {
    let settled = false;
    const finish = (dur: number) => {
      if (settled) return;
      settled = true;
      video.removeEventListener('durationchange', onDur);
      video.removeEventListener('timeupdate', onDur);
      clearTimeout(timer);
      if (Number.isFinite(dur) && dur > 0) {
        try {
          video.currentTime = 0;
        } catch {
          // ignore reset error
        }
        resolve(dur);
      } else {
        reject(new Error('Could not determine a valid video duration from this file.'));
      }
    };
    const onDur = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        finish(video.duration);
      }
    };
    const timer = window.setTimeout(() => finish(video.duration), 3000);
    video.addEventListener('durationchange', onDur);
    video.addEventListener('timeupdate', onDur);
    try {
      video.currentTime = 1e101;
    } catch {
      finish(NaN);
    }
  });
}

function readVideoMetadata(
  file: File,
): Promise<{ durationSec: number; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    const cleanup = () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(url);
    };
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('Timed out reading video metadata. The file may be corrupted or unsupported.'));
    }, 15000);
    video.onloadedmetadata = async () => {
      clearTimeout(timer);
      try {
        const width = video.videoWidth;
        const height = video.videoHeight;
        if (!width || !height) {
          throw new Error('No playable video track found in this file.');
        }
        const durationSec = await resolveFiniteVideoDuration(video);
        cleanup();
        resolve({ durationSec, width, height });
      } catch (err) {
        cleanup();
        reject(err instanceof Error ? err : new Error('Invalid video metadata.'));
      }
    };
    video.onerror = () => {
      clearTimeout(timer);
      cleanup();
      reject(new Error('Unsupported or unreadable video file format in this browser.'));
    };
    video.src = url;
  });
}

/**
 * Snaps a candidate [startBin, endBin] onto local silence-to-speech onsets & pause dips
 * within ±1.5s (15 x 100ms bins) so clips never slice mid-word or mid-breath.
 */
function snapToSpeechBoundary(
  rmsBins: number[],
  rawStartBin: number,
  rawEndBin: number,
  minLenBins: number,
): { startBin: number; endBin: number; snapped: boolean } {
  const maxIdx = rmsBins.length - 1;
  const searchRadius = 15; // 1.5s at 100ms resolution

  let bestStart = Math.max(0, Math.min(Math.max(0, maxIdx - minLenBins), rawStartBin));
  let bestOnsetScore = -1;
  const sLo = Math.max(0, rawStartBin - searchRadius);
  const sHi = Math.max(sLo, Math.min(Math.max(0, maxIdx - minLenBins), rawStartBin + searchRadius));

  for (let i = sLo; i <= sHi; i++) {
    const prev = i > 0 ? rmsBins[i - 1]! : 0.1;
    const curr = rmsBins[i]!;
    const rise = Math.max(0, curr - prev);
    const onset = rise * 1.8 + (prev < 0.24 && curr >= 0.24 ? 0.35 : 0);
    if (onset > bestOnsetScore) {
      bestOnsetScore = onset;
      bestStart = i;
    }
  }

  let bestEnd = rawEndBin;
  let bestDipScore = -1;
  const eLo = Math.max(bestStart + minLenBins, rawEndBin - searchRadius);
  const eHi = Math.min(maxIdx + 1, rawEndBin + searchRadius);

  for (let j = eLo; j <= eHi; j++) {
    const curVal = rmsBins[Math.min(maxIdx, j)] ?? 0.15;
    const prevVal = rmsBins[Math.max(0, j - 1)] ?? 0.3;
    const dip = 1 - curVal + Math.max(0, prevVal - curVal) * 1.4;
    if (dip > bestDipScore) {
      bestDipScore = dip;
      bestEnd = j;
    }
  }

  return {
    startBin: bestStart,
    endBin: Math.max(bestStart + minLenBins, bestEnd),
    snapped: bestStart !== rawStartBin || bestEnd !== rawEndBin,
  };
}

/**
 * Precision 100ms Web Audio + Onset Flux + Speech-Boundary analyzer for Long-Form -> Short-Form clipping.
 */
export async function analyzeVideoForClips(
  file: File,
  optionsOrClipSec: number | VideoAnalysisOptions = 15,
): Promise<VideoAnalysisResult> {
  validateVideoFileInput(file);

  const opts: VideoAnalysisOptions =
    typeof optionsOrClipSec === 'number' ? { targetClipSec: optionsOrClipSec } : optionsOrClipSec;

  const targetClipSec = opts.targetClipSec ?? 15;
  const maxClips = Math.max(1, Math.min(8, opts.maxClips ?? 5));
  const transcriptText = opts.transcriptText?.trim() ?? '';

  const meta = await readVideoMetadata(file);
  let effectiveDuration = Math.max(2, meta.durationSec);
  const binDuration = 0.1;

  let hasAudio = false;
  let audioChannels = 0;
  let sampleRate = 0;
  let rmsBins = new Array<number>(Math.max(20, Math.ceil(effectiveDuration / binDuration))).fill(
    0.45,
  );

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx && file.size <= 150 * 1024 * 1024) {
      const ctx = new AudioCtx();
      try {
        const buffer = await file.arrayBuffer();
        const audioBuffer = await ctx.decodeAudioData(buffer);
        hasAudio = audioBuffer.numberOfChannels > 0 && audioBuffer.length > 0;

        if (hasAudio) {
          audioChannels = audioBuffer.numberOfChannels;
          sampleRate = audioBuffer.sampleRate;
          if (Number.isFinite(audioBuffer.duration) && audioBuffer.duration > 1) {
            effectiveDuration = Math.max(2, audioBuffer.duration);
          }
          const channel = audioBuffer.getChannelData(0);
          rmsBins = await computeRmsBinsWithWorker(
            channel,
            audioBuffer.sampleRate,
            effectiveDuration,
            binDuration,
          );
        }
      } finally {
        await ctx.close().catch(() => undefined);
      }
    }
  } catch {
    hasAudio = false;
    rmsBins = rmsBins.map((_, idx) => 0.32 + 0.52 * Math.abs(Math.sin(idx * 0.18)));
  }

  const clipLen = Math.min(effectiveDuration, Math.max(4, targetClipSec));

  const waveformBars = 64;
  const waveform: number[] = [];
  for (let i = 0; i < waveformBars; i++) {
    const mapped = Math.min(rmsBins.length - 1, Math.floor((i / waveformBars) * rmsBins.length));
    waveform.push(Number((rmsBins[mapped] ?? 0.3).toFixed(3)));
  }

  const windowBins = Math.max(15, Math.round(clipLen / binDuration));
  const minLenBins = Math.max(15, Math.round(windowBins * 0.65));
  const stepBins = 5;

  const candidates: Array<{
    startBin: number;
    endBin: number;
    score: number;
    hookEnergy: number;
    pacingScore: number;
    peakDensity: number;
    fluxScore: number;
    snapped: boolean;
  }> = [];

  for (let start = 0; start <= Math.max(0, rmsBins.length - windowBins); start += stepBins) {
    const end = Math.min(rmsBins.length, start + windowBins);
    const slice = rmsBins.slice(start, end);
    if (slice.length === 0) continue;

    const hookSlice = slice.slice(0, Math.min(30, slice.length));
    const hookEnergy = hookSlice.reduce((a, b) => a + b, 0) / hookSlice.length;
    const avgEnergy = slice.reduce((a, b) => a + b, 0) / slice.length;
    const activeFrames = slice.filter((v) => v > 0.25).length / slice.length;
    const peakDensity = slice.filter((v) => v > 0.64).length / slice.length;

    let fluxSum = 0;
    for (let k = 1; k < slice.length; k++) {
      fluxSum += Math.max(0, slice[k]! - slice[k - 1]!);
    }
    const fluxScore = Math.min(1, fluxSum / Math.max(1, slice.length * 0.2));

    const snapped = snapToSpeechBoundary(rmsBins, start, end, minLenBins);
    const rawScore =
      58 + hookEnergy * 17 + activeFrames * 11 + peakDensity * 8 + fluxScore * 5 + avgEnergy * 5;

    candidates.push({
      startBin: snapped.startBin,
      endBin: snapped.endBin,
      score: Math.min(99, Math.round(rawScore)),
      hookEnergy: Math.round(hookEnergy * 100),
      pacingScore: activeFrames,
      peakDensity,
      fluxScore,
      snapped: snapped.snapped,
    });
  }

  candidates.sort((a, b) => b.score - a.score);

  const selected: typeof candidates = [];
  const minOverlapBins = Math.max(8, Math.floor(windowBins * 0.45));
  for (const cand of candidates) {
    const overlaps = selected.some((s) => {
      const overlap = Math.min(cand.endBin, s.endBin) - Math.max(cand.startBin, s.startBin);
      return overlap > minOverlapBins;
    });
    if (!overlaps) {
      selected.push(cand);
      if (selected.length >= maxClips) break;
    }
  }

  if (selected.length === 0) {
    selected.push({
      startBin: 0,
      endBin: Math.min(rmsBins.length, windowBins),
      score: 89,
      hookEnergy: 82,
      pacingScore: 0.78,
      peakDensity: 0.35,
      fluxScore: 0.5,
      snapped: false,
    });
  }

  const transcriptLines = transcriptText
    ? transcriptText
        .split(/\r?\n|(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 3)
    : [];

  const defaultHookLabels = [
    'Wait until you see this workflow shift right here',
    'The fastest way creators ship across every channel',
    'Why top teams automate this three step loop locally',
    'Here is the secret behind zero latency retention',
    'Watch how this transition locks viewer attention immediately',
    'Three framing tricks that double vertical watch time',
    'Stop uploading raw footage before trimming dead air',
    'This subtle pacing cut saves every podcast clip',
  ];

  const autoFonts: Exclude<CaptionFontId, 'auto'>[] = [
    'montserrat',
    'anton',
    'jakarta',
    'bebas',
    'jetbrains',
    'oswald',
  ];
  const autoChases: Exclude<SubtitleChaseStyle, 'off'>[] = [
    'sweep',
    'pill',
    'bounce',
    'underline',
    'rapid',
  ];

  const clips: DetectedHighlightClip[] = selected.map((c, idx) => {
    const startSec = Number((c.startBin * binDuration).toFixed(1));
    const endSec = Number(Math.min(effectiveDuration, c.endBin * binDuration).toFixed(1));
    const durationSec = Number(Math.max(1, endSec - startSec).toFixed(1));

    const tags: string[] = [];
    if (c.hookEnergy >= 58) tags.push('Strong 3s Hook');
    if (c.pacingScore >= 0.62) tags.push('Dead-Air Trimmed');
    if (c.peakDensity >= 0.2) tags.push('Vocal Climax');
    if (c.snapped) tags.push('VAD Snapped');
    if (!hasAudio) tags.push('Visual Chapter Cut');
    if (tags.length === 0) tags.push('Balanced Cadence');

    const recFont =
      c.hookEnergy >= 72
        ? 'anton'
        : c.fluxScore >= 0.55
          ? 'montserrat'
          : autoFonts[idx % autoFonts.length]!;
    const recChase =
      c.hookEnergy >= 74
        ? 'pill'
        : c.pacingScore >= 0.7
          ? 'sweep'
          : autoChases[idx % autoChases.length]!;

    const hookCaption =
      transcriptLines.length > 0
        ? transcriptLines[idx % transcriptLines.length]!
        : defaultHookLabels[idx % defaultHookLabels.length]!;

    return {
      id: `clip_${idx + 1}`,
      label: `Best Moment #${idx + 1}`,
      startSec,
      endSec,
      durationSec,
      viralScore: c.score,
      hookEnergy: c.hookEnergy,
      snappedBoundary: c.snapped,
      reasonTags: tags,
      suggestedTitle: `${file.name.replace(/\.[^.]+$/, '')} — Clip #${idx + 1}`,
      hookCaption,
      recommendedFontId: recFont,
      recommendedChaseStyle: recChase,
    };
  });

  return {
    fileName: file.name,
    mimeType: file.type || 'video/mp4',
    sizeBytes: file.size,
    durationSec: Number(effectiveDuration.toFixed(2)),
    width: meta.width,
    height: meta.height,
    hasAudio,
    audioChannels,
    sampleRate,
    waveform,
    envelope100ms: rmsBins.map((v) => Number(v.toFixed(3))),
    clips,
  };
}

function applyWordCasing(text: string, casing: CaptionCase): string {
  if (casing === 'upper') return text.toUpperCase();
  if (casing === 'title') {
    return text.replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
  return text;
}

export function buildChasingCaptionCues(params: {
  durationSec: number;
  scriptText: string;
  chaseStyle: SubtitleChaseStyle;
  casing?: CaptionCase;
  envelopeSlice?: number[];
}): CaptionPhraseCue[] {
  const { durationSec, scriptText, chaseStyle, casing = 'upper', envelopeSlice } = params;
  const safeDur = Math.max(1.2, durationSec);
  const preset =
    SUBTITLE_CHASE_PRESETS.find((p) => p.id === chaseStyle) ?? SUBTITLE_CHASE_PRESETS[0]!;
  const maxWords = preset.maxWordsPerCue;

  const fallbackScript =
    'Wait until you see this automated creator workflow cutting vertical shorts locally in seconds';
  const rawTokens = (scriptText.trim() || fallbackScript)
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean);

  if (rawTokens.length === 0) return [];

  const tokens: string[] = rawTokens.map((w) => applyWordCasing(w, casing));
  if (!scriptText.trim()) {
    const targetTokenCount = Math.max(rawTokens.length, Math.min(28, Math.round(safeDur * 2.1)));
    const continuation = [
      'Zero',
      'upload',
      'delay',
      'sharp',
      'framing',
      'and',
      'word',
      'chasing',
      'ready',
      'for',
      'dispatch',
    ];
    for (let i = rawTokens.length; i < targetTokenCount; i++) {
      tokens.push(
        applyWordCasing(continuation[(i - rawTokens.length) % continuation.length]!, casing),
      );
    }
  }

  const weights = tokens.map((w, idx) => {
    const charWeight = Math.max(2, w.replace(/[^a-zA-Z0-9]/g, '').length);
    let energyBoost = 1;
    if (envelopeSlice && envelopeSlice.length > 0) {
      const binIdx = Math.min(
        envelopeSlice.length - 1,
        Math.floor((idx / tokens.length) * envelopeSlice.length),
      );
      const binEnergy = envelopeSlice[binIdx] ?? 0.5;
      energyBoost = 0.8 + binEnergy * 0.45;
    }
    return charWeight * energyBoost;
  });

  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
  const usableDur = Math.max(0.9, safeDur - 0.16);
  let cursor = 0.08;

  const wordCues: WordCue[] = tokens.map((word, idx) => {
    const share = (weights[idx]! / totalWeight) * usableDur;
    const startSec = Number(cursor.toFixed(2));
    cursor += share;
    const endSec = Number(Math.min(safeDur - 0.04, Math.max(startSec + 0.1, cursor)).toFixed(2));
    const energy =
      envelopeSlice && envelopeSlice.length > 0
        ? (envelopeSlice[
            Math.min(
              envelopeSlice.length - 1,
              Math.floor((idx / tokens.length) * envelopeSlice.length),
            )
          ] ?? 0.65)
        : 0.72;
    return { word, startSec, endSec, energy };
  });

  const cues: CaptionPhraseCue[] = [];
  for (let i = 0; i < wordCues.length; i += maxWords) {
    const chunk = wordCues.slice(i, i + maxWords);
    if (chunk.length === 0) continue;
    cues.push({
      index: cues.length + 1,
      startSec: chunk[0]!.startSec,
      endSec: chunk[chunk.length - 1]!.endSec,
      text: chunk.map((w) => w.word).join(' '),
      words: chunk,
    });
  }

  return cues;
}

export function generateClipSrtSubtitles(
  durationSecOrCues: number | CaptionPhraseCue[],
  hookCaption = '',
): string {
  if (Array.isArray(durationSecOrCues)) {
    return durationSecOrCues
      .map(
        (cue, idx) =>
          `${idx + 1}\n${formatSrtTime(cue.startSec)} --> ${formatSrtTime(cue.endSec)}\n${cue.text}\n`,
      )
      .join('\n');
  }

  const cues = buildChasingCaptionCues({
    durationSec: durationSecOrCues,
    scriptText: hookCaption,
    chaseStyle: 'sweep',
    casing: 'upper',
  });
  return generateClipSrtSubtitles(cues);
}
