import { defineConfig } from '@playwright/test';

// Parcours essentiels sur la base locale « rtn_test ». Le backend doit être compilé (npm run build).
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  use: { baseURL: 'http://localhost:9000', channel: 'chrome', locale: 'fr-FR' },
  webServer: [
    {
      command: 'npm run start:test-db',
      cwd: '../backend',
      url: 'http://127.0.0.1:3000/api/auth/me',
      ignoreHTTPSErrors: true,
      timeout: 240_000,
      reuseExistingServer: false,
    },
    {
      command: 'npx quasar dev --port 9000',
      url: 'http://localhost:9000',
      timeout: 300_000,
      reuseExistingServer: false,
    },
  ],
});
