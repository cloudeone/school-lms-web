import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: 0,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://127.0.0.1:3105',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npx next start -H 127.0.0.1 -p 3105',
    url: 'http://127.0.0.1:3105',
    reuseExistingServer: false,
    timeout: 60000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 5'], channel: 'chrome' },
    },
  ],
});
