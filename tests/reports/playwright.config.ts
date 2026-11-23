import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  workers: 1,
  timeout: 45000,
  reporter: 'line',
  use: {
    baseURL: 'http://127.0.0.1:8086',
    channel: process.env.PLAYWRIGHT_CHANNEL ?? 'msedge',
    trace: 'off',
    acceptDownloads: true
  }
});
