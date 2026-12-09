import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 60000,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    headless: true,
    baseURL: 'http://localhost:4173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'Desktop Chrome',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'Mobile Viewport',
      use: {
        ...devices['Pixel 5'],
        channel: 'chrome',
        viewport: { width: 390, height: 844 },
      },
    },
  ],
  webServer: {
    command: 'npx next start -p 4173',
    port: 4173,
    reuseExistingServer: true,
    timeout: 45000,
    env: {
      ...process.env,
      SUPABASE_JWT_SECRET:
        process.env.SUPABASE_JWT_SECRET || 'playwright-local-test-secret-minimum-32-chars',
      TOKEN_ENCRYPTION_KEY:
        process.env.TOKEN_ENCRYPTION_KEY ||
        'fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210',
    },
  },
});
