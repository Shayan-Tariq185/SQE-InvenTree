import type { Page } from '@playwright/test';
import { allocateSeed } from '../../shared/api.mjs';
import { expect, type Scenario } from '../../shared/fixtures';
import { formReadyTimeout, test } from './browser-fixtures';
import { evidence, setAllocationQuantity, snapshot } from '../../shared/workflows';

async function openEdit(page: Page, data: Scenario) {
  const allocationResponse = page.waitForResponse(response => {
    const url = new URL(response.url());
    return response.request().method() === 'GET'
      && url.pathname.endsWith('/api/order/so-allocation/')
      && url.searchParams.get('order') === String(data.order);
  }, { timeout: 90000 });
  await page.goto(`/web/sales/sales-order/${data.order}/allocations`);
  const response = await allocationResponse;
  expect(response.ok(), `Allocation list for order ${data.order} loads`).toBe(true);
  const payload = await response.json();
  const records = Array.isArray(payload) ? payload : payload.results;
  expect(records?.filter((record: { line?: number }) => record.line === data.line),
    `Allocation list contains the seeded line ${data.line}`).toHaveLength(1);
  const row = page.getByRole('row').filter({ hasText: data.name });
  await expect(row, `Rendered allocation row for scenario ${data.name}`).toBeVisible({ timeout: 90000 });
  await row.getByRole('button', { name: /^row-action-menu-/ }).click();
  await page.getByRole('menuitem', { name: 'Edit', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Edit Allocation' })).toBeVisible();
  await expect(dialog.getByLabel('number-field-quantity', { exact: true })).toHaveValue('4', { timeout: formReadyTimeout });
  return dialog;
}

for (const flow of [
  { id: 'M', title: 'reduce an existing reservation to release stock', quantity: 3 },
  { id: 'A1', title: 'increase the existing reservation within physical stock', quantity: 6 },
  { id: 'A2', title: 'save a fractional revision', quantity: 2.5 },
  { id: 'E1', title: 'reject a zero revision', quantity: 0, error: /quantity must be greater than zero/i },
  { id: 'E2', title: 'reject a revision exceeding physical stock', quantity: 11, error: /stock item is over-allocated|allocation quantity cannot exceed stock quantity/i },
]) {
  test(`UC-M2-01-${flow.id}: ${flow.title}`, async ({ page, caseData }, info) => {
    test.setTimeout(360000);
    await allocateSeed(caseData);
    const before = snapshot(caseData);
    await info.attach('starting-persisted-state', {
      body: JSON.stringify(before, null, 2), contentType: 'application/json',
    });
    expect(before.allocations).toHaveLength(1);
    const original = before.allocations[0];
    const dialog = await openEdit(page, caseData);
    await setAllocationQuantity(page, flow.quantity);
    const [response] = await Promise.all([
      page.waitForResponse(r => r.url().endsWith(`/api/order/so-allocation/${original.pk}/`)
        && ['PUT', 'PATCH'].includes(r.request().method()), { timeout: 30000 }),
      dialog.getByRole('button', { name: 'Submit', exact: true }).click(),
    ]);
    if (flow.error) {
      expect(response.status()).toBe(400);
      await info.attach('edit-validation-response', {
        body: JSON.stringify({ status: response.status(), errors: await response.json() }),
        contentType: 'application/json',
      });
      await expect(dialog.getByText(flow.error).first()).toBeVisible();
      expect(await evidence(page, info, 'edit-rejected', caseData)).toEqual(before);
    } else {
      expect(response.ok()).toBe(true);
      await expect(page.getByText('Item Updated', { exact: true })).toBeVisible();
      await expect(dialog).toBeHidden();
      const after = await evidence(page, info, 'edit-saved', caseData);
      expect(after.allocations).toHaveLength(1);
      expect({ ...after.allocations[0], quantity: original.quantity }).toEqual(original);
      expect(Number(after.allocations[0].quantity)).toBe(flow.quantity);
      expect(Number(after.stock[0].quantity) - Number(after.allocations[0].quantity)).toBe(10 - flow.quantity);
      expect({ ...after, allocations: before.allocations }).toEqual(before);
    }
  });
}
