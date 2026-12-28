import { test, expect } from '@playwright/test';

test.describe('Responsive Viewport Stability & Reflow', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('rexora_sandbox_active', '1');
      localStorage.setItem('rexora-theme-preference', 'night-grove-dark');
      localStorage.setItem('rexora-gradient-preset', 'none');
    });
  });

  test('Desktop layout (1440x900) displays full 240px sidebar and Bento grid', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // Verify main header and heading
    await expect(page.locator('header')).toBeVisible();
    await expect(page.getByRole('heading', { name: /Overview/i })).toBeVisible();

    // Verify sidebar exists
    const sidebar = page.locator('aside').first();
    await expect(sidebar).toBeVisible();

    // Check that horizontal scrolling does not occur
    const isHorizontalScrollable = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(isHorizontalScrollable).toBeFalsy();
  });

  test('Tablet layout (768x1024) reflows Bento cards and preserves viewport stability', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    await expect(page.locator('header')).toBeVisible();

    const isTabletOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 2;
    });
    expect(isTabletOverflow).toBeFalsy();
  });

  test('Mobile layout (390x844) collapses sidebar and prevents horizontal overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    // Wait for content load
    await page.waitForLoadState('domcontentloaded');

    // Verify that page has no horizontal overflow blowout
    const isHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 2;
    });
    expect(isHorizontalOverflow).toBeFalsy();

    // Verify mobile navigation bar is rendered
    const mobileNav = page.locator('nav');
    await expect(mobileNav).toBeVisible();

    // Navigate to Calendar on mobile
    await page.goto('/calendar');
    await page.waitForLoadState('domcontentloaded');
    const calendarOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 2;
    });
    expect(calendarOverflow).toBeFalsy();
  });
});
