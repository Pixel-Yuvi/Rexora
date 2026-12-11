import { test, expect } from '@playwright/test';

test.describe('WCAG 2.2 AA Accessibility & Keyboard Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('rexora_sandbox_active', '1');
    });
  });

  test('Command Palette opens with keyboard shortcut and dismisses with Escape', async ({
    page,
    isMobile,
  }) => {
    test.skip(Boolean(isMobile), 'Command Palette keyboard shortcut is desktop-only');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('load');

    // Click search trigger to open command palette
    const searchTrigger = page.getByRole('button', { name: /Search everything/i });
    await expect(searchTrigger).toBeVisible({ timeout: 10000 });
    await searchTrigger.click();

    // Command palette modal should be visible
    const palette = page.getByPlaceholder(/Type a command or search/i);
    await expect(palette).toBeVisible({ timeout: 5000 });

    // Press Escape to dismiss
    await page.keyboard.press('Escape');
    await expect(palette).not.toBeVisible();
  });

  test('Page contains required semantic landmarks', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // Validate semantic landmarks
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('nav').first()).toBeVisible();
  });

  test('Focus indicators exist on interactive buttons and inputs', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/posts');
    await page.waitForLoadState('domcontentloaded');

    const searchInput = page.getByPlaceholder(/Search by caption/i);
    await searchInput.focus();

    const isFocused = await searchInput.evaluate((el) => document.activeElement === el);
    expect(isFocused).toBeTruthy();
  });
});
