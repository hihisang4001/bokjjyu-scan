import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';

const engine = process.env.TEST_BROWSER ?? 'chromium';
const useEdge =
  engine === 'chromium' && process.platform === 'win32' && !existsSync(chromium.executablePath());
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  timeout: engine === 'webkit' ? 150_000 : 60_000,
  workers: 2,
  reporter: 'list',
  use: {
    browserName: engine,
    ...(useEdge ? { channel: 'msedge' } : {}),
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
    timezoneId: 'Asia/Seoul',
    locale: 'ko-KR',
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    actionTimeout: engine === 'webkit' ? 15_000 : 7_500,
  },
});
