import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests/demo', timeout: 45000, fullyParallel: false, workers: 1, retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'output/demo-report' }]], outputDir: 'output/demo-results',
  use: { baseURL: process.env.DEMO_BASE_URL ?? 'http://127.0.0.1:3001', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.DEMO_BASE_URL ? undefined : { command: 'npx firebase emulators:start --only hosting --config firebase.demo.json --project demo-guidebook', url: 'http://127.0.0.1:3001/login/', reuseExistingServer: false, timeout: 120000 },
});
