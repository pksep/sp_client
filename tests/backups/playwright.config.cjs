const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: '.',
  testMatch: '*.spec.cjs',
  workers: 1,
  reporter: 'list',
  timeout: 30000,
  outputDir: '../../test-results/backups',
  use: {
    baseURL: 'http://127.0.0.1:8106',
    browserName: 'chromium',
    serviceWorkers: 'block',
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    },
    viewport: { width: 1440, height: 900 },
    timezoneId: 'Asia/Yekaterinburg'
  },
  webServer: {
    cwd: require('node:path').resolve(__dirname, '../..'),
    command:
      'node_modules/.bin/vite --config tests/backups/vite.config.mjs --mode backups-fixture',
    url: 'http://127.0.0.1:8106/tests/backups/fixture.html',
    reuseExistingServer: !process.env.CI
  }
});
