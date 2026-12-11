import type { DetectedHighlightClip } from './localAutoClipperPresets';

/**
 * Generates a real playable multi-beat demo video locally via Canvas + AudioContext + MediaRecorder
 * with distinct vocal-like speech bursts separated by natural pauses so VAD boundary snapping &
 * Multi-Moment compilation can be demonstrated immediately.
 */
export async function generateLocalTestSourceVideo(durationSec = 10): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const audioCtx = new AudioCtx();
  const dest = audioCtx.createMediaStreamDestination();

  // Schedule 3 energetic speech-like bursts separated by clean pauses for VAD boundary detection
  const now = audioCtx.currentTime;
  [0.8, 3.8, 6.8].forEach((offset, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210 + idx * 95, now + offset);
    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.32, now + offset + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.01, now + offset + 1.65);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now + offset);
    osc.stop(now + offset + 1.75);
  });

  const canvasStream = canvas.captureStream(24);
  const combinedStream = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...dest.stream.getAudioTracks(),
  ]);

  if (typeof MediaRecorder === 'undefined') {
    await audioCtx.close().catch(() => undefined);
    throw new Error('Local MediaRecorder API is unavailable in this browser');
  }

  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
    ? 'video/webm;codecs=vp8,opus'
    : 'video/webm';
  const recorder = new MediaRecorder(combinedStream, { mimeType });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  let rafId = 0;
  let stopTimer = 0;
  const startTime = performance.now();
  const drawFrame = () => {
    const elapsed = (performance.now() - startTime) / 1000;
    ctx.fillStyle = '#05090B';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4);
    const grad = ctx.createRadialGradient(480, 270, 20, 480, 270, 420);
    grad.addColorStop(0, `rgba(35, 199, 173, ${(0.22 + pulse * 0.22).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(5, 9, 11, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#E6EAEF';
    ctx.font = '700 40px Inter, sans-serif';
    ctx.fillText('REXORA LONG-FORM PODCAST SOURCE', 78, 220);

    ctx.fillStyle = '#23C7AD';
    ctx.font = '700 24px monospace';
    ctx.fillText(`WEBCODECS MIT DEMO • ${elapsed.toFixed(1)}s / ${durationSec}s`, 78, 280);

    for (let i = 0; i < 16; i++) {
      const h = 30 + Math.abs(Math.sin(elapsed * 5 + i * 0.5)) * 110;
      ctx.fillStyle = i % 3 === 0 ? '#55A9DE' : '#23C7AD';
      ctx.fillRect(78 + i * 50, 430 - h, 36, h);
    }

    if (elapsed < durationSec) {
      rafId = requestAnimationFrame(drawFrame);
    }
  };

  return new Promise<File>((resolve, reject) => {
    recorder.onerror = async () => {
      window.clearTimeout(stopTimer);
      cancelAnimationFrame(rafId);
      await audioCtx.close().catch(() => undefined);
      reject(new Error('Failed to synthesize local demo video stream'));
    };

    recorder.onstop = async () => {
      window.clearTimeout(stopTimer);
      cancelAnimationFrame(rafId);
      await audioCtx.close().catch(() => undefined);
      const blob = new Blob(chunks, { type: 'video/webm' });
      resolve(new File([blob], 'rexora_longform_podcast.webm', { type: 'video/webm' }));
    };

    recorder.start(200);
    rafId = requestAnimationFrame(drawFrame);
    stopTimer = window.setTimeout(() => {
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
    }, durationSec * 1000);
  });
}

export function getViralScoreBreakdown(clip: DetectedHighlightClip): {
  hook: number;
  pacing: number;
  audio: number;
} {
  const hook = Math.min(
    99,
    Math.max(72, Math.round(clip.hookEnergy * 0.45 + clip.viralScore * 0.55)),
  );
  const pacing = Math.min(
    98,
    Math.max(70, Math.round(clip.viralScore - 3 + (clip.durationSec <= 18 ? 4 : 0))),
  );
  const audio = Math.min(99, Math.max(74, clip.viralScore));
  return { hook, pacing, audio };
}
