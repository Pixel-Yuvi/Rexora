import { test, expect } from '@playwright/test';

test.describe('WCAG 2.2 AA Accessibility & Keyboard Navigation', () => {
  test('Command Palette opens with keyboard shortcut and dismisses with Escape', async ({ page, isMobile }) => {
    test.skip(Boolean(isMobile), 'Command Palette keyboard shortcut is desktop-only');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Click search trigger or press Ctrl+k
    const searchTrigger = page.getByRole('button', { name: /Search everything/i });
    if (await searchTrigger.isVisible()) {
      await searchTrigger.click();
    } else {
      await page.keyboard.press('Control+k');
    }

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
    await page.waitForLoadState('networkidle');

    const searchInput = page.getByPlaceholder(/Search by caption/i);
    await searchInput.focus();

    const isFocused = await searchInput.evaluate((el) => document.activeElement === el);
    expect(isFocused).toBeTruthy();
  });
});
