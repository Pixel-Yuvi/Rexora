// Dedicated Web Worker for CPU-bound 100ms PCM RMS envelope calculation
// Offloads audio waveform extraction from the main UI thread cleanly.

export interface EnvelopeWorkerRequest {
  id: number;
  channelData: Float32Array;
  sampleRate: number;
  effectiveDuration: number;
  binDuration: number;
}

export interface EnvelopeWorkerResponse {
  id: number;
  rmsBins: number[];
}

self.onmessage = (event: MessageEvent<EnvelopeWorkerRequest>) => {
  const { id, channelData, sampleRate, effectiveDuration, binDuration } = event.data;
  const numBins = Math.max(20, Math.ceil(effectiveDuration / binDuration));
  const samplesPerBin = Math.max(1, Math.floor(sampleRate * binDuration));
  const computed: number[] = [];
  let globalMax = 0.0001;

  for (let b = 0; b < numBins; b++) {
    const start = b * samplesPerBin;
    const end = Math.min(channelData.length, start + samplesPerBin);
    if (start >= channelData.length) {
      computed.push(0);
      continue;
    }
    let sumSq = 0;
    const step = Math.max(1, Math.floor((end - start) / 200));
    let count = 0;
    for (let i = start; i < end; i += step) {
      const v = channelData[i] ?? 0;
      sumSq += v * v;
      count++;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, count));
    if (rms > globalMax) globalMax = rms;
    computed.push(rms);
  }

  const rmsBins = computed.map((v) => Math.max(0.05, Math.min(1, v / globalMax)));
  const response: EnvelopeWorkerResponse = { id, rmsBins };
  self.postMessage(response);
};
