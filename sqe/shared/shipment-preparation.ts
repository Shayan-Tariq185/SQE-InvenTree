import type { Page } from '@playwright/test';
import { expect, type Scenario } from './fixtures';

export async function openShipmentCreation(page: Page, data: Scenario) {
  await page.goto(`/web/sales/sales-order/${data.order}/shipments`);
  await expect(page.getByText(data.name).first()).toBeVisible();
  const add = page.getByRole('button', { name: 'action-button-add-shipment', exact: true });
  await expect(add).toBeVisible();
  await add.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Create Shipment', exact: true })).toBeVisible();
  await expect(dialog.getByLabel('text-field-reference', { exact: true })).toBeVisible();
  await page.waitForLoadState('networkidle');
  return dialog;
}

export async function openShipmentCheck(page: Page, data: Scenario, action: 'check' | 'uncheck' = 'check') {
  await page.goto(`/web/sales/shipment/${data.shipment}/detail`);
  await expect(page.getByText(/^pending$/i)).toBeVisible();
  await page.getByRole('button', { name: 'action-menu-shipment-actions', exact: true }).click();
  await page.getByRole('menuitem', { name: `action-menu-shipment-actions-${action}`, exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: action === 'check' ? 'Check Shipment' : 'Uncheck Shipment', exact: true })).toBeVisible();
  return dialog;
}

export async function submitShipmentCheck(page: Page, action: 'check' | 'uncheck' = 'check', keyboard = false) {
  const submit = page.getByRole('dialog').getByRole('button', { name: 'Submit', exact: true });
  if (keyboard) {
    await submit.focus();
    await expect(submit).toBeFocused();
    await page.keyboard.press('Enter');
  } else await submit.click();
  await expect(page.getByText(`Shipment marked as ${action === 'check' ? 'checked' : 'unchecked'}`, { exact: true })).toBeVisible();
  await expect(page.getByRole('dialog')).toBeHidden();
}
