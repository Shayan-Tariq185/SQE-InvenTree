import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import lighthouse from 'lighthouse';
import { sqeDir, baseURL, seed, login, scenario } from '../shared/environment.mjs';
import { allocateSeed } from '../shared/api.mjs';

const [label] = process.argv.slice(2);
if (!label || !/^(before|after)(-[a-z0-9]+)?$/.test(label)) throw new Error('Use before, after or a fresh suffixed label');
const output = path.join(sqeDir, 'evidence', 'accessibility', label);
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.mkdirSync(output);
const state = path.join(sqeDir, '.runtime', 'accessibility-data.json');
let data;
if (fs.existsSync(state)) data = JSON.parse(fs.readFileSync(state, 'utf8'));
else {
  if (!label.startsWith('before')) throw new Error('Run baseline scans first');
  data = { allocation: seed(), completion: seed() };
  await allocateSeed(data.completion);
  fs.writeFileSync(state, JSON.stringify(data, null, 2));
}
const context = await chromium.launchPersistentContext(path.join(sqeDir, '.runtime', `lighthouse-${label}`), {
  channel: 'chromium', headless: true, viewport: { width: 1440, height: 1000 },
  args: ['--remote-debugging-port=9222']
});
const page = await context.newPage();
page.setDefaultTimeout(45000);
const summary = { started: new Date().toISOString(), label, browser: context.browser()?.version(), screens: {} };
try {
  await login(page);
  await page.getByText('Successfully logged in', { exact: true }).waitFor({ state: 'hidden' });
  for (const [screen, record] of Object.entries(data)) {
    const url = screen === 'allocation'
      ? `${baseURL}/web/sales/sales-order/${record.order}/line-items`
      : `${baseURL}/web/sales/shipment/${record.shipment}/detail`;
    await page.goto(url);
    await page.getByText(record.name, { exact: false }).first().waitFor();
    if (screen === 'allocation') await page.getByRole('row').filter({ hasText: record.name }).waitFor();
    else await page.getByRole('button', { name: 'Send Shipment', exact: true }).waitFor();
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: path.join(output, `${screen}.png`), fullPage: true });
    const axe = await new AxeBuilder({ page }).analyze(); // Full page, default rule set, no exclusions.
    fs.writeFileSync(path.join(output, `${screen}-axe.json`), JSON.stringify(axe, null, 2));
    const result = await lighthouse(url, {
      port: 9222, output: ['html', 'json'], disableStorageReset: true,
      onlyCategories: ['accessibility', 'best-practices', 'seo'],
      formFactor: 'desktop', screenEmulation: { disabled: true },
      throttlingMethod: 'provided', maxWaitForLoad: 60000
    });
    fs.writeFileSync(path.join(output, `${screen}-lighthouse.html`), result.report[0]);
    fs.writeFileSync(path.join(output, `${screen}-lighthouse.json`), result.report[1]);
    if (result.lhr.runtimeError) throw new Error(JSON.stringify(result.lhr.runtimeError));
    if (!result.lhr.finalDisplayedUrl.includes('/web/sales/')) throw new Error('Lighthouse did not audit the authenticated task screen');
    summary.screens[screen] = {
      url: result.lhr.finalDisplayedUrl, axeVersion: axe.testEngine.version,
      axeViolations: axe.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
      lighthouseVersion: result.lhr.lighthouseVersion,
      scores: Object.fromEntries(Object.entries(result.lhr.categories).map(([key, value]) => [key, value.score]))
    };
    // Also scan the complete task dialog. No include/exclude filters are used here either.
    if (screen === 'allocation') {
      await page.getByRole('row').filter({ hasText: record.name }).getByRole('checkbox').check();
      await page.getByRole('button', { name: 'action-button-allocate-stock', exact: true }).click();
      await page.getByRole('dialog').getByText('Shipment S1', { exact: true }).waitFor();
    } else {
      await page.getByRole('button', { name: 'Send Shipment', exact: true }).click();
      await page.getByLabel('text-field-tracking_number', { exact: true }).waitFor();
    }
    const dialogAxe = await new AxeBuilder({ page }).analyze();
    fs.writeFileSync(path.join(output, `${screen}-dialog-axe.json`), JSON.stringify(dialogAxe, null, 2));
    await page.screenshot({ path: path.join(output, `${screen}-dialog.png`), fullPage: true });
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel', exact: true }).click();
    fs.writeFileSync(path.join(output, `${screen}-state.json`), JSON.stringify(scenario('snapshot', record.name), null, 2));
    console.log(screen, summary.screens[screen]);
  }
} finally {
  summary.finished = new Date().toISOString();
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify(summary, null, 2));
  await context.close();
}
