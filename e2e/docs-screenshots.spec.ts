import { test } from '@playwright/test';
import fs from 'fs';
import path from 'path';

/**
 * Captures the screenshots used by README.md and docs/user/*.
 *
 * Runs only when CAPTURE_DOCS=1 so the normal CI suite stays fast:
 *   CAPTURE_DOCS=1 npx playwright test e2e/docs-screenshots.spec.ts
 *
 * Every image comes from this repository's own build, in the demo sandbox,
 * with the sample dataset. No customer data is involved.
 */

const OUT_DIR = path.resolve(process.cwd(), 'docs/assets/screenshots');

const ROUTES = [
  { slug: 'overview', path: '/overview' },
  { slug: 'analytics', path: '/analytics' },
  { slug: 'accounts', path: '/accounts' },
  { slug: 'studio', path: '/studio' },
  { slug: 'calendar', path: '/calendar' },
  { slug: 'posts', path: '/posts' },
  { slug: 'media', path: '/media' },
  { slug: 'approvals', path: '/approvals' },
  { slug: 'team', path: '/team' },
  { slug: 'chat', path: '/chat' },
  { slug: 'notifications', path: '/notifications' },
  { slug: 'reports', path: '/reports' },
  { slug: 'settings', path: '/settings' },
  { slug: 'creative-studio', path: '/creative-studio' },
];

const VIEWPORTS = [
  { key: 'desktop', width: 1440, height: 900 },
  { key: 'mobile', width: 390, height: 844 },
];

test.describe('Documentation screenshots', () => {
  test.skip(!process.env.CAPTURE_DOCS, 'Set CAPTURE_DOCS=1 to capture documentation screenshots');

  test.beforeAll(() => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  });

  for (const viewport of VIEWPORTS) {
    test(`capture ${viewport.key}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.addInitScript(() => {
        sessionStorage.setItem('rexora_sandbox_active', '1');
        localStorage.setItem('rexora-theme-preference', 'dark');
      });

      for (const route of ROUTES) {
        await page.goto(`/app/summit-agency${route.path}`, { waitUntil: 'domcontentloaded' });
        await page
          .waitForLoadState('networkidle', { timeout: 8000 })
          .catch(() => undefined);
        await page.waitForTimeout(600);
        await page.screenshot({
          path: path.join(OUT_DIR, `${route.slug}-${viewport.key}.png`),
          fullPage: false,
        });
      }

      // Clipper and Voice Studio tabs, if the tab controls are reachable.
      for (const tab of ['clipper', 'voice'] as const) {
        try {
          await page.goto('/app/summit-agency/creative-studio', {
            waitUntil: 'domcontentloaded',
          });
          await page.waitForTimeout(500);
          const control = page
            .getByRole('tab', { name: new RegExp(tab, 'i') })
            .or(page.getByRole('button', { name: new RegExp(tab, 'i') }))
            .first();
          await control.click({ timeout: 4000 });
          await page.waitForTimeout(700);
          await page.screenshot({
            path: path.join(OUT_DIR, `${tab}-studio-${viewport.key}.png`),
            fullPage: false,
          });
        } catch {
          // Tab not present in this build; skip quietly.
        }
      }

      // Login screen lives outside the workspace shell.
      await page.goto('/login', { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(500);
      await page.screenshot({
        path: path.join(OUT_DIR, `login-${viewport.key}.png`),
        fullPage: false,
      });
    });
  }
});
