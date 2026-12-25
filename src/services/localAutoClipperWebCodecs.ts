/* global VideoEncoder, AudioEncoder, VideoFrame, AudioData */
import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import {
  type CompileReelOptions,
  type RenderShortOptions,
  type RenderedShortResult,
  TRANSITION_PRESETS,
  resolveFontPreset,
} from './localAutoClipperPresets';
import { getFramingFilter } from './localAutoClipperSubtitles';

interface ClipSegmentSpec {
  startSec: number;
  endSec: number;
}

async function selectSupportedVideoCodec(
  width: number,
  height: number,
  framerate: number,
  bitrate: number,
): Promise<{
  webcodec: string;
  muxerCodec: 'avc' | 'vp9';
  hardwareAcceleration: 'no-preference' | 'prefer-software';
}> {
  if (typeof VideoEncoder === 'undefined') {
    throw new Error('WebCodecs VideoEncoder is not available in this browser.');
  }
  const candidates: Array<{ webcodec: string; muxerCodec: 'avc' | 'vp9' }> = [
    { webcodec: 'avc1.42001f', muxerCodec: 'avc' },
    { webcodec: 'avc1.4d002a', muxerCodec: 'avc' },
    { webcodec: 'avc1.640028', muxerCodec: 'avc' },
    { webcodec: 'vp09.00.10.08', muxerCodec: 'vp9' },
  ];
  const accelModes: Array<'no-preference' | 'prefer-software'> = [
    'no-preference',
    'prefer-software',
  ];
  for (const hardwareAcceleration of accelModes) {
    for (const c of candidates) {
      try {
        const check = await VideoEncoder.isConfigSupported({
          codec: c.webcodec,
          width,
          height,
          bitrate,
          framerate,
          hardwareAcceleration,
        });
        if (check.supported) {
          return { ...c, hardwareAcceleration };
        }
      } catch {
        // Try next codec candidate
      }
    }
  }
  throw new Error('No supported WebCodecs video encoder profile (H.264/VP9) found in this browser.');
}

async function resolveLoadedDuration(video: HTMLVideoElement): Promise<number> {
  if (Number.isFinite(video.duration) && video.duration > 0) {
    return video.duration;
  }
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
          // ignore
        }
        resolve(dur);
      } else {
        reject(new Error('Could not determine source video duration.'));
      }
    };
    const onDur = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        finish(video.duration);
      }
    };
    const timer = setTimeout(() => finish(video.duration), 3000);
    video.addEventListener('durationchange', onDur);
    video.addEventListener('timeupdate', onDur);
    try {
      video.currentTime = 1e101;
    } catch {
      finish(NaN);
    }
  });
}

async function loadVideoElement(
  file: File,
): Promise<{ video: HTMLVideoElement; durationSec: number; revoke: () => void }> {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = url;

  const revoke = () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  };

  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Timed out loading source video metadata.'));
      }, 15000);
      video.onloadeddata = () => {
        clearTimeout(timer);
        resolve();
      };
      video.onerror = () => {
        clearTimeout(timer);
        reject(new Error('Failed to decode source video stream in browser.'));
      };
    });

    if (!video.videoWidth || !video.videoHeight) {
      throw new Error('No playable video track found in source file.');
    }
    const durationSec = await resolveLoadedDuration(video);
    return { video, durationSec, revoke };
  } catch (err) {
    revoke();
    throw err;
  }
}

async function seekVideoFrame(video: HTMLVideoElement, targetSec: number): Promise<void> {
  const maxSafe =
    Number.isFinite(video.duration) && video.duration > 0.05
      ? Math.max(0, video.duration - 0.02)
      : targetSec;
  const safeTime = Math.max(0, Math.min(maxSafe, targetSec));
  if (video.readyState >= 2 && Math.abs(video.currentTime - safeTime) < 0.015) {
    return;
  }
  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const cleanup = () => {
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
      clearTimeout(timer);
    };
    const onSeeked = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };
    const onError = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Video decoder error while seeking frame.'));
    };
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    }, 3000);
    video.addEventListener('seeked', onSeeked, { once: true });
    video.addEventListener('error', onError, { once: true });
    video.currentTime = safeTime;
  });
}

