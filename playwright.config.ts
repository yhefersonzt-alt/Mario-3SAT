import { defineConfig, devices } from '@playwright/test';

const liveURL = process.env.SAT3_TEST_URL;
const baseURL = new URL('./', liveURL ?? 'http://127.0.0.1:4173/').href;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 40_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: {
      chromiumSandbox: true,
      args: ['--disable-gpu'],
      ignoreDefaultArgs: ['--enable-unsafe-swiftshader', '--unsafely-disable-devtools-self-xss-warnings'],
    },
  },
  webServer: liveURL ? undefined : {
    command: 'node tools/serve.mjs --test',
    url: baseURL,
    timeout: 30_000,
  },
});
