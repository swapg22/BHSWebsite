import { defineConfig, devices } from '@playwright/test'

/** Screenshots for docs/editor-guide (not part of the test run). */
export default defineConfig({
  testDir: '.',
  testMatch: /\.shots\.ts$/,
  workers: 1,
  reporter: [['list']],
  use: { ...devices['Desktop Chrome'], channel: 'chrome', baseURL: 'http://localhost:3000', viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
})
