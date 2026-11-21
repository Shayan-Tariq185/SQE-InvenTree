import fs from 'node:fs';
import { chromium } from '@playwright/test';
import { baseURL, login, seed, scenario } from '../shared/environment.mjs';

const data = seed();
const browser = await chromium.launch({ channel: 'chromium' });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.setDefaultTimeout(30000);
  await login(page);
  await page.goto(`${baseURL}/web/sales/sales-order/${data.order}/line-items`);
  await page.getByRole('row').filter({ hasText: data.name }).getByRole('checkbox').check();
  await page.getByRole('button', { name: 'action-button-allocate-stock', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('Shipment S1', { exact: true }).waitFor();
  await dialog.getByLabel('related-field-stock_item', { exact: true }).focus();
  const order = [];
  for (let index = 0; index < 15; index++) {
    order.push(await page.evaluate(() => ({ tag: document.activeElement.tagName,
      aria: document.activeElement.getAttribute('aria-label'),
      text: document.activeElement.textContent, role: document.activeElement.getAttribute('role'),
      type: document.activeElement.getAttribute('type') })));
    await page.keyboard.press('Tab');
  }
  fs.writeFileSync(new URL('../.runtime/allocation-keyboard.json', import.meta.url), JSON.stringify(order, null, 2));
  console.log(JSON.stringify(order, null, 2));
} finally {
  await browser.close();
  console.log('Cleanup:', scenario('cleanup', data.name));
}
