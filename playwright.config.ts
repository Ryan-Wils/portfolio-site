import { defineConfig } from '@playwright/test';

const PORT = 4300;
const isCi = Boolean(process.env['CI']);

// Tests run against the production build, so they cover prerendering, hydration and the CSP.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 1 : 0,
  reporter: isCi ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: isCi ? undefined : 'chrome',
    launchOptions: { executablePath: process.env['BROWSER_PATH'] },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `npm run build && npx serve dist/rw-website/browser --listen ${PORT} --no-clipboard`,
    port: PORT,
    reuseExistingServer: false,
  },
});
