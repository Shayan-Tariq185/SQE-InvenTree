import fs from 'node:fs';
import { chromium } from '@playwright/test';
import { baseURL, seed, scenario } from '../shared/environment.mjs';
import { loginWithSession } from '../shared/session-login.mjs';

const data = seed();
const browser = await chromium.launch({ channel: 'chromium' });
const observations = [];
try {
  const page = await browser.newPage();
  await loginWithSession(page);
  await page.goto(`${baseURL}/web/sales/sales-order/${data.order}/line-items`);
  await page.getByRole('row').filter({ hasText: data.name }).getByRole('checkbox').check();
  await page.getByRole('button', { name: 'action-button-allocate-stock', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('Shipment S1', { exact: true }).waitFor();
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => {
    window.sqeInputEvents = [];
    for (const name of ['focusin', 'focusout', 'keydown', 'input', 'change']) {
      document.addEventListener(name, event => {
        if (event.target.getAttribute('aria-label') === 'number-field-quantity') {
          window.sqeInputEvents.push({ event: name, key: event.key, value: event.target.value });
        }
      });
    }
  });
  const input = dialog.getByLabel('number-field-quantity', { exact: true });
  for (const [mode, value] of [['keyboard', '2'], ['fill', '2'], ['sequential', '11'], ['fill', '0']]) {
    if (mode === 'fill') await input.fill(value);
    else {
      await input.click();
      await input.press('ControlOrMeta+A');
      await input.pressSequentially(value, { delay: 100 });
    }
    observations.push({ mode, requested: value, immediate: await input.inputValue(),
      events: await page.evaluate(() => window.sqeInputEvents.splice(0)) });
    await input.press('Tab');
    observations.push({ afterBlur: await input.inputValue() });
  }
  fs.writeFileSync(new URL('../.runtime/quantity-events.json', import.meta.url), JSON.stringify(observations, null, 2));
  console.log(JSON.stringify(observations, null, 2));
} finally {
  await browser.close();
  console.log('Scoped cleanup:', scenario('cleanup', data.name));
}
