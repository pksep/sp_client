const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: '.',
  testMatch: '*.spec.cjs',
  workers: 1,
  reporter: 'list',
  timeout: 45000,
  outputDir: '../../test-results/variables',
  use: {
    baseURL: 'http://127.0.0.1:8098',
    browserName: 'chromium',
    serviceWorkers: 'block',
    launchOptions: { executablePath: '/snap/bin/chromium' },
    viewport: { width: 1280, height: 900 }
  },
  webServer: {
    cwd: require('node:path').resolve(__dirname, '../..'),
    command:
      'node_modules/.bin/vite --config tests/variables/vite.config.mjs --mode variables-fixture',
    url: 'http://127.0.0.1:8098/tests/variables/fixture.html',
    reuseExistingServer: false
  }
});
