import { defineConfig, devices } from '@playwright/test'

// Smoke tests against the production build: `npm run build && npm run e2e`.
export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  // The checks read the Russian interface; the English one follows the browser language.
  use: { baseURL: 'http://localhost:4173/', trace: 'off', locale: 'ru-RU' },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173/', reuseExistingServer: !process.env.CI },
})