function drawReframedVideo(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  outW: number,
  outH: number,
  framing: RenderShortOptions['framing'],
  cropFocus: NonNullable<RenderShortOptions['cropFocus']>,
  scaleMultiplier = 1,
  offsetX = 0,
  offsetY = 0,
) {
  const vw = video.videoWidth || 960;
  const vh = video.videoHeight || 540;
  const focusRatio = cropFocus === 'left' ? 0.15 : cropFocus === 'right' ? 0.85 : 0.5;

  ctx.save();
  ctx.translate(offsetX + outW / 2, offsetY + outH / 2);
  ctx.scale(scaleMultiplier, scaleMultiplier);
  ctx.translate(-outW / 2, -outH / 2);

  if (framing === '9x16-blur') {
    const coverScale = Math.max(outW / vw, outH / vh);
    const bgW = vw * coverScale;
    const bgH = vh * coverScale;
    ctx.save();
    ctx.filter = 'blur(18px) brightness(0.65)';
    ctx.drawImage(video, (outW - bgW) / 2, (outH - bgH) / 2, bgW, bgH);
    ctx.restore();

    const fitScale = outW / vw;
    const fgH = vh * fitScale;
    ctx.drawImage(video, 0, (outH - fgH) / 2, outW, fgH);
  } else if (framing === '9x16-split') {
    const halfH = Math.floor(outH / 2);
    const sScale = Math.max(outW / vw, halfH / vh);
    const sw = vw * sScale;
    const sh = vh * sScale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, outW, halfH);
    ctx.clip();
    ctx.drawImage(video, 0, (halfH - sh) / 2, sw, sh);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, halfH, outW, outH - halfH);
    ctx.clip();
    ctx.drawImage(video, -(sw - outW) * 0.5, halfH + (halfH - sh) / 2, sw, sh);
    ctx.restore();
  } else if (framing === '16x9') {
    ctx.fillStyle = '#05090B';
    ctx.fillRect(0, 0, outW, outH);
    const fitScale = Math.min(outW / vw, outH / vh);
    const dw = vw * fitScale;
    const dh = vh * fitScale;
    ctx.drawImage(video, (outW - dw) / 2, (outH - dh) / 2, dw, dh);
  } else {
    const coverScale = Math.max(outW / vw, outH / vh);
    const dw = vw * coverScale;
    const dh = vh * coverScale;
    const dx = -(dw - outW) * focusRatio;
    const dy = -(dh - outH) * 0.5;
    ctx.drawImage(video, dx, dy, dw, dh);
  }

  ctx.restore();
}

