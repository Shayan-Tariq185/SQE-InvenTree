import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from '@playwright/test';
import { apiURL, baseURL, seed, scenario } from '../shared/environment.mjs';
import { loginWithSession } from '../shared/session-login.mjs';

const label = process.argv[2];
if (!label || !/^[a-z0-9_-]+$/.test(label)) throw new Error('Supply a fresh evidence label');
const output = new URL(`../evidence/security/${label}.json`, import.meta.url);
if (fs.existsSync(output)) throw new Error('Existing evidence cannot be overwritten');
const data = seed();
const browser = await chromium.launch({ channel: 'chromium' });
const result = { captured: new Date().toISOString(), control: 'Session-authenticated unsafe requests require CSRF',
  scenario: data, role: 'operator', checks: [] };
try {
  const page = await browser.newPage();
  await loginWithSession(page);
  const before = scenario('snapshot', data.name);
  for (const [name, headers] of [['missing-header', {}], ['invalid-header', { 'X-CSRFToken': 'a'.repeat(32) }]]) {
    const response = await page.context().request.post(`${apiURL}/api/order/so/${data.order}/allocate/`, {
      headers: { Origin: baseURL, ...headers },
      data: { shipment: data.shipment, items: [{ line_item: data.line, stock_item: data.stock, quantity: 4 }] }
    });
    const body = await response.json();
    result.checks.push({ name, status: response.status(), body });
    assert.equal(response.status(), 403);
    assert.match(body.detail, /CSRF/i);
  }
  const after = scenario('snapshot', data.name);
  assert.deepEqual(after, before);
  result.before = before;
  result.after = after;
  result.unchanged = true;
} finally {
  await browser.close();
  result.cleanup = scenario('cleanup', data.name);
  assert.equal(result.cleanup.remaining, 0);
  fs.writeFileSync(output, JSON.stringify(result, null, 2), { flag: 'wx' });
}
console.log(JSON.stringify(result, null, 2));
