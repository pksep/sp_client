/// <reference types="node" />
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:8086',
    browserName: 'chromium',
    channel: process.env.PLAYWRIGHT_CHANNEL,
    trace: 'retain-on-failure'
  },
  webServer: {
    command: 'bun vite --host 127.0.0.1 --port 8086 --strictPort',
    url: 'http://127.0.0.1:8086/tests/support-chat/fixture.html',
    reuseExistingServer: !process.env.CI
  }
});
