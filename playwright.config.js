'use strict';
const os = require('node:os');
const path = require('node:path');
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './test/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    browserName: 'chromium',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node server.js',
    url: 'http://127.0.0.1:4173/api/health',
    env: {
      ...process.env,
      PORT: '4173',
      DATA_DIR: path.join(os.tmpdir(), `divya-raksha-playwright-${process.pid}`),
      SEED_DEMO: 'false',
    },
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
