import path from 'node:path';
import { defineConfig } from '@playwright/test';
import { baseURL } from './shared/environment.mjs';

const run = process.env.SQE_RUN_ID ||= new Date().toISOString().replace(/[:.]/g, '-');
if (!/^[a-zA-Z0-9_-]+$/.test(run)) throw new Error('Use a simple, unique SQE_RUN_ID');
const output = path.resolve('evidence/browser', run);
console.log(`SQE browser evidence: ${output}`);
const proxy = process.env.SQE_ZAP_PROXY;
if (proxy && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(proxy)) throw new Error('Only a local ZAP proxy is allowed');

export default defineConfig({
  testDir: './tests', testMatch: '**/*.spec.ts', fullyParallel: false,
  workers: 1, retries: 0, timeout: 180000, expect: { timeout: 15000 },
  forbidOnly: true, outputDir: path.join(output, 'artifacts'),
  reporter: [['list'], ['html', { open: 'never', outputFolder: path.join(output, 'html') }],
    ['json', { outputFile: path.join(output, 'results.json') }]],
  projects: [{ name: 'chromium' }],
  use: {
    baseURL, browserName: 'chromium', channel: 'chromium', headless: true,
    viewport: { width: 1440, height: 1000 }, locale: 'en-US', timezoneId: 'Asia/Karachi',
    reducedMotion: 'reduce', screenshot: 'only-on-failure',
    // Login traces contain credentials/cookies. Public evidence uses screenshots and state JSON.
    trace: 'off', video: 'off',
    ...(proxy ? { proxy: { server: proxy }, launchOptions: { args: ['--proxy-bypass-list=<-loopback>'] } } : {})
  }
});
