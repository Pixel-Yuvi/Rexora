import { test, expect } from '@playwright/test';
import path from 'path';

test.describe('Rexora Upgraded Workflows & Visual Checks', () => {
  const screenshotDir = path.resolve(process.cwd(), 'design/screenshots/playwright');

  test('Login & Demo Sandbox flow sets zero forged JWT tokens', async ({ page, isMobile }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.addInitScript(() => {
      sessionStorage.setItem('rexora_sandbox_active', '1');
      localStorage.setItem('rexora-theme-preference', 'night-grove-dark');
      localStorage.setItem('rexora-gradient-preset', 'none');
    });
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /Workspace Overview/i })).toBeVisible();
    await page.waitForTimeout(260);
    await page.screenshot({
      path: path.join(screenshotDir, isMobile ? '12-login-mobile.png' : '12-login-desktop.png'),
    });

    await page.getByRole('button', { name: /Enter Interactive Demo Sandbox/i }).click();
    await expect(page.getByRole('heading', { name: /Operations Cockpit/i })).toBeVisible();

    const storedToken = await page.evaluate(() => localStorage.getItem('rexora_access_token'));
    expect(storedToken).toBeNull();
    expect(consoleErrors).toEqual([]);
  });

  test('Creative Studio canvas renders, scrubs, and hands off asset to Content Studio', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('rexora_sandbox_active', '1');
    });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/app/summit-agency/creative-studio', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /Creative Motion Studio/i })).toBeVisible();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(screenshotDir, '13-creative-studio.png') });

    await page.getByRole('button', { name: /3D Motion Generator/i }).click();
    await page.getByRole('button', { name: /Instagram Reels Hook/i }).click();
    await page.waitForTimeout(200);
    await page.getByRole('button', { name: /Save & Open in Content Studio/i }).click();

    await expect(page).toHaveURL(/\/app\/summit-agency\/studio\?mediaId=/);
    await expect(page.getByRole('heading', { name: /Content Studio & Composer/i })).toBeVisible();

    // Test Master -> Per-Platform Variation + Adapt All Channels
    await page.getByRole('button', { name: /Adapt All Channels/i }).click();
    await page.getByRole('button', { name: /^instagram(\s+Custom variation active)?$/i }).click();
    await expect(page.getByText(/INSTAGRAM Custom Variation/i)).toBeVisible();
    await page.screenshot({ path: path.join(screenshotDir, '14-content-studio-overrides.png') });

    expect(consoleErrors).toEqual([]);
  });

  test('Calendar month stepper and views update dynamically with zero horizontal overflow', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('rexora_sandbox_active', '1');
    });
    await page.goto('/app/summit-agency/calendar', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /Visual Publishing Calendar/i })).toBeVisible();

    await expect(page.getByRole('button', { name: 'November 2026' })).toBeVisible();
    await page.getByRole('button', { name: 'Next month' }).click();
    await expect(page.getByRole('button', { name: 'December 2026' })).toBeVisible();
    await page.getByRole('button', { name: 'Previous month' }).click();
    await expect(page.getByRole('button', { name: 'November 2026' })).toBeVisible();

    await page.getByRole('button', { name: /^week$/i }).click();
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(screenshotDir, '15-calendar-week.png') });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    expect(overflow).toBeFalsy();
  });

  test('WebCodecs Auto-Clipper detects Best Moments, Auto-Font, Subtitle Chasing, Transitions & renders MP4 locally', async ({
    page,
    isMobile,
  }) => {
    test.skip(Boolean(isMobile), 'Run full WebCodecs MP4 render once on Desktop Chrome');
    test.setTimeout(90000);

    await page.addInitScript(() => {
      sessionStorage.setItem('rexora_sandbox_active', '1');
    });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/app/summit-agency/creative-studio', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /Creative Motion Studio/i })).toBeVisible();

    // Verify Auto-Font, Subtitle Chasing & Transitions controls render cleanly
    await page.getByRole('button', { name: /Shorts Punch/i }).click();
    await page.getByRole('button', { name: /Active Pill Pop/i }).click();
    await page.getByRole('button', { name: /Whip Pan Left/i }).click();
    await page.getByRole('button', { name: /WebCodecs Recipe/i }).click();
    await expect(page.getByText(/GENERATED WEBCODECS PIPELINE/i)).toBeVisible();

    // Generate 10s local multi-beat video & run 100ms AI Best Moment detection
    await page.getByRole('button', { name: /Generate Test Video/i }).click();
    await expect(page.getByText(/100MS AUDIO ENVELOPE WAVEFORM/i)).toBeVisible({ timeout: 25000 });
    await expect(page.getByText(/Best Moment #1/i).first()).toBeVisible();

    // Render Short via real local WebCodecs + mp4-muxer (MIT) with Canvas subtitle chasing
    await page.getByRole('button', { name: /Render Short via WebCodecs/i }).click();
    await expect(page.getByText(/MP4 Ready \(9:16\)/i)).toBeVisible({ timeout: 60000 });
    await page.screenshot({ path: path.join(screenshotDir, '16-webcodecs-clipper-rendered.png') });

    expect(consoleErrors).toEqual([]);
  });
});
