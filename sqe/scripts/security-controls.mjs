import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { baseURL, apiURL, login, sqeDir } from '../shared/environment.mjs';

const output = path.join(sqeDir, 'evidence/security/session-controls.json');
if (fs.existsSync(output)) throw new Error('Existing control evidence must be retained');
const browser = await chromium.launch({ channel: 'chromium' });
try {
  const page = await browser.newPage();
  const observed = [];
  page.on('response', async response => {
    if (response.url().includes('/api/auth/v1/auth/login') && response.request().method() === 'POST') {
      const headers = await response.headersArray();
      observed.push({ url: response.url(), status: response.status(), setCookie: headers
        .filter(header => header.name.toLowerCase() === 'set-cookie')
        .map(header => header.value.replace(/^([^=]+)=([^;]*)/, '$1=[REDACTED COOKIE VALUE]')) });
    }
  });
  await login(page);
  const cookies = (await page.context().cookies(apiURL)).map(({ value, ...attributes }) => attributes);
  const response = await page.context().request.get(`${apiURL}/api/user/me/?roles=true`);
  const identity = await response.json();
  const data = { captured: new Date().toISOString(), baseURL, apiURL, role: 'operator',
    username: identity.username, is_staff: identity.is_staff, is_superuser: identity.is_superuser,
    observedLogin: observed, cookies, note: 'Cookie values are intentionally omitted. Raw scans and requests use synthetic local accounts.' };
  fs.writeFileSync(output, JSON.stringify(data, null, 2));
  console.log(JSON.stringify(data, null, 2));
} finally { await browser.close(); }
