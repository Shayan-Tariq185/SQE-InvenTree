import { test, expect } from '../../shared/fixtures';
import { allocateSeed } from '../../shared/api.mjs';
import { allocate, assertCompleted, evidence, openCompletion, snapshot, submitCompletion } from '../../shared/workflows';

test('UC-M3-02-M main: complete the same browser allocation using the keyboard [AC02]', async ({ page, caseData }, info) => {
  await allocate(page, caseData, 4);
  const before = snapshot(caseData);
  const dialog = await openCompletion(page, caseData);
  const date = dialog.getByLabel('date-field-shipment_date', { exact: true });
  const shipmentDate = await date.inputValue();
  await date.focus();
  await expect(date).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.locator('button').nth(1), 'Date clear control follows the date input').toBeFocused();
  for (const field of ['tracking_number', 'invoice_number', 'link']) {
    await page.keyboard.press('Tab');
    await expect(dialog.getByLabel(`text-field-${field}`, { exact: true })).toBeFocused();
  }
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Submit', exact: true })).toBeFocused();
  await info.attach('keyboard-order', { body: JSON.stringify(['shipment_date', 'clear date', 'tracking_number', 'invoice_number', 'link', 'Cancel', 'Submit']), contentType: 'application/json' });
  await submitCompletion(page, true);
  const after = await assertCompleted(page, caseData, 4, before, info);
  expect(after.shipments[0].shipment_date).toBe(shipmentDate);
});

test('UC-M3-02-A1 alternative: persist tracking and invoice metadata', async ({ page, caseData }, info) => {
  await allocateSeed(caseData);
  const before = snapshot(caseData);
  const dialog = await openCompletion(page, caseData);
  await dialog.getByLabel('text-field-tracking_number', { exact: true }).fill('SQE-TRACK-4');
  await dialog.getByLabel('text-field-invoice_number', { exact: true }).fill('SQE-INV-4');
  await submitCompletion(page);
  await expect(page.getByText('SQE-TRACK-4', { exact: true })).toBeVisible();
  await expect(page.getByText('SQE-INV-4', { exact: true })).toBeVisible();
  const after = await assertCompleted(page, caseData, 4, before, info);
  expect(after.shipments[0]).toMatchObject({ tracking_number: 'SQE-TRACK-4', invoice_number: 'SQE-INV-4' });
});

test.describe('Full stock completion', () => {
  test.use({ seedArgs: ['--required', '10'] });
  test('UC-M3-02-A2 alternative: ship all ten units without creating a remainder', async ({ page, caseData }, info) => {
    await allocateSeed(caseData);
    const before = snapshot(caseData);
    await openCompletion(page, caseData);
    await submitCompletion(page);
    const after = await assertCompleted(page, caseData, 10, before, info);
    expect(after.stock).toHaveLength(1);
    expect(after.stock[0].pk).toBe(caseData.stock);
  });
});

test('UC-M3-02-E1 exception: an empty shipment cannot be completed', async ({ page, caseData }, info) => {
  const before = snapshot(caseData);
  const dialog = await openCompletion(page, caseData);
  await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  await expect(dialog.getByText('Shipment has no allocated stock items', { exact: true }).first()).toBeVisible();
  expect(await evidence(page, info, 'empty-rejected', caseData)).toEqual(before);
});

test.describe('Checking requirement', () => {
  test.use({ seedArgs: ['--unchecked'] });
  test('UC-M3-02-E2 exception and correction: check the shipment before sending', async ({ page, caseData }, info) => {
    await allocateSeed(caseData);
    const before = snapshot(caseData);
    const dialog = await openCompletion(page, caseData);
    await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(dialog.getByText('Shipment must be checked before it can be completed', { exact: true }).first()).toBeVisible();
    expect(await evidence(page, info, 'unchecked-rejected', caseData)).toEqual(before);
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    await page.getByRole('button', { name: 'action-menu-shipment-actions', exact: true }).click();
    await page.getByRole('menuitem', { name: 'action-menu-shipment-actions-check', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(page.getByText('Shipment marked as checked', { exact: true })).toBeVisible();
    const checked = snapshot(caseData);
    expect(checked.shipments[0].checked_by_id).not.toBeNull();
    await openCompletion(page, caseData);
    await submitCompletion(page);
    await assertCompleted(page, caseData, 4, checked, info);
  });
});
