import type { Page } from '@playwright/test';
import { allocateSeed } from '../../shared/api.mjs';
import { expect, type Scenario } from '../../shared/fixtures';
import { formReadyTimeout, test } from './browser-fixtures';
import { evidence, snapshot } from '../../shared/workflows';

async function openEdit(page: Page) {
  await page.getByRole('button', { name: 'action-menu-shipment-actions', exact: true }).click();
  await page.getByRole('menuitem', { name: 'action-menu-shipment-actions-edit', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Edit Shipment' })).toBeVisible();
  await expect(dialog.getByLabel('text-field-reference', { exact: true })).toHaveValue(/.+/, { timeout: formReadyTimeout });
  return dialog;
}

const detailRoute = (data: Scenario) => `/web/sales/shipment/${data.shipment}/detail`;

for (const flow of [
  { id: 'M', title: 'rename a pending shipment before dispatch', field: 'reference', value: 'S1-PACKED', original: 'S1' },
  { id: 'A1', title: 'save a carrier tracking number before dispatch', field: 'tracking_number', value: 'SQE-CARRIER-01', original: '' },
  { id: 'A2', title: 'save a logistics link before dispatch', field: 'link', value: 'https://example.invalid/sqe-logistics', original: '' },
  { id: 'E1', title: 'reject clearing the required shipment reference', field: 'reference', value: '', original: 'S1', error: /required|may not be blank/i },
  { id: 'E2', title: 'reject a disallowed shipment link scheme', field: 'link', value: 'javascript://example.invalid', original: '', error: /valid url|scheme|http|https/i },
]) {
  test(`UC-M2-02-${flow.id}: ${flow.title}`, async ({ page, caseData }, info) => {
    test.setTimeout(360000);
    await allocateSeed(caseData);
    const before = snapshot(caseData);
    await info.attach('starting-persisted-state', {
      body: JSON.stringify(before, null, 2), contentType: 'application/json',
    });
    expect(before.shipments[0].shipment_date).toBeNull();
    await page.goto(detailRoute(caseData));
    await expect(page.getByText(/^pending$/i)).toBeVisible();
    const dialog = await openEdit(page);
    const field = dialog.getByLabel(`text-field-${flow.field}`, { exact: true });
    await expect(field).toHaveValue(flow.original);
    await field.fill(flow.value);

    if (flow.error) {
      await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
      await expect(dialog.getByText(flow.error).first()).toBeVisible();
      expect(await evidence(page, info, 'details-rejected', caseData)).toEqual(before);
      await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    } else {
      const [response] = await Promise.all([
        page.waitForResponse(r => r.url().endsWith(`/api/order/so/shipment/${caseData.shipment}/`)
          && ['PUT', 'PATCH'].includes(r.request().method()), { timeout: 30000 }),
        dialog.getByRole('button', { name: 'Submit', exact: true }).click(),
      ]);
      expect(response.ok()).toBe(true);
      await expect(page.getByText('Item Updated', { exact: true })).toBeVisible();
      await expect(dialog).toBeHidden();
      const after = await evidence(page, info, 'details-saved', caseData);
      expect(after.shipments[0][flow.field as 'reference' | 'tracking_number' | 'link']).toBe(flow.value);
      const field = flow.field as 'reference' | 'tracking_number' | 'link';
      expect({ ...after, shipments: [{ ...after.shipments[0], [field]: before.shipments[0][field] }] })
        .toEqual(before);
    }

    await page.reload();
    await expect(page.getByText(/^pending$/i)).toBeVisible();
    const reloaded = await openEdit(page);
    await expect(reloaded.getByLabel(`text-field-${flow.field}`, { exact: true }))
      .toHaveValue(flow.error ? flow.original : flow.value);
    await info.attach('reloaded-shipment-field', {
      body: JSON.stringify({ field: flow.field, value: flow.error ? flow.original : flow.value }),
      contentType: 'application/json',
    });
    await reloaded.getByRole('button', { name: 'Cancel', exact: true }).click();
  });
}
