import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test.describe('Visual Quality & Route Verification', () => {
  const screenshotDir = path.resolve(process.cwd(), 'design/screenshots/playwright');

  test.beforeAll(() => {
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }
  });

  const routes = [
    { name: '01-dark-overview', path: '/', dark: true },
    { name: '02-light-overview', path: '/', dark: false },
    { name: '03-analytics', path: '/analytics', dark: true },
    { name: '04-accounts', path: '/accounts', dark: true },
    { name: '05-content-studio', path: '/studio', dark: true },
    { name: '06-calendar', path: '/calendar', dark: true },
    { name: '07-media-library', path: '/media', dark: true },
    { name: '08-approvals', path: '/approvals', dark: true },
    { name: '09-team', path: '/team', dark: true },
    { name: '10-chat', path: '/chat', dark: true },
    { name: '11-settings', path: '/settings', dark: true },
  ];

  for (const route of routes) {
    test(`Capture route ${route.name} (${route.path})`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route.path, { waitUntil: 'domcontentloaded' });
      await page.waitForLoadState('domcontentloaded');

      // Set theme mode
      if (!route.dark) {
        await page.evaluate(() => {
          document.documentElement.classList.remove('dark');
        });
      } else {
        await page.evaluate(() => {
          document.documentElement.classList.add('dark');
        });
      }

      await page.waitForTimeout(300); // Allow theme/motion to settle
      const fileTarget = path.join(screenshotDir, `${route.name}.png`);
      await page.screenshot({ path: fileTarget, fullPage: false });

      expect(fs.existsSync(fileTarget)).toBeTruthy();
      const stats = fs.statSync(fileTarget);
      expect(stats.size).toBeGreaterThan(10000); // Non-empty image
    });
  }
});
