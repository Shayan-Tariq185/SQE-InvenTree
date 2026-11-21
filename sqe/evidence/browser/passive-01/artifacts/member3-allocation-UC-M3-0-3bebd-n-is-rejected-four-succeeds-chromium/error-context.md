# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member3\allocation.spec.ts >> UC-M3-01-E2 exception and correction: eleven is rejected, four succeeds
- Location: tests\member3\allocation.spec.ts:37:1

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator:  getByRole('dialog').getByLabel('number-field-quantity', { exact: true })
Expected: "11"
Received: "4"
Timeout:  15000ms

Call log:
  - Expect "toHaveValue" with timeout 15000ms
  - waiting for getByRole('dialog').getByLabel('number-field-quantity', { exact: true })
    33 × locator resolved to <input value="4" type="text" inputmode="decimal" data-variant="default" id="mantine-ilnhonpx9" aria-label="number-field-quantity" class="m_8fb7ebe7 mantine-Input-input mantine-NumberInput-input"/>
       - unexpected value "4"

```

```yaml
- textbox "number-field-quantity": "4"
```

# Test source

```ts
  1  | import { test, expect } from '../../shared/fixtures';
  2  | import { allocate, assertAllocated, evidence, openAllocation, snapshot } from '../../shared/workflows';
  3  | 
  4  | test('UC-M3-01-M main: allocate four units to the pending shipment [AC01]', async ({ page, caseData }, info) => {
  5  |   await allocate(page, caseData, 4, true);
  6  |   await info.attach('keyboard-order', { body: JSON.stringify(['source location', 'stock item', 'quantity', 'remove row', 'shipment', 'Keep form open', 'Cancel', 'Submit']), contentType: 'application/json' });
  7  |   await assertAllocated(page, caseData, 4, info);
  8  | });
  9  | 
  10 | test('UC-M3-01-A1 alternative: reserve only two of the four required units', async ({ page, caseData }, info) => {
  11 |   await allocate(page, caseData, 2);
  12 |   await assertAllocated(page, caseData, 2, info);
  13 | });
  14 | 
  15 | test.describe('Available stock boundary', () => {
  16 |   test.use({ seedArgs: ['--required', '10'] });
  17 |   test('UC-M3-01-A2 alternative: allocate exactly all ten available units', async ({ page, caseData }, info) => {
  18 |     await allocate(page, caseData, 10);
  19 |     await assertAllocated(page, caseData, 10, info);
  20 |   });
  21 | });
  22 | 
  23 | test('UC-M3-01-E1 exception: zero quantity is explained and does not reserve stock', async ({ page, caseData }, info) => {
  24 |   const before = snapshot(caseData);
  25 |   const dialog = await openAllocation(page, caseData);
  26 |   await dialog.getByLabel('number-field-quantity', { exact: true }).fill('0');
  27 |   await expect(dialog.getByLabel('number-field-quantity', { exact: true })).toHaveValue('0');
  28 |   const rejected = page.waitForResponse(r => r.url().endsWith(`/api/order/so/${caseData.order}/allocate/`) && r.request().method() === 'POST');
  29 |   await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  30 |   const response = await rejected;
  31 |   expect(Number(response.request().postDataJSON().items[0].quantity)).toBe(0);
  32 |   expect(response.status()).toBe(400);
  33 |   await expect(dialog.getByText('Quantity must be positive', { exact: true }).first()).toBeVisible();
  34 |   expect(await evidence(page, info, 'zero-rejected', caseData)).toEqual(before);
  35 | });
  36 | 
  37 | test('UC-M3-01-E2 exception and correction: eleven is rejected, four succeeds', async ({ page, caseData }, info) => {
  38 |   const before = snapshot(caseData);
  39 |   const dialog = await openAllocation(page, caseData);
  40 |   await dialog.getByLabel('number-field-quantity', { exact: true }).fill('11');
> 41 |   await expect(dialog.getByLabel('number-field-quantity', { exact: true })).toHaveValue('11');
     |                                                                             ^ Error: expect(locator).toHaveValue(expected) failed
  42 |   const rejected = page.waitForResponse(r => r.url().endsWith(`/api/order/so/${caseData.order}/allocate/`) && r.request().method() === 'POST');
  43 |   await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  44 |   const response = await rejected;
  45 |   expect(Number(response.request().postDataJSON().items[0].quantity)).toBe(11);
  46 |   expect(response.status()).toBe(400);
  47 |   await expect(dialog.getByText(/Available quantity \(10\) exceeded/).first()).toBeVisible();
  48 |   expect(await evidence(page, info, 'overstock-rejected', caseData)).toEqual(before);
  49 |   await dialog.getByLabel('number-field-quantity', { exact: true }).fill('4');
  50 |   await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  51 |   await expect(page.getByText('Stock items allocated', { exact: true })).toBeVisible();
  52 |   await assertAllocated(page, caseData, 4, info);
  53 | });
  54 | 
```