# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member2/reservation-edit.spec.ts >> UC-M2-01-A1: increase the existing reservation within physical stock
- Location: tests/member2/reservation-edit.spec.ts:25:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('row').filter({ hasText: 'SQE-9b5eb84b5c1a2ac7483c1033' })
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByRole('row').filter({ hasText: 'SQE-9b5eb84b5c1a2ac7483c1033' })

```

```yaml
- button "navigation-menu":
  - img "InvenTree Logo"
- tablist:
  - tab "Dashboard"
  - tab "Parts"
  - tab "Stock"
  - tab "Sales" [selected]
- button "open-search":
  - img
- button "open-spotlight":
  - img
- button "barcode-scan-button-any":
  - img
- button "open-notifications":
  - img
- button "sqe_operator":
  - paragraph: sqe_operator
  - img
```

# Test source

```ts
  1  | import type { Page } from '@playwright/test';
  2  | import { allocateSeed } from '../../shared/api.mjs';
  3  | import { expect, type Scenario } from '../../shared/fixtures';
  4  | import { formReadyTimeout, test } from './browser-fixtures';
  5  | import { evidence, setAllocationQuantity, snapshot } from '../../shared/workflows';
  6  | 
  7  | async function openEdit(page: Page, data: Scenario) {
  8  |   await page.goto(`/web/sales/sales-order/${data.order}/allocations`);
> 9  |   const row = page.getByRole('row').filter({ hasText: data.name });
     |                     ^ Error: expect(locator).toBeVisible() failed
  10 |   await expect(row).toBeVisible();
  11 |   await row.getByRole('button', { name: /^row-action-menu-/ }).click();
  12 |   await page.getByRole('menuitem', { name: 'Edit', exact: true }).click();
  13 |   const dialog = page.getByRole('dialog');
  14 |   await expect(dialog.getByRole('heading', { name: 'Edit Allocation' })).toBeVisible();
  15 |   await expect(dialog.getByLabel('number-field-quantity', { exact: true })).toHaveValue('4', { timeout: formReadyTimeout });
  16 |   return dialog;
  17 | }
  18 | 
  19 | for (const flow of [
  20 |   { id: 'M', title: 'reduce an existing reservation to release stock', quantity: 3 },
  21 |   { id: 'A1', title: 'increase the existing reservation within physical stock', quantity: 6 },
  22 |   { id: 'A2', title: 'save a fractional revision', quantity: 2.5 },
  23 |   { id: 'E1', title: 'reject a zero revision', quantity: 0, error: /quantity must be greater than zero/i },
  24 |   { id: 'E2', title: 'reject a revision exceeding physical stock', quantity: 11, error: /stock item is over-allocated|allocation quantity cannot exceed stock quantity/i },
  25 | ]) {
  26 |   test(`UC-M2-01-${flow.id}: ${flow.title}`, async ({ page, caseData }, info) => {
  27 |     test.setTimeout(360000);
  28 |     await allocateSeed(caseData);
  29 |     const before = snapshot(caseData);
  30 |     await info.attach('starting-persisted-state', {
  31 |       body: JSON.stringify(before, null, 2), contentType: 'application/json',
  32 |     });
  33 |     expect(before.allocations).toHaveLength(1);
  34 |     const original = before.allocations[0];
  35 |     const dialog = await openEdit(page, caseData);
  36 |     await setAllocationQuantity(page, flow.quantity);
  37 |     const [response] = await Promise.all([
  38 |       page.waitForResponse(r => r.url().endsWith(`/api/order/so-allocation/${original.pk}/`)
  39 |         && ['PUT', 'PATCH'].includes(r.request().method()), { timeout: 30000 }),
  40 |       dialog.getByRole('button', { name: 'Submit', exact: true }).click(),
  41 |     ]);
  42 |     if (flow.error) {
  43 |       expect(response.status()).toBe(400);
  44 |       await info.attach('edit-validation-response', {
  45 |         body: JSON.stringify({ status: response.status(), errors: await response.json() }),
  46 |         contentType: 'application/json',
  47 |       });
  48 |       await expect(dialog.getByText(flow.error).first()).toBeVisible();
  49 |       expect(await evidence(page, info, 'edit-rejected', caseData)).toEqual(before);
  50 |     } else {
  51 |       expect(response.ok()).toBe(true);
  52 |       await expect(page.getByText('Item Updated', { exact: true })).toBeVisible();
  53 |       await expect(dialog).toBeHidden();
  54 |       const after = await evidence(page, info, 'edit-saved', caseData);
  55 |       expect(after.allocations).toHaveLength(1);
  56 |       expect({ ...after.allocations[0], quantity: original.quantity }).toEqual(original);
  57 |       expect(Number(after.allocations[0].quantity)).toBe(flow.quantity);
  58 |       expect(Number(after.stock[0].quantity) - Number(after.allocations[0].quantity)).toBe(10 - flow.quantity);
  59 |       expect({ ...after, allocations: before.allocations }).toEqual(before);
  60 |     }
  61 |   });
  62 | }
  63 | 
```