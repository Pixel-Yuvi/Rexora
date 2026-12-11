// Rexora Voice Studio — Pure Web Audio API + MediaRecorder + 16-bit PCM RIFF WAV Engine
// Zero GPL/AGPL dependencies: 100% original Rexora TypeScript.

export type VoicePresetId =
  | 'clean_narration'
  | 'podcast_voice'
  | 'presentation'
  | 'social_voiceover'
  | 'tutorial_voiceover'
  | 'interview_editing';

export interface VoicePresetSpec {
  id: VoicePresetId;
  label: string;
  description: string;
  highpassHz: number;
  warmthGainDb: number;
  presenceGainDb: number;
  demudGainDb: number;
  compressorThresholdDb: number;
  compressorRatio: number;
}

export const VOICE_PRESETS: VoicePresetSpec[] = [
  {
    id: 'clean_narration',
    label: 'Clean Narration',
    description: '85 Hz rumble filter + subtle 3 kHz clarity + gentle 2:1 leveling',
    highpassHz: 85,
    warmthGainDb: 0.5,
    presenceGainDb: 2.0,
    demudGainDb: -1.0,
    compressorThresholdDb: -18,
    compressorRatio: 2,
  },
  {
    id: 'podcast_voice',
    label: 'Podcast Voice',
    description: '90 Hz HPF + warm low shelf + 3.2 kHz presence + 3.5:1 broadcast compression',
    highpassHz: 90,
    warmthGainDb: 2.5,
    presenceGainDb: 3.0,
    demudGainDb: -2.0,
    compressorThresholdDb: -20,
    compressorRatio: 3.5,
  },
  {
    id: 'presentation',
    label: 'Presentation',
    description: '80 Hz HPF + crisp midrange articulation + light compression',
    highpassHz: 80,
    warmthGainDb: 0,
    presenceGainDb: 2.5,
    demudGainDb: -1.5,
    compressorThresholdDb: -17,
    compressorRatio: 2.2,
  },
  {
    id: 'social_voiceover',
    label: 'Social Video Voiceover',
    description: '100 Hz HPF + punchy 3.5 kHz hook cut + tight 4:1 compression',
    highpassHz: 100,
    warmthGainDb: 1.5,
    presenceGainDb: 3.5,
    demudGainDb: -2.5,
    compressorThresholdDb: -22,
    compressorRatio: 4,
  },
  {
    id: 'tutorial_voiceover',
    label: 'Tutorial Voiceover',
    description: '90 Hz HPF + gentle 2.8 kHz clarity for screen-recorded lessons',
    highpassHz: 90,
    warmthGainDb: 0.8,
    presenceGainDb: 2.2,
    demudGainDb: -1.0,
    compressorThresholdDb: -18,
    compressorRatio: 2.5,
  },
  {
    id: 'interview_editing',
    label: 'Interview Editing',
    description: '85 Hz HPF + de-mud 350 Hz + balanced 2.5:1 leveling',
    highpassHz: 85,
    warmthGainDb: 1.0,
    presenceGainDb: 1.8,
    demudGainDb: -2.0,
    compressorThresholdDb: -19,
    compressorRatio: 2.5,
  },
];

export interface SilenceRegion {
  startSec: number;
  endSec: number;
  durationSec: number;
}

export interface AudioProcessingOptions {
  presetId: VoicePresetId;
  gainMultiplier: number; // 0.25 .. 2.0
  fadeInSec: number;
  fadeOutSec: number;
  noiseReduction: boolean;
  normalizeAudio: boolean;
}

export interface VoiceTrackItem {
  id: string;
  label: string;
  role: 'main_voice' | 'voice_layer' | 'music' | 'sfx';
  buffer: AudioBuffer;
  volume: number; // 0..2
  muted: boolean;
  offsetSec: number;
  waveform: number[];
}

export interface ExportedAudioResult {
  blob: Blob;
  url: string;
  filename: string;
  mimeType: string;
  format: 'wav' | 'webm';
  sampleRate: number;
  channels: number;
  durationSec: number;
  sizeBytes: number;
}

export function probeVoiceCapabilities(): {
  hasAudioContext: boolean;
  hasMediaDevices: boolean;
  hasMediaRecorder: boolean;
  supportsWebmOpus: boolean;
  supportsMp4Audio: boolean;
  supportsSpeechRecognition: boolean;
} {
  const hasWindow = typeof window !== 'undefined';
  const AudioCtx =
    hasWindow &&
    (window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);
  const hasMediaDevices =
    hasWindow && typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);
  const hasMediaRecorder = hasWindow && typeof MediaRecorder !== 'undefined';
  const supportsWebmOpus = Boolean(
    hasMediaRecorder &&
    typeof MediaRecorder.isTypeSupported === 'function' &&
    (MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ||
      MediaRecorder.isTypeSupported('audio/webm')),
  );
  const supportsMp4Audio = Boolean(
    hasMediaRecorder &&
    typeof MediaRecorder.isTypeSupported === 'function' &&
    MediaRecorder.isTypeSupported('audio/mp4'),
  );
  const w = hasWindow
    ? (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
    : {};
  const supportsSpeechRecognition = Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  return {
    hasAudioContext: Boolean(AudioCtx),
    hasMediaDevices,
    hasMediaRecorder,
    supportsWebmOpus,
    supportsMp4Audio,
    supportsSpeechRecognition,
  };
}

export function computeAudioWaveformBars(buffer: AudioBuffer, bars = 96): number[] {
  const ch = buffer.getChannelData(0);
  if (!ch || ch.length === 0) return new Array<number>(bars).fill(0.08);
  const out: number[] = [];
  const step = Math.max(1, Math.floor(ch.length / bars));
  let maxPeak = 0.001;
  for (let b = 0; b < bars; b++) {
    const start = b * step;
    const end = Math.min(ch.length, start + step);
    let peak = 0;
    const subStep = Math.max(1, Math.floor((end - start) / 64));
    for (let i = start; i < end; i += subStep) {
      const a = Math.abs(ch[i] ?? 0);
      if (a > peak) peak = a;
    }
    if (peak > maxPeak) maxPeak = peak;
    out.push(peak);
  }
  return out.map((v) => Number(Math.max(0.06, Math.min(1, v / maxPeak)).toFixed(3)));
}

export async function decodeAudioBlobOrFile(input: Blob | File): Promise<AudioBuffer> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    throw new Error('Web Audio API AudioContext is unavailable in this browser.');
  }
  const ctx = new AudioCtx();
  try {
    const raw = await input.arrayBuffer();
    if (raw.byteLength === 0) {
      throw new Error('Audio input is empty (0 bytes).');
    }
    return await ctx.decodeAudioData(raw);
  } catch (err) {
    throw new Error(
      err instanceof Error && !/unable to decode/i.test(err.message)
        ? `Unsupported or unreadable audio format: ${err.message}`
        : 'Unsupported audio format: browser could not decode this audio stream.',
    );
  } finally {
    await ctx.close().catch(() => undefined);
  }
}

export function detectSilenceGaps(
  buffer: AudioBuffer,
  thresholdDb = -40,
  minGapSec = 0.35,
): SilenceRegion[] {
  const numChannels = buffer.numberOfChannels;
  const thresholdAmp = Math.pow(10, thresholdDb / 20);
  const binSec = 0.05;
  const binSamples = Math.max(1, Math.floor(buffer.sampleRate * binSec));
  const regions: SilenceRegion[] = [];

  let silentStartBin: number | null = null;
  const totalBins = Math.floor(buffer.length / binSamples);

  for (let b = 0; b < totalBins; b++) {
    const start = b * binSamples;
    const end = Math.min(buffer.length, start + binSamples);
    let maxRms = 0;
    for (let c = 0; c < numChannels; c++) {
      const ch = buffer.getChannelData(c);
      let sumSq = 0;
      for (let i = start; i < end; i++) {
        const s = ch[i] ?? 0;
        sumSq += s * s;
      }
      const rms = Math.sqrt(sumSq / Math.max(1, end - start));
      if (rms > maxRms) maxRms = rms;
    }
    if (maxRms < thresholdAmp) {
      if (silentStartBin === null) silentStartBin = b;
    } else if (silentStartBin !== null) {
      const dur = (b - silentStartBin) * binSec;
      if (dur >= minGapSec) {
        regions.push({
          startSec: Number((silentStartBin * binSec).toFixed(2)),
          endSec: Number((b * binSec).toFixed(2)),
          durationSec: Number(dur.toFixed(2)),
        });
      }
      silentStartBin = null;
    }
  }

  if (silentStartBin !== null) {
    const dur = (totalBins - silentStartBin) * binSec;
    if (dur >= minGapSec) {
      regions.push({
        startSec: Number((silentStartBin * binSec).toFixed(2)),
        endSec: Number((totalBins * binSec).toFixed(2)),
        durationSec: Number(dur.toFixed(2)),
      });
    }
  }

  return regions;
}

export function sliceAudioBuffer(
  buffer: AudioBuffer,
  startSec: number,
  endSec: number,
): AudioBuffer {
  const sr = buffer.sampleRate;
  const safeStart = Math.max(0, Math.min(buffer.duration - 0.1, startSec));
  const safeEnd = Math.max(safeStart + 0.1, Math.min(buffer.duration, endSec));
  const startSample = Math.floor(safeStart * sr);
  const endSample = Math.max(startSample + 1, Math.floor(safeEnd * sr));
  const frameCount = endSample - startSample;

  const out = new AudioBuffer({
    numberOfChannels: buffer.numberOfChannels,
    length: frameCount,
    sampleRate: sr,
  });
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    out.getChannelData(c).set(buffer.getChannelData(c).subarray(startSample, endSample));
  }
  return out;
}

export function concatAudioBuffers(parts: AudioBuffer[]): AudioBuffer {
  if (parts.length === 0) {
    throw new Error('Cannot join zero audio buffers.');
  }
  const sr = parts[0]!.sampleRate;
  const channels = Math.max(...parts.map((p) => p.numberOfChannels));
  const totalLen = parts.reduce((acc, p) => acc + p.length, 0);
  const out = new AudioBuffer({
    numberOfChannels: channels,
    length: Math.max(1, totalLen),
    sampleRate: sr,
  });

  let offset = 0;
  for (const part of parts) {
    for (let c = 0; c < channels; c++) {
      const src = part.getChannelData(Math.min(c, part.numberOfChannels - 1));
      out.getChannelData(c).set(src, offset);
    }
    offset += part.length;
  }
  return out;
}

export function cutSegmentFromAudioBuffer(
  buffer: AudioBuffer,
  cutStartSec: number,
  cutEndSec: number,
): AudioBuffer {
  const sr = buffer.sampleRate;
  const startSample = Math.max(0, Math.floor(cutStartSec * sr));
  const endSample = Math.min(buffer.length, Math.floor(cutEndSec * sr));
  if (startSample >= endSample) {
    throw new Error('Selection range must have End > Start before cutting.');
  }

  const left = startSample > 0 ? sliceAudioBuffer(buffer, 0, cutStartSec) : null;
  const right =
    endSample < buffer.length ? sliceAudioBuffer(buffer, cutEndSec, buffer.duration) : null;
  const keep = [left, right].filter((x): x is AudioBuffer => Boolean(x && x.length > 0));
  if (keep.length === 0) {
    throw new Error('Cannot cut the entire audio clip; leave at least 0.1s remaining.');
  }
  return concatAudioBuffers(keep);
}

export function removeSilenceFromAudioBuffer(
  buffer: AudioBuffer,
  gaps: SilenceRegion[],
): AudioBuffer {
  if (gaps.length === 0) return buffer;
  const kept: AudioBuffer[] = [];
  let cursor = 0;
  for (const g of gaps) {
    // Preserve 0.06s natural breathing tail on boundaries
    const keepEnd = Math.min(buffer.duration, g.startSec + 0.06);
    if (keepEnd - cursor > 0.05) {
      kept.push(sliceAudioBuffer(buffer, cursor, keepEnd));
    }
    cursor = Math.max(cursor, g.endSec - 0.06);
  }
  if (buffer.duration - cursor > 0.05) {
    kept.push(sliceAudioBuffer(buffer, cursor, buffer.duration));
  }
  return kept.length > 0 ? concatAudioBuffers(kept) : buffer;
}

export async function renderProcessedAudioBuffer(
  source: AudioBuffer,
  options: AudioProcessingOptions,
  targetSampleRate = 48000,
  targetChannels = 2,
): Promise<AudioBuffer> {
  const OfflineCtx = window.OfflineAudioContext;
  if (!OfflineCtx) {
    throw new Error('OfflineAudioContext is unavailable in this browser.');
  }
  const preset = VOICE_PRESETS.find((p) => p.id === options.presetId) ?? VOICE_PRESETS[0]!;
  const totalSamples = Math.max(1, Math.ceil(source.duration * targetSampleRate));
  const offline = new OfflineCtx(targetChannels, totalSamples, targetSampleRate);

  const srcNode = offline.createBufferSource();
  srcNode.buffer = source;

  // Genuine Biquad + Compressor DSP chain
  const highpass = offline.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = options.noiseReduction
    ? Math.max(preset.highpassHz, 95)
    : preset.highpassHz;

  const demud = offline.createBiquadFilter();
  demud.type = 'peaking';
  demud.frequency.value = 350;
  demud.Q.value = 1.4;
  demud.gain.value = preset.demudGainDb;

  const warmth = offline.createBiquadFilter();
  warmth.type = 'lowshelf';
  warmth.frequency.value = 130;
  warmth.gain.value = preset.warmthGainDb;

  const presence = offline.createBiquadFilter();
  presence.type = 'peaking';
  presence.frequency.value = 3100;
  presence.Q.value = 1.1;
  presence.gain.value = preset.presenceGainDb;

  const deHiss = offline.createBiquadFilter();
  deHiss.type = 'lowpass';
  deHiss.frequency.value = options.noiseReduction ? 12500 : 19500;

  const compressor = offline.createDynamicsCompressor();
  compressor.threshold.value = preset.compressorThresholdDb;
  compressor.ratio.value = preset.compressorRatio;
  compressor.attack.value = 0.008;
  compressor.release.value = 0.14;

  const masterGain = offline.createGain();
  const baseGain = Math.max(0.1, Math.min(2.5, options.gainMultiplier));
  const dur = source.duration;
  const fadeIn = Math.min(dur * 0.45, Math.max(0, options.fadeInSec));
  const fadeOut = Math.min(dur * 0.45, Math.max(0, options.fadeOutSec));

  if (fadeIn > 0.01) {
    masterGain.gain.setValueAtTime(0.001, 0);
    masterGain.gain.linearRampToValueAtTime(baseGain, fadeIn);
  } else {
    masterGain.gain.setValueAtTime(baseGain, 0);
  }
  if (fadeOut > 0.01) {
    const outStart = Math.max(fadeIn, dur - fadeOut);
    masterGain.gain.setValueAtTime(baseGain, outStart);
    masterGain.gain.linearRampToValueAtTime(0.001, dur);
  }

  srcNode
    .connect(highpass)
    .connect(demud)
    .connect(warmth)
    .connect(presence)
    .connect(deHiss)
    .connect(compressor)
    .connect(masterGain)
    .connect(offline.destination);

  srcNode.start(0);
  const rendered = await offline.startRendering();

  if (options.normalizeAudio) {
    let peak = 0;
    for (let c = 0; c < rendered.numberOfChannels; c++) {
      const data = rendered.getChannelData(c);
      for (let i = 0; i < data.length; i++) {
        const v = Math.abs(data[i]!);
        if (v > peak) peak = v;
      }
    }
    if (peak > 0.002) {
      const targetPeak = 0.891; // -1 dBFS
      const factor = targetPeak / peak;
      for (let c = 0; c < rendered.numberOfChannels; c++) {
        const data = rendered.getChannelData(c);
        for (let i = 0; i < data.length; i++) {
          data[i] = Math.max(-1, Math.min(1, data[i]! * factor));
        }
      }
    }
  }

  return rendered;
}

export async function mixVoiceTracksOffline(
  tracks: VoiceTrackItem[],
  sampleRate = 48000,
  channels = 2,
): Promise<AudioBuffer> {
  const active = tracks.filter((t) => !t.muted);
  if (active.length === 0) {
    throw new Error('All audio tracks are muted or empty. Unmute at least one track.');
  }
  const maxDur = Math.max(0.5, ...active.map((t) => t.offsetSec + t.buffer.duration));
  const OfflineCtx = window.OfflineAudioContext;
  const offline = new OfflineCtx(channels, Math.ceil(maxDur * sampleRate), sampleRate);

  for (const track of active) {
    const src = offline.createBufferSource();
    src.buffer = track.buffer;
    const g = offline.createGain();
    g.gain.value = Math.max(0, Math.min(2, track.volume));
    src.connect(g).connect(offline.destination);
    src.start(Math.max(0, track.offsetSec));
  }

  return await offline.startRendering();
}

export function encodeAudioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const dataBytes = length * numChannels * 2;
  const totalBytes = 44 + dataBytes;
  const ab = new ArrayBuffer(totalBytes);
  const view = new DataView(ab);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) {
      view.setUint8(offset + i, s.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true); // byte rate
  view.setUint16(32, numChannels * 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  let pos = 44;
  for (let i = 0; i < length; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(c)[i] ?? 0));
      view.setInt16(pos, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      pos += 2;
    }
  }

  return new Blob([ab], { type: 'audio/wav' });
}

export async function exportVoiceBuffer(
  buffer: AudioBuffer,
  options: {
    title: string;
    format: 'wav' | 'webm';
    sampleRate: 44100 | 48000;
    channels: 1 | 2;
    processing: AudioProcessingOptions;
  },
): Promise<ExportedAudioResult> {
  const processed = await renderProcessedAudioBuffer(
    buffer,
    options.processing,
    options.sampleRate,
    options.channels,
  );
  const baseName =
    options.title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'rexora-voice';

  if (options.format === 'wav') {
    const blob = encodeAudioBufferToWav(processed);
    if (blob.size <= 44) {
      throw new Error('WAV verification failed: generated empty audio payload.');
    }
    const url = URL.createObjectURL(blob);
    return {
      blob,
      url,
      filename: `${baseName}_${options.sampleRate}hz.wav`,
      mimeType: 'audio/wav',
      format: 'wav',
      sampleRate: processed.sampleRate,
      channels: processed.numberOfChannels,
      durationSec: Number(processed.duration.toFixed(2)),
      sizeBytes: blob.size,
    };
  }

  // Real WebM Opus export via MediaRecorder
  const caps = probeVoiceCapabilities();
  if (!caps.supportsWebmOpus) {
    throw new Error('Browser MediaRecorder does not support audio/webm;codecs=opus export.');
  }
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  await ctx.resume().catch(() => undefined);
  const dest = ctx.createMediaStreamDestination();
  const src = ctx.createBufferSource();
  src.buffer = processed;
  src.connect(dest);

  const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
    ? 'audio/webm;codecs=opus'
    : 'audio/webm';
  const recorder = new MediaRecorder(dest.stream, { mimeType: mime });
  const chunks: Blob[] = [];

  try {
    const done = new Promise<Blob>((resolve, reject) => {
      const safetyTimer = setTimeout(
        () => {
          if (recorder.state !== 'inactive') recorder.stop();
        },
        Math.ceil((processed.duration + 5) * 1000),
      );
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onerror = () => {
        clearTimeout(safetyTimer);
        reject(new Error('MediaRecorder failed while encoding WebM audio.'));
      };
      recorder.onstop = () => {
        clearTimeout(safetyTimer);
        resolve(new Blob(chunks, { type: 'audio/webm' }));
      };
    });
    recorder.start(100);
    src.start(0);
    src.onended = () => {
      if (recorder.state !== 'inactive') recorder.stop();
    };
    const blob = await done;
    if (blob.size === 0) {
      throw new Error('WebM export verification failed: produced 0-byte audio file.');
    }
    const url = URL.createObjectURL(blob);
    return {
      blob,
      url,
      filename: `${baseName}.webm`,
      mimeType: 'audio/webm',
      format: 'webm',
      sampleRate: processed.sampleRate,
      channels: processed.numberOfChannels,
      durationSec: Number(processed.duration.toFixed(2)),
      sizeBytes: blob.size,
    };
  } finally {
    dest.stream.getTracks().forEach((t) => t.stop());
    await ctx.close().catch(() => undefined);
  }
}
