import { defineConfig } from '@playwright/test';

// Parcours essentiels sur la base locale « rtn_test ». Le backend doit être compilé (npm run build).
const api = process.env['TEST_PORT_API'] ?? '3000';
const web = process.env['TEST_PORT_WEB'] ?? '9000';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  use: { baseURL: `http://localhost:${web}`, channel: 'chrome', locale: 'fr-FR' },
  webServer: [
    {
      command: 'npm run start:test-db',
      cwd: '../backend',
      url: `http://127.0.0.1:${api}/api/auth/me`,
      ignoreHTTPSErrors: true,
      timeout: 240_000,
      reuseExistingServer: false,
    },
    {
      command: `npx quasar dev --port ${web}`,
      url: `http://localhost:${web}`,
      timeout: 300_000,
      reuseExistingServer: false,
    },
  ],
});
