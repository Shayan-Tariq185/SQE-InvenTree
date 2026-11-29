# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member1\preparation.spec.ts >> M1 real workflow discovery >> discover shipment preparation: create a pending shipment and mark the seeded shipment checked
- Location: tests\member1\preparation.spec.ts:6:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('SQE-3f97fcab12c0e9f8326f6c4c').first()
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByText('SQE-3f97fcab12c0e9f8326f6c4c').first()

```

```yaml
- button:
  - img
- paragraph: Page Not Found
- separator
- paragraph: This page does not exist
- separator
- button "Return to the index page":
  - text: Return to the index page
  - img
```

# Test source

```ts
  1  | import { test, expect } from '../../shared/fixtures';
  2  | import { snapshot, evidence } from '../../shared/workflows';
  3  | 
  4  | test.describe('M1 real workflow discovery', () => {
  5  |   test.use({ seedArgs: ['--unchecked'] });
  6  |   test('discover shipment preparation: create a pending shipment and mark the seeded shipment checked', async ({ page, caseData }, info) => {
  7  |     await page.goto(`/web/sales/order/${caseData.order}/shipments`);
> 8  |     await expect(page.getByText(caseData.name).first()).toBeVisible();
     |                                                         ^ Error: expect(locator).toBeVisible() failed
  9  |     await info.attach('shipment-table-dom', { body: await page.locator('body').innerText(), contentType: 'text/plain' });
  10 |     await page.getByRole('button', { name: 'action-button-add', exact: true }).click();
  11 |     const dialog = page.getByRole('dialog');
  12 |     await expect(dialog.getByLabel('text-field-reference', { exact: true })).toBeVisible();
  13 |     await dialog.getByLabel('text-field-reference', { exact: true }).fill('M1-DISCOVERY');
  14 |     await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  15 |     await expect(page.getByText('Shipment created', { exact: true })).toBeVisible();
  16 |     const created = await evidence(page, info, 'created-pending-shipment', caseData);
  17 |     expect(created.shipments).toHaveLength(2);
  18 |     expect(created.shipments.find((item: any) => item.reference === 'M1-DISCOVERY').shipment_date).toBeNull();
  19 |     await page.goto(`/web/sales/shipment/${caseData.shipment}/detail`);
  20 |     await page.getByRole('button', { name: 'action-menu-shipment-actions', exact: true }).click();
  21 |     await page.getByRole('menuitem', { name: 'action-menu-shipment-actions-check', exact: true }).click();
  22 |     await page.getByRole('dialog').getByRole('button', { name: 'Submit', exact: true }).click();
  23 |     await expect(page.getByText('Shipment marked as checked', { exact: true })).toBeVisible();
  24 |     expect(snapshot(caseData).shipments.find((item: any) => item.pk === caseData.shipment).checked_by_id).not.toBeNull();
  25 |     await evidence(page, info, 'shipment-checked', caseData);
  26 |   });
  27 | });
  28 | 
```