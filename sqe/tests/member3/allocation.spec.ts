import { test, expect } from '../../shared/fixtures';
import { allocate, assertAllocated, evidence, openAllocation, setAllocationQuantity, snapshot } from '../../shared/workflows';

test('UC-M3-01-M main: allocate four units to the pending shipment [AC01]', async ({ page, caseData }, info) => {
  await allocate(page, caseData, 4, true);
  await info.attach('keyboard-order', { body: JSON.stringify(['source location', 'stock item', 'quantity', 'remove row', 'shipment', 'Keep form open', 'Cancel', 'Submit']), contentType: 'application/json' });
  await assertAllocated(page, caseData, 4, info);
});

test('UC-M3-01-A1 alternative: reserve only two of the four required units', async ({ page, caseData }, info) => {
  await allocate(page, caseData, 2);
  await assertAllocated(page, caseData, 2, info);
});

test.describe('Available stock boundary', () => {
  test.use({ seedArgs: ['--required', '10'] });
  test('UC-M3-01-A2 alternative: allocate exactly all ten available units', async ({ page, caseData }, info) => {
    await allocate(page, caseData, 10);
    await assertAllocated(page, caseData, 10, info);
  });
});

test('UC-M3-01-E1 exception: zero quantity is explained and does not reserve stock', async ({ page, caseData }, info) => {
  const before = snapshot(caseData);
  const dialog = await openAllocation(page, caseData);
  await setAllocationQuantity(page, 0);
  await expect(dialog.getByLabel('number-field-quantity', { exact: true })).toHaveValue('0');
  const rejected = page.waitForResponse(r => r.url().endsWith(`/api/order/so/${caseData.order}/allocate/`) && r.request().method() === 'POST');
  await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  const response = await rejected;
  expect(Number(response.request().postDataJSON().items[0].quantity)).toBe(0);
  expect(response.status()).toBe(400);
  await expect(dialog.getByText('Quantity must be positive', { exact: true }).first()).toBeVisible();
  expect(await evidence(page, info, 'zero-rejected', caseData)).toEqual(before);
});

test('UC-M3-01-E2 exception and correction: eleven is rejected, four succeeds', async ({ page, caseData }, info) => {
  const before = snapshot(caseData);
  const dialog = await openAllocation(page, caseData);
  await setAllocationQuantity(page, 11);
  await expect(dialog.getByLabel('number-field-quantity', { exact: true })).toHaveValue('11');
  const rejected = page.waitForResponse(r => r.url().endsWith(`/api/order/so/${caseData.order}/allocate/`) && r.request().method() === 'POST');
  await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  const response = await rejected;
  expect(Number(response.request().postDataJSON().items[0].quantity)).toBe(11);
  expect(response.status()).toBe(400);
  await expect(dialog.getByText(/Available quantity \(10\) exceeded/).first()).toBeVisible();
  expect(await evidence(page, info, 'overstock-rejected', caseData)).toEqual(before);
  await setAllocationQuantity(page, 4);
  await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  await expect(page.getByText('Stock items allocated', { exact: true })).toBeVisible();
  await assertAllocated(page, caseData, 4, info);
});
