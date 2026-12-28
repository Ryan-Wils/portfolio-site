import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

const windowsChrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browserPath =
  process.env['PORTFOLIO_BROWSER_EXECUTABLE'] ||
  (process.platform === 'win32' && existsSync(windowsChrome)
    ? windowsChrome
    : undefined);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 3,
  use: {
    baseURL: 'http://127.0.0.1:4200',
    launchOptions: { executablePath: browserPath },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm start -- --host 127.0.0.1',
    url: 'http://127.0.0.1:4200',
    reuseExistingServer: !process.env['CI'],
  },
});