function drawChasingSubtitleOverlay(
  ctx: CanvasRenderingContext2D,
  tSec: number,
  outW: number,
  outH: number,
  subtitles: RenderShortOptions['subtitles'],
) {
  if (
    !subtitles ||
    !subtitles.burnIntoVideo ||
    subtitles.chaseStyle === 'off' ||
    subtitles.cues.length === 0
  ) {
    return;
  }
  const activeCue = subtitles.cues.find((c) => tSec >= c.startSec && tSec <= c.endSec);
  if (!activeCue) return;

  const fontPreset = resolveFontPreset(subtitles.fontId, subtitles.recommendedFontId);
  const scale = Math.max(0.7, Math.min(1.5, subtitles.fontSizeScale || 1));
  const fontSize = Math.round((outH >= 1000 ? 44 : 32) * scale);
  const accentHex = subtitles.accentHex || fontPreset.defaultAccentHex || '#23C7AD';

  ctx.save();
  ctx.font = `800 ${fontSize}px ${fontPreset.cssFamily}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const yPos =
    subtitles.position === 'top'
      ? Math.round(outH * 0.14)
      : subtitles.position === 'center'
        ? Math.round(outH * 0.5)
        : Math.round(outH * 0.84);

  const words =
    activeCue.words.length > 0
      ? activeCue.words
      : [
          {
            word: activeCue.text,
            startSec: activeCue.startSec,
            endSec: activeCue.endSec,
            energy: 1,
          },
        ];
  const gap = Math.round(fontSize * 0.34);
  const widths = words.map((w) => ctx.measureText(w.word).width);
  const totalWidth = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, words.length - 1);

  if (subtitles.chaseStyle === 'pill') {
    const padX = 22;
    const padY = 14;
    ctx.fillStyle = 'rgba(5, 9, 11, 0.78)';
    ctx.beginPath();
    ctx.roundRect(
      (outW - totalWidth) / 2 - padX,
      yPos - fontSize / 2 - padY,
      totalWidth + padX * 2,
      fontSize + padY * 2,
      14,
    );
    ctx.fill();
  }

  let cursorX = (outW - totalWidth) / 2;
  words.forEach((w, idx) => {
    const isActive = tSec >= w.startSec && tSec <= w.endSec;
    const passed = tSec > w.endSec;
    const wWidth = widths[idx]!;
    const drawY = isActive && subtitles.chaseStyle === 'bounce' ? yPos - 6 : yPos;

    if (isActive && subtitles.chaseStyle === 'pill') {
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.roundRect(cursorX - 8, drawY - fontSize / 2 - 4, wWidth + 16, fontSize + 8, 8);
      ctx.fill();
    }

    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(5, 9, 11, 0.92)';
    ctx.strokeText(w.word, cursorX, drawY);

    ctx.fillStyle = isActive
      ? subtitles.chaseStyle === 'pill'
        ? '#05090B'
        : accentHex
      : passed
        ? '#FFFFFF'
        : 'rgba(255, 255, 255, 0.78)';
    ctx.fillText(w.word, cursorX, drawY);

    if (isActive && subtitles.chaseStyle === 'underline') {
      ctx.fillStyle = accentHex;
      ctx.fillRect(cursorX, drawY + fontSize * 0.52, wWidth, 4);
    }

    cursorX += wWidth + gap;
  });

  ctx.restore();
}

async function encodeDecodedStereoAudio(
  decoded: AudioBuffer,
  segments: ClipSegmentSpec[],
  transitionSec: number,
  muxer: Muxer<ArrayBufferTarget>,
  onLog?: (line: string) => void,
): Promise<boolean> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return false;
  }

  let audioFatal: Error | null = null;
  const channels = 2;
  const sampleRate = 48000;
  const encoder = new AudioEncoder({
    output: (chunk, meta) => {
      muxer.addAudioChunk(chunk, meta);
    },
    error: (err) => {
      audioFatal = err;
      onLog?.(`AudioEncoder notice: ${err.message}`);
    },
  });

  try {
    encoder.configure({
      codec: 'mp4a.40.2',
      sampleRate,
      numberOfChannels: channels,
      bitrate: 128_000,
    });

    const chunkSamples = 1024;
    let outputOffsetSamples = 0;

    for (let sIdx = 0; sIdx < segments.length; sIdx++) {
      const seg = segments[sIdx]!;
      const segDur = Math.max(0.1, seg.endSec - seg.startSec);
      const startSample = outputOffsetSamples;
      const totalSegSamples = Math.min(
        Math.max(0, decoded.length - startSample),
        Math.floor(segDur * sampleRate),
      );
      const fadeSamples =
        sIdx > 0 && transitionSec > 0
          ? Math.min(Math.floor(transitionSec * sampleRate), totalSegSamples)
          : 0;

      for (let off = 0; off < totalSegSamples; off += chunkSamples) {
        if (audioFatal) throw audioFatal;
        const count = Math.min(chunkSamples, totalSegSamples - off);
        const planar = new Float32Array(count * channels);
        for (let ch = 0; ch < channels; ch++) {
          const srcData = decoded.getChannelData(Math.min(ch, decoded.numberOfChannels - 1));
          for (let i = 0; i < count; i++) {
            const sampleIdx = startSample + off + i;
            let val = srcData[sampleIdx] ?? 0;
            if (fadeSamples > 0 && off + i < fadeSamples) {
              val *= (off + i) / fadeSamples;
            }
            planar[ch * count + i] = val;
          }
        }

        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate,
          numberOfFrames: count,
          numberOfChannels: channels,
          timestamp: Math.round((outputOffsetSamples / sampleRate) * 1_000_000),
          data: planar,
        });
        try {
          encoder.encode(audioData);
        } finally {
          audioData.close();
        }
        outputOffsetSamples += count;
      }
    }

    await encoder.flush();
    return !audioFatal;
  } catch (err) {
    onLog?.(`Audio mux skipped: ${err instanceof Error ? err.message : String(err)}`);
    return false;
  } finally {
    if (encoder.state !== 'closed') {
      encoder.close();
    }
  }
}

export async function renderSegmentsWithWebCodecs(params: {
  file: File;
  segments: ClipSegmentSpec[];
  framing: RenderShortOptions['framing'];
  cropFocus?: RenderShortOptions['cropFocus'];
  transition?: RenderShortOptions['transition'];
  transitionDurationSec?: number;
  resolutionScale?: '720p' | '1080p';
  subtitles?: RenderShortOptions['subtitles'];
  hasAudio?: boolean;
  signal?: AbortSignal;
  onProgress?: (percent: number, stage: string) => void;
  onLog?: (line: string) => void;
}): Promise<RenderedShortResult> {
  const {
    file,
    segments,
    framing,
    cropFocus = 'center',
    transition = 'cut',
    transitionDurationSec = 0.4,
    resolutionScale = '720p',
    subtitles,
    hasAudio = true,
    signal,
    onProgress,
    onLog,
  } = params;

  const assertNotCancelled = () => {
    if (signal?.aborted) {
      throw new DOMException('Render cancelled by user', 'AbortError');
    }
  };
  assertNotCancelled();

  if (!segments || segments.length === 0) {
    throw new Error('At least one clip segment is required to render MP4.');
  }
  const baseSpec = getFramingFilter(framing, cropFocus);
  const scaleFactor = resolutionScale === '1080p' ? 1.5 : 1;
  const targetSpec = {
    ...baseSpec,
    width: Math.round((baseSpec.width * scaleFactor) / 2) * 2,
    height: Math.round((baseSpec.height * scaleFactor) / 2) * 2,
  };
  const fps = 24;
  const bitrate = resolutionScale === '1080p' ? 4_500_000 : 2_400_000;

  onProgress?.(12, 'Initializing MIT WebCodecs + mp4-muxer pipeline...');
  onLog?.(`Probing WebCodecs encoder for ${targetSpec.width}x${targetSpec.height} @ ${fps}fps`);

  const codecInfo = await selectSupportedVideoCodec(
    targetSpec.width,
    targetSpec.height,
    fps,
    bitrate,
  );
  const { video, durationSec: sourceDurationSec, revoke } = await loadVideoElement(file);
  let videoEncoder: VideoEncoder | null = null;

  try {
    const normalizedSegments = segments.map((s) => {
      const startSec = Math.max(0, Number.isFinite(s.startSec) ? s.startSec : 0);
      if (startSec >= sourceDurationSec - 0.05) {
        throw new Error(
          `Clip start (${startSec.toFixed(1)}s) is beyond source video duration (${sourceDurationSec.toFixed(1)}s).`,
        );
      }
      const rawEnd = Number.isFinite(s.endSec) ? s.endSec : sourceDurationSec;
      const endSec = Math.min(sourceDurationSec, Math.max(startSec + 0.2, rawEnd));
      return { startSec, endSec };
    });
    const totalDurationSec = Number(
      normalizedSegments.reduce((acc, s) => acc + (s.endSec - s.startSec), 0).toFixed(2),
    );
    const totalFrames = Math.max(1, Math.round(totalDurationSec * fps));

    const canvas = document.createElement('canvas');
    canvas.width = targetSpec.width;
    canvas.height = targetSpec.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable for WebCodecs rendering.');
    }

    let audioNote: string | undefined;
    const resampledBuffer = await (async () => {
      if (!hasAudio) {
        audioNote = 'Source video has no audio track.';
        return null;
      }
      if (file.size > 150 * 1024 * 1024) {
        audioNote = 'Audio decode skipped (>150 MB browser buffer safeguard).';
        onLog?.(audioNote);
        return null;
      }
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const OfflineCtx = window.OfflineAudioContext;
        if (
          !AudioCtx ||
          !OfflineCtx ||
          typeof AudioEncoder === 'undefined' ||
          typeof AudioData === 'undefined'
        ) {
          audioNote = 'WebCodecs AudioEncoder unavailable in this browser.';
          return null;
        }
        const aCheck = await AudioEncoder.isConfigSupported({
          codec: 'mp4a.40.2',
          sampleRate: 48000,
          numberOfChannels: 2,
          bitrate: 128_000,
        });
        if (!aCheck.supported) {
          audioNote = 'AAC (mp4a.40.2) encoder unsupported in this browser.';
          onLog?.(audioNote);
          return null;
        }

        const audioCtx = new AudioCtx();
        let decoded: AudioBuffer;
        try {
          const buf = await file.arrayBuffer();
          decoded = await audioCtx.decodeAudioData(buf);
        } finally {
          await audioCtx.close().catch(() => undefined);
        }

        if (decoded.numberOfChannels === 0 || decoded.length === 0) {
          audioNote = 'Source audio track is empty.';
          return null;
        }

        const targetRate = 48000;
        const offlineSamples = Math.max(1, Math.ceil(totalDurationSec * targetRate));
        const offline = new OfflineCtx(2, offlineSamples, targetRate);
        let outCursor = 0;
        for (const s of normalizedSegments) {
          const segDur = Math.max(0.05, Math.min(s.endSec, decoded.duration) - s.startSec);
          if (segDur <= 0 || s.startSec >= decoded.duration) continue;
          const src = offline.createBufferSource();
          src.buffer = decoded;
          src.connect(offline.destination);
          src.start(outCursor, s.startSec, segDur);
          outCursor += segDur;
        }
        if (outCursor <= 0) {
          audioNote = 'Selected range falls outside decoded audio duration.';
          return null;
        }
        return await offline.startRendering();
      } catch (err) {
        audioNote = `Audio pre-decode skipped: ${err instanceof Error ? err.message : String(err)}`;
        onLog?.(audioNote);
        return null;
      }
    })();

    const muxAudioConfig:
      { codec: 'aac'; sampleRate: number; numberOfChannels: number } | undefined = resampledBuffer
      ? { codec: 'aac', sampleRate: 48000, numberOfChannels: 2 }
      : undefined;

    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: {
        codec: codecInfo.muxerCodec,
        width: targetSpec.width,
        height: targetSpec.height,
      },
      ...(muxAudioConfig ? { audio: muxAudioConfig } : {}),
      fastStart: 'in-memory',
    });

    let fatalEncoderError: Error | null = null;
    videoEncoder = new VideoEncoder({
      output: (chunk, meta) => {
        muxer.addVideoChunk(chunk, meta);
      },
      error: (err) => {
        fatalEncoderError = err;
        onLog?.(`VideoEncoder error: ${err.message}`);
      },
    });

    videoEncoder.configure({
      codec: codecInfo.webcodec,
      width: targetSpec.width,
      height: targetSpec.height,
      bitrate,
      framerate: fps,
      hardwareAcceleration: codecInfo.hardwareAcceleration,
    });

    const burnSubtitlesOk = Boolean(
      subtitles &&
      subtitles.burnIntoVideo &&
      subtitles.chaseStyle !== 'off' &&
      subtitles.cues.length > 0,
    );
    const tPreset = TRANSITION_PRESETS.find((t) => t.id === transition) ?? TRANSITION_PRESETS[0]!;
    const transDur = tPreset.xfadeName ? Math.min(0.75, Math.max(0.2, transitionDurationSec)) : 0;

    let encodedFrameIdx = 0;
    let segStartTimeline = 0;
    const frameDurationUs = Math.round(1_000_000 / fps);

    for (let sIdx = 0; sIdx < normalizedSegments.length; sIdx++) {
      const seg = normalizedSegments[sIdx]!;
      const segDur = seg.endSec - seg.startSec;
      const segFrames = Math.max(1, Math.round(segDur * fps));

      for (let f = 0; f < segFrames; f++) {
        assertNotCancelled();
        const localSec = (f / segFrames) * segDur;
        const targetSourceSec = seg.startSec + localSec;
        await seekVideoFrame(video, targetSourceSec);
        const timelineSec = segStartTimeline + localSec;

        let scaleMult = 1;
        let offsetX = 0;
        let offsetY = 0;
        let fadeAlpha = 1;

        if (transDur > 0 && localSec < transDur) {
          const p = localSec / transDur;
          if (transition === 'zoomin') scaleMult = 1.18 - 0.18 * p;
          if (transition === 'slideleft') offsetX = (1 - p) * targetSpec.width * 0.28;
          if (transition === 'slideup') offsetY = (1 - p) * targetSpec.height * 0.22;
          if (transition === 'fade' || transition === 'fadewhite' || transition === 'radial')
            fadeAlpha = p;
        }

        ctx.fillStyle = transition === 'fadewhite' && fadeAlpha < 1 ? '#FFFFFF' : '#05090B';
        ctx.fillRect(0, 0, targetSpec.width, targetSpec.height);
        ctx.globalAlpha = fadeAlpha;
        drawReframedVideo(
          ctx,
          video,
          targetSpec.width,
          targetSpec.height,
          framing,
          cropFocus,
          scaleMult,
          offsetX,
          offsetY,
        );
        ctx.globalAlpha = 1;

        if (burnSubtitlesOk) {
          drawChasingSubtitleOverlay(
            ctx,
            timelineSec,
            targetSpec.width,
            targetSpec.height,
            subtitles,
          );
        }

        while (videoEncoder.encodeQueueSize > 8 && !fatalEncoderError) {
          assertNotCancelled();
          await new Promise<void>((r) => setTimeout(r, 8));
        }
        if (fatalEncoderError) {
          throw fatalEncoderError;
        }

        const frame = new VideoFrame(canvas, {
          timestamp: encodedFrameIdx * frameDurationUs,
          duration: frameDurationUs,
        });
        try {
          videoEncoder.encode(frame, { keyFrame: encodedFrameIdx % (fps * 2) === 0 });
        } finally {
          frame.close();
        }
        encodedFrameIdx += 1;

        if (encodedFrameIdx % 12 === 0 || encodedFrameIdx === totalFrames) {
          const pct = Math.min(
            88,
            Math.max(20, Math.round(20 + (encodedFrameIdx / totalFrames) * 68)),
          );
          onProgress?.(pct, `Encoding WebCodecs MP4 frame ${encodedFrameIdx}/${totalFrames}...`);
        }
      }
      segStartTimeline += segDur;
    }

    onProgress?.(90, 'Flushing WebCodecs H.264/MP4 encoder...');
    await videoEncoder.flush();
    videoEncoder.close();
    if (fatalEncoderError) {
      throw fatalEncoderError;
    }

    if (encodedFrameIdx === 0) {
      throw new Error('No video frames were encoded.');
    }

    let audioIncluded = false;
    if (muxAudioConfig && resampledBuffer) {
      assertNotCancelled();
      onProgress?.(94, 'Muxing AAC audio track...');
      audioIncluded = await encodeDecodedStereoAudio(
        resampledBuffer,
        normalizedSegments,
        transDur,
        muxer,
        onLog,
      );
      if (!audioIncluded && !audioNote) {
        audioNote = 'AAC audio encoding failed; exported video without audio.';
      }
    }

    assertNotCancelled();
    muxer.finalize();
    const buffer = target.buffer;
    if (!buffer || buffer.byteLength < 64) {
      throw new Error('WebCodecs MP4 verification failed: produced empty output buffer.');
    }
    const blob = new Blob([buffer], { type: 'video/mp4' });
    if (blob.size <= 0) {
      throw new Error('WebCodecs MP4 verification failed: 0-byte file generated.');
    }
    const url = URL.createObjectURL(blob);

    onProgress?.(100, 'WebCodecs MP4 Ready!');
    const suffix = normalizedSegments.length > 1 ? `reel_${transition}` : 'webcodecs_short';
    return {
      blob,
      url,
      filename: `${file.name.replace(/\.[^.]+$/, '')}_${suffix}_${targetSpec.aspectRatio.replace(':', 'x')}.mp4`,
      sizeBytes: blob.size,
      aspectRatio: targetSpec.aspectRatio,
      width: targetSpec.width,
      height: targetSpec.height,
      durationSec: totalDurationSec,
      filterCommand: `webcodecs(codec=${codecInfo.webcodec}, accel=${codecInfo.hardwareAcceleration}, ${targetSpec.width}x${targetSpec.height}, transition=${transition}, burnSubtitles=${burnSubtitlesOk}, audio=${audioIncluded})`,
      subtitlesBurned: burnSubtitlesOk,
      codec: codecInfo.webcodec,
      audioIncluded,
      audioNote,
      encodedFrames: encodedFrameIdx,
    };
  } finally {
    revoke();
    if (videoEncoder && videoEncoder.state !== 'closed') {
      videoEncoder.close();
    }
  }
}

export async function renderShortWithWebCodecs(
  options: RenderShortOptions,
): Promise<RenderedShortResult> {
  return renderSegmentsWithWebCodecs({
    file: options.file,
    segments: [{ startSec: options.startSec, endSec: options.endSec }],
    framing: options.framing,
    cropFocus: options.cropFocus,
    transition: options.transition,
    transitionDurationSec: options.transitionDurationSec,
    resolutionScale: options.resolutionScale,
    subtitles: options.subtitles,
    hasAudio: options.hasAudio,
    signal: options.signal,
    onProgress: options.onProgress,
    onLog: options.onLog,
  });
}

export async function compileHighlightReelWithWebCodecs(
  options: CompileReelOptions,
): Promise<RenderedShortResult> {
  if (!options.segments || options.segments.length === 0) {
    throw new Error('At least one segment is required to compile a reel.');
  }
  if (options.segments.length > 10) {
    throw new Error('Reel compilation supports up to 10 segments per render.');
  }
  return renderSegmentsWithWebCodecs({
    file: options.file,
    segments: options.segments.map((s) => ({ startSec: s.startSec, endSec: s.endSec })),
    framing: options.framing,
    cropFocus: options.cropFocus,
    transition: options.transition,
    transitionDurationSec: options.transitionDurationSec,
    resolutionScale: options.resolutionScale,
    subtitles: options.subtitles,
    hasAudio: options.hasAudio,
    signal: options.signal,
    onProgress: options.onProgress,
    onLog: options.onLog,
  });
}
