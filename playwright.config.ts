import { defineConfig } from '@playwright/test'

// Run npm run build first. Exercise the exact files served to players.
const baseURL = 'http://127.0.0.1:5288'

export default defineConfig({
  testDir: './test',
  testMatch: '**/*.spec.ts',
  workers: 2,
  use: { baseURL, browserName: 'chromium', reducedMotion: 'reduce' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'phone',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 5288 --strictPort',
    port: 5288,
    reuseExistingServer: false,
  },
})
