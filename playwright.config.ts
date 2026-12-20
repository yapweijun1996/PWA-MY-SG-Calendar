import { defineConfig } from '@playwright/test';

const devPort = Number(process.env.CALENDAR_E2E_DEV_PORT ?? 5173);
const previewPort = Number(process.env.CALENDAR_E2E_PREVIEW_PORT ?? 4175);
const devUrl = `http://127.0.0.1:${devPort}`;
const previewUrl = `http://127.0.0.1:${previewPort}`;

export default defineConfig({
  testDir: './app/e2e',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: { channel: 'chrome', headless: true, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  projects: [
    { name: 'development', use: { baseURL: devUrl } },
    { name: 'production-preview', use: { baseURL: previewUrl } },
  ],
  webServer: [
    { command: `npm run dev:app -- --port ${devPort}`, url: devUrl, reuseExistingServer: false },
    { command: `npm run preview:app -- --port ${previewPort}`, url: previewUrl, reuseExistingServer: false },
  ],
});
