import fs from 'node:fs';
import { chromium } from '@playwright/test';
import { setTimeout } from 'node:timers/promises';
import { baseURL, seed, scenario } from '../shared/environment.mjs';
import { loginWithSession } from '../shared/session-login.mjs';

const data = seed();
const browser = await chromium.launch({ channel: 'chromium' });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.setDefaultTimeout(30000);
  await loginWithSession(page);
  await page.goto(`${baseURL}/web/sales/sales-order/${data.order}/line-items`);
  await page.getByRole('row').filter({ hasText: data.name }).getByRole('checkbox').check();
  await page.getByRole('button', { name: 'action-button-allocate-stock', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('Shipment S1', { exact: true }).waitFor();
  await page.waitForLoadState('networkidle');
  const quantity = dialog.getByLabel('number-field-quantity', { exact: true });
  const observations = [];
  for (const mode of ['fill', 'keyboard']) {
    if (mode === 'fill') await quantity.fill('11');
    else { await quantity.focus(); await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.type('11', { delay: 100 }); }
    observations.push({ mode, immediate: await quantity.inputValue() });
    await setTimeout(1000);
    observations.push({ mode, afterOneSecond: await quantity.inputValue() });
  }
  fs.writeFileSync(new URL('../.runtime/input-probe.json', import.meta.url), JSON.stringify(observations, null, 2));
  console.log(JSON.stringify(observations, null, 2));
} finally {
  await browser.close();
  console.log('Owned scenario cleanup:', scenario('cleanup', data.name));
}
