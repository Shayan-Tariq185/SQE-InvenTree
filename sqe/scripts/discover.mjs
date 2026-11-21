// Exploratory baseline observation, deliberately separate from the final assertions.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { baseURL, login, seed, scenario, sqeDir } from '../shared/environment.mjs';

const [label, stage = 'order'] = process.argv.slice(2);
if (!label || !/^[a-z0-9-]+$/.test(label)) throw new Error('Supply a fresh observation label');
const output = path.join(sqeDir, 'evidence', 'discovery', label);
fs.mkdirSync(output, { recursive: false });
const stateFile = path.join(sqeDir, '.runtime', 'discovery.json');
const data = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : seed();
fs.writeFileSync(stateFile, JSON.stringify(data, null, 2));
const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(30000);
page.setDefaultNavigationTimeout(30000);
const errors = [];
page.on('pageerror', error => errors.push(error.message));
try {
  await login(page);
  await page.goto(stage.startsWith('complete')
    ? `${baseURL}/web/sales/shipment/${data.shipment}/detail`
    : `${baseURL}/web/sales/sales-order/${data.order}/line-items`);
  await page.getByText(data.name, { exact: false }).first().waitFor();
  if (!stage.startsWith('complete')) {
    await page.getByRole('table').first().waitFor();
    await page.getByRole('row').filter({ hasText: data.name }).waitFor();
  }
  if (stage.startsWith('allocate')) {
    await page.getByRole('row').filter({ hasText: data.name }).getByRole('checkbox').check();
    await page.getByRole('button', { name: 'action-button-allocate-stock', exact: true }).click();
    await page.getByRole('dialog').waitFor();
    await page.getByRole('dialog').getByText('Shipment S1', { exact: true }).waitFor();
    fs.writeFileSync(path.join(output, 'dialog.html'), await page.getByRole('dialog').innerHTML());
    if (stage === 'allocate') {
      await page.getByLabel('number-field-quantity', { exact: true }).fill('4');
      const responsePromise = page.waitForResponse(r => r.url().endsWith(`/api/order/so/${data.order}/allocate/`) && r.request().method() === 'POST');
      await page.getByRole('dialog').getByRole('button', { name: 'Submit', exact: true }).click();
      const response = await responsePromise;
      fs.writeFileSync(path.join(output, 'response.json'), JSON.stringify({status: response.status(), body: await response.json()}, null, 2));
      await page.getByText('Stock items allocated', { exact: true }).waitFor();
    }
  }
  if (stage.startsWith('complete')) {
    await page.getByRole('button', { name: 'Send Shipment', exact: true }).click();
    await page.getByRole('dialog').waitFor();
    await page.getByLabel('text-field-tracking_number', { exact: true }).waitFor();
    fs.writeFileSync(path.join(output, 'dialog.html'), await page.getByRole('dialog').innerHTML());
    if (stage === 'complete') {
      await page.getByLabel('date-field-shipment_date', { exact: true }).focus();
      const focusOrder = [];
      for (let i = 0; i < 9; i++) {
        focusOrder.push(await page.evaluate(() => ({
          tag: document.activeElement.tagName,
          aria: document.activeElement.getAttribute('aria-label'),
          text: document.activeElement.textContent,
          type: document.activeElement.getAttribute('type')
        })));
        await page.keyboard.press('Tab');
      }
      fs.writeFileSync(path.join(output, 'focus-order.json'), JSON.stringify(focusOrder, null, 2));
      const responsePromise = page.waitForResponse(r => r.url().endsWith(`/api/order/so/shipment/${data.shipment}/ship/`) && r.request().method() === 'POST');
      await page.getByRole('dialog').getByRole('button', { name: 'Submit', exact: true }).click();
      const response = await responsePromise;
      fs.writeFileSync(path.join(output, 'response.json'), JSON.stringify({status: response.status(), body: await response.json()}, null, 2));
      await page.getByText('Shipment completed successfully', { exact: true }).waitFor();
      await page.getByText(/^shipped$/i).waitFor();
    }
  }
  fs.writeFileSync(path.join(output, 'body.txt'), await page.locator('body').innerText());
  const controls = await page.locator('button,input,[role="tab"],a').evaluateAll(elements => elements.map(e => ({
    tag: e.tagName, role: e.getAttribute('role'), type: e.getAttribute('type'),
    aria: e.getAttribute('aria-label'), title: e.getAttribute('title'), text: e.textContent,
    disabled: e.hasAttribute('disabled'), visible: !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length)
  })));
  fs.writeFileSync(path.join(output, 'controls.json'), JSON.stringify(controls, null, 2));
  fs.writeFileSync(path.join(output, 'snapshot.json'), JSON.stringify(scenario('snapshot', data.name), null, 2));
  await page.screenshot({ path: path.join(output, 'order.png'), fullPage: true });
  console.log(JSON.stringify({ data, url: page.url(), errors, visibleControlCount: controls.filter(c => c.visible).length, output }, null, 2));
} catch (error) {
  fs.writeFileSync(path.join(output, 'failure-body.txt'), await page.locator('body').innerText());
  fs.writeFileSync(path.join(output, 'page-errors.json'), JSON.stringify(errors, null, 2));
  await page.screenshot({ path: path.join(output, 'failure.png'), fullPage: true });
  throw error;
} finally {
  await browser.close();
}
