import { test, expect, type Page } from '@playwright/test';

const THEME_KEY = 'rexora-theme-preference';
const GRADIENT_KEY = 'rexora-gradient-preset';

/** The demo sandbox flag other specs use, set before the first navigation. */
async function enterDemo(page: Page): Promise<void> {
  await page.addInitScript(() => {
    sessionStorage.setItem('rexora_sandbox_active', '1');
    localStorage.setItem(THEME_KEY, 'night-grove-dark');
    localStorage.setItem(GRADIENT_KEY, 'none');
  });
}

async function openAppearance(page: Page): Promise<void> {
  await page.goto('/settings', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Theme & Appearance' }).click();
  await expect(page.getByText('Surface Theme')).toBeVisible();
}

test.describe('Theme system', () => {
  test('Night Grove dark is the default surface and a saved theme survives a reload', async ({ page }) => {
    await enterDemo(page);
    await openAppearance(page);

    const html = page.locator('html');
    await expect(html).toHaveClass(/dark/);
    await expect(page.getByRole('button', { name: /Day Grove/ })).toHaveClass(/border-primary/);

    await page.getByRole('button', { name: /Day Grove/ }).click();
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe('night-grove-dark');

    await page.getByRole('button', { name: /Day Grove Light/ }).click();
    await expect(html).toHaveClass(/light/);
    await expect(html).not.toHaveClass(/dark/);
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe('light');
  });

  test('studio light removes every dark surface class', async ({ page }) => {
    await enterDemo(page);
    await openAppearance(page);

    await page.getByRole('button', { name: /Studio Light/ }).click();
    const html = page.locator('html');
    await expect(html).not.toHaveClass(/luxury/);
    await expect(html).not.toHaveClass(/dark/);
    await expect(html).not.toHaveClass(/amoled/);
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe('light');
  });

  test('the champagne gradient persists and drives the primary token', async ({ page }) => {
    await enterDemo(page);
    await openAppearance(page);

    await page.getByRole('button', { name: /Champagne Gold/ }).click();
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-gradient', 'champagne');
    expect(await page.evaluate((key) => localStorage.getItem(key), GRADIENT_KEY)).toBe('champagne');

    const primary = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim().toLowerCase(),
    );
    expect(primary).toBe('#b08d57');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(html).toHaveAttribute('data-gradient', 'champagne');
  });
});

test.describe('Reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the tab indicator fits the active tab instead of covering the group', async ({ page }) => {
    await enterDemo(page);
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const group = page
      .getByRole('group')
      .filter({ has: page.getByRole('button', { name: '7D' }) });
    await expect(group).toBeVisible();

    await group.getByRole('button', { name: '30D' }).click();
    const active = group.getByRole('button', { name: '30D' });
    const indicator = group.locator('span[aria-hidden="true"]');
    await expect(indicator).toHaveCSS('opacity', '1');

    const groupBox = await group.boundingBox();
    const buttonBox = await active.boundingBox();
    const indicatorBox = await indicator.boundingBox();

    expect(groupBox).not.toBeNull();
    expect(buttonBox).not.toBeNull();
    expect(indicatorBox).not.toBeNull();

    // The old bug left the indicator at inset-0, covering the entire control.
    expect(indicatorBox!.width).toBeLessThan(groupBox!.width - 4);
    expect(indicatorBox!.width).toBeCloseTo(buttonBox!.width, 0);
  });
});
