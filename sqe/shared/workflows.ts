import type { Page, TestInfo } from '@playwright/test';
import { expect, type Scenario } from './fixtures';
import { scenario } from './environment.mjs';

export function snapshot(data: Scenario) { return scenario('snapshot', data.name); }

export async function evidence(page: Page, info: TestInfo, label: string, data: Scenario) {
  await info.attach(`${label}-screen`, { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
  const state = snapshot(data);
  await info.attach(`${label}-persisted-state`, { body: JSON.stringify(state, null, 2), contentType: 'application/json' });
  return state;
}

export async function openAllocation(page: Page, data: Scenario) {
  await page.goto(`/web/sales/sales-order/${data.order}/line-items`);
  const row = page.getByRole('row').filter({ hasText: data.name });
  await expect(row).toBeVisible();
  await row.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'action-button-allocate-stock', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Shipment S1', { exact: true })).toBeVisible();
  // Both related selectors can auto-fill independently; finish that work before typing.
  await page.waitForLoadState('networkidle');
  await expect(dialog.getByLabel('number-field-quantity', { exact: true })).toHaveValue(String(data.required));
  return dialog;
}

export async function setAllocationQuantity(page: Page, quantity: number) {
  const input = page.getByRole('dialog').getByLabel('number-field-quantity', { exact: true });
  // Wait for an actionable input, then keep each keyboard action tied to that input.
  // The event probe verifies normal typing and blur retain partial/invalid values.
  await input.click();
  await input.press('ControlOrMeta+A');
  await input.pressSequentially(String(quantity), { delay: 100 });
  await expect(input).toHaveValue(String(quantity));
}

export async function allocate(page: Page, data: Scenario, quantity = data.required, keyboard = false) {
  const dialog = await openAllocation(page, data);
  const input = dialog.getByLabel('number-field-quantity', { exact: true });
  if (keyboard) {
    const source = dialog.getByLabel('tree-field-source_location', { exact: true });
    await source.focus();
    await expect(source).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByLabel('related-field-stock_item', { exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(input).toBeFocused();
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type(String(quantity), { delay: 100 });
    await expect(input).toHaveValue(String(quantity));
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'action-button-remove-this-row', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByLabel('related-field-shipment', { exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('switch', { name: 'Keep form open Keep form open after submitting', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'Submit', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
  } else {
    await setAllocationQuantity(page, quantity);
    await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  }
  await expect(page.getByText('Stock items allocated', { exact: true })).toBeVisible();
  await expect(dialog).toBeHidden();
}

export async function assertAllocated(page: Page, data: Scenario, quantity: number, info: TestInfo) {
  const state = await evidence(page, info, 'allocation', data);
  expect(state.allocations).toHaveLength(1);
  expect(state.allocations[0]).toMatchObject({ item_id: data.stock, line_id: data.line, shipment_id: data.shipment });
  expect(Number(state.allocations[0].quantity)).toBe(quantity);
  expect(Number(state.lines[0].shipped)).toBe(0);
  expect(state.shipments[0].shipment_date).toBeNull();
  expect(state.stock).toHaveLength(1);
  expect(Number(state.stock[0].quantity)).toBe(data.initial_stock);
  expect(state.stock[0].location_id).toBe(data.location);
  expect(state.stock[0].customer_id).toBeNull();
  expect(Number(state.stock[0].quantity) - Number(state.allocations[0].quantity)).toBe(data.initial_stock - quantity);
  return state;
}

export async function openCompletion(page: Page, data: Scenario) {
  await page.goto(`/web/sales/shipment/${data.shipment}/detail`);
  await expect(page.getByText(data.name, { exact: false }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Send Shipment', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel('text-field-tracking_number', { exact: true })).toBeVisible();
  return dialog;
}

export async function submitCompletion(page: Page, keyboard = false) {
  const dialog = page.getByRole('dialog');
  if (keyboard) await page.keyboard.press('Enter');
  else await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  await expect(page.getByText('Shipment completed successfully', { exact: true })).toBeVisible({ timeout: 45000 });
  await expect(page.getByText(/^shipped$/i)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send Shipment', exact: true })).toHaveCount(0);
}

export async function assertCompleted(page: Page, data: Scenario, quantity: number, before: any, info: TestInfo) {
  const state = await evidence(page, info, 'completion', data);
  expect(state.shipments[0].shipment_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(Number(state.lines[0].shipped)).toBe(quantity);
  expect(state.allocations).toHaveLength(1);
  expect(state.allocations[0].pk).toBe(before.allocations[0].pk);
  expect(state.allocations[0]).toMatchObject({ line_id: data.line, shipment_id: data.shipment });
  expect(Number(state.allocations[0].quantity)).toBe(quantity);
  const shipped = state.stock.filter((item: any) => item.sales_order_id === data.order);
  const remaining = state.stock.filter((item: any) => item.location_id === data.location && item.customer_id === null);
  expect(shipped.reduce((sum: number, item: any) => sum + Number(item.quantity), 0)).toBe(quantity);
  expect(remaining.reduce((sum: number, item: any) => sum + Number(item.quantity), 0)).toBe(data.initial_stock - quantity);
  expect(state.stock.reduce((sum: number, item: any) => sum + Number(item.quantity), 0)).toBe(data.initial_stock);
  expect(shipped[0]).toMatchObject({ customer_id: data.customer, location_id: null, pk: state.allocations[0].item_id });
  if (quantity < data.initial_stock) expect(shipped[0].parent_id).toBe(data.stock);
  return state;
}
