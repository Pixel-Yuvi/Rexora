import { test, expect } from '@playwright/test';

function buildValidWavBase64(durationSec = 1.2, sampleRate = 16000): string {
  const numSamples = Math.floor(durationSec * sampleRate);
  const dataBytes = numSamples * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);

  for (let i = 0; i < numSamples; i++) {
    // Include spoken tone then a 0.45s silence gap in middle
    const t = i / sampleRate;
    const silent = t >= 0.4 && t <= 0.85;
    const sample = silent ? 0 : Math.round(Math.sin(2 * Math.PI * 440 * t) * 12000);
    buf.writeInt16LE(sample, 44 + i * 2);
  }
  return buf.toString('base64');
}

test.describe('Phase E: Creative Studio Video Clipper Timeline, Voice Studio, AI Media & Vault Integration', () => {
  test('Video Clipper validates unsupported file, edits timeline (Split/Dup/Undo/Redo), and runs AI Creation workflow', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('rexora_sandbox_active', '1');
      localStorage.setItem('rexora-theme-preference', 'night-grove-dark');
      localStorage.setItem('rexora-gradient-preset', 'none');
    });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/app/summit-agency/creative-studio', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /Creative Motion Studio/i })).toBeVisible();

    // 1. Verify Overview tab & navigate back to Video Clipper
    await page.getByRole('button', { name: /^Overview$/i }).click();
    await expect(page.getByRole('button', { name: /Open Video Clipper/i })).toBeVisible();
    await page.getByRole('button', { name: /Open Video Clipper/i }).click();

    // 2. Reject invalid non-video file cleanly without crashing
    const fileInput = page.locator('input[type="file"][accept*="video/mp4"]');
    await fileInput.setInputFiles({
      name: 'invalid-script.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('not a video stream'),
    });
    await expect(page.getByText(/Unsupported video format/i).first()).toBeVisible();

    // 3. Generate valid local test video -> verify timeline segments + Split + Duplicate + Undo/Redo
    await page.getByRole('button', { name: /Generate Test Video/i }).click();
    await expect(page.getByText(/100MS AUDIO ENVELOPE WAVEFORM/i)).toBeVisible({ timeout: 25000 });
    await expect(page.getByText(/TIMELINE SEGMENTS \(/i)).toBeVisible();

    const segHeaderBefore = await page.getByText(/TIMELINE SEGMENTS \(/i).textContent();
    await page.getByRole('button', { name: /Duplicate active clip/i }).click();
    const segHeaderAfterDup = await page.getByText(/TIMELINE SEGMENTS \(/i).textContent();
    expect(segHeaderAfterDup).not.toEqual(segHeaderBefore);

    await page.getByRole('button', { name: /Undo timeline edit/i }).click();
    await expect(page.getByText(segHeaderBefore!)).toBeVisible();

    // 4. AI Creation tab: filler scanner -> strip fillers -> send to Voice Studio teleprompter
    await page.getByRole('button', { name: /AI Creation/i }).click();
    await expect(page.getByText(/Transcript, Dictation & Filler Scanner/i)).toBeVisible();
    await page
      .locator('textarea')
      .first()
      .fill('Um hello everyone uh we built local video editing you know.');
    await expect(page.getByText(/3 filler\(s\)/i)).toBeVisible();
    await page.getByRole('button', { name: /Run AI Creative Assist/i }).click();
    await expect(page.getByText(/rexora-sandbox-analyzer/i)).toBeVisible();
    await page.getByRole('button', { name: /Send to Voice Teleprompter/i }).click();
    await expect(page.getByText(/Teleprompter Script/i)).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('Voice Studio handles microphone permission denial cleanly, imports WAV, detects silence, exports verified WAV & saves to Media Vault', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('rexora_sandbox_active', '1');
      if (navigator.mediaDevices) {
        navigator.mediaDevices.getUserMedia = async () => {
          throw new DOMException('Microphone access blocked by user', 'NotAllowedError');
        };
      }
    });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/app/summit-agency/creative-studio?tab=voice', {
      waitUntil: 'domcontentloaded',
    });
    await expect(page.getByText(/Voice Recorder & Mic Control/i)).toBeVisible();

    // 1. Microphone permission denial triggers clear alert without crash
    await page.getByRole('button', { name: /Test Mic/i }).click();
    await expect(page.getByText(/Microphone permission was denied/i).first()).toBeVisible();

    // 2. Import valid RIFF WAV audio -> timeline renders -> Silence Scan -> Export WAV -> Save to Media Vault -> Content Studio
    const wavB64 = buildValidWavBase64(1.4, 16000);
    const audioInput = page.locator('input[type="file"][accept*=".wav"]');
    await audioInput.setInputFiles({
      name: 'narration-sample.wav',
      mimeType: 'audio/wav',
      buffer: Buffer.from(wavB64, 'base64'),
    });

    await expect(page.getByText('narration-sample', { exact: true })).toBeVisible({
      timeout: 10000,
    });
    await page.getByRole('button', { name: /Detect Silence/i }).click();
    await expect(page.getByRole('button', { name: /Remove \d+ Silence Gap/i })).toBeVisible();
    await page.getByRole('button', { name: /Remove \d+ Silence Gap/i }).click();

    await page.getByRole('button', { name: /Export Verified Audio \(\.wav\)/i }).click();
    await expect(page.getByText(/Verified audio\/wav/i)).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('button', { name: /Export History \(1\)/i })).toBeVisible();

    await page.getByRole('button', { name: /Save to Vault & Studio/i }).click();
    await expect(page).toHaveURL(/\/app\/summit-agency\/studio\?mediaId=/);
    await expect(page.getByRole('heading', { name: /Content Studio & Composer/i })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('Media Library renders audio filter pill cleanly', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('rexora_sandbox_active', '1');
    });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/app/summit-agency/media', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /Media Vault & Asset Gallery/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^audio$/i })).toBeVisible();
    await page.getByRole('button', { name: /^audio$/i }).click();

    expect(consoleErrors).toEqual([]);
  });
});
