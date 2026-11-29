# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member2/reservation-edit.spec.ts >> UC-M2-01-M: reduce an existing reservation to release stock
- Location: tests/member2/reservation-edit.spec.ts:25:3

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator: getByRole('dialog').getByLabel('number-field-quantity', { exact: true })
Expected: "4"
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toHaveValue" with timeout 15000ms
  - waiting for getByRole('dialog').getByLabel('number-field-quantity', { exact: true })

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
- link "breadcrumb-0-sales":
  - /url: /web/sales/
  - paragraph: Sales
- paragraph: "Sales Order: SQE-e6d6b7c415e32dee92e26849"
- paragraph: SQE-e6d6b7c415e32dee92e26849
- text: Pending
- button "Issue Order":
  - img
  - text: Issue Order
- button "action-menu-barcode-actions":
  - img
  - img
- button "action-menu-printing-actions":
  - img
  - img
- button "action-menu-order-actions":
  - img
- tablist "panel-tabs-salesorder":
  - tab "Order Details":
    - img
    - text: Order Details
  - tab "Line Items":
    - img
    - text: Line Items
  - tab "Shipments":
    - img
    - text: Shipments
  - tab "Allocated Stock" [selected]:
    - img
    - text: Allocated Stock
  - tab "Parameters":
    - img
    - text: Parameters
  - tab "Attachments":
    - img
    - text: Attachments
  - tab "Notes":
    - img
    - text: Notes
  - separator
  - button:
    - img
- tabpanel "Allocated Stock":
  - paragraph: Allocated Stock
  - separator
  - button "action-menu-printing-actions" [disabled]:
    - img
    - img
  - button "action-button-assign-to-shipment" [disabled]:
    - img
  - img
  - textbox "table-search-input":
    - /placeholder: Search
  - button "table-refresh":
    - img
  - button "table-select-columns":
    - img
  - button "table-select-filters":
    - img
  - button "table-export-data":
    - img
  - table:
    - rowgroup:
      - row "Select all records Part Not sorted IPN Not sorted Description Serial Number Not sorted Batch Code Not sorted Available Quantity Allocated Quantity Not sorted Location Not sorted Shipment Shipment Date Not sorted":
        - columnheader "Select all records":
          - checkbox "Select all records"
        - button "Part Not sorted":
          - text: Part
          - img "Not sorted":
            - img
        - button "IPN Not sorted":
          - text: IPN
          - img "Not sorted":
            - img
        - columnheader "Description"
        - button "Serial Number Not sorted":
          - text: Serial Number
          - img "Not sorted":
            - img
        - button "Batch Code Not sorted":
          - text: Batch Code
          - img "Not sorted":
            - img
        - columnheader "Available Quantity"
        - button "Allocated Quantity Not sorted":
          - text: Allocated Quantity
          - img "Not sorted":
            - img
        - button "Location Not sorted":
          - text: Location
          - img "Not sorted":
            - img
        - columnheader "Shipment"
        - button "Shipment Date Not sorted":
          - text: Shipment Date
          - img "Not sorted":
            - img
        - columnheader:
          - button:
            - img
    - rowgroup:
      - row "Select record 1 Thumbnail SQE-e6d6b7c415e32dee92e26849 Synthetic SQE part 10 4 SQE-e6d6b7c415e32dee92e26849 S1 Not shipped row-action-menu-0":
        - cell "Select record 1":
          - checkbox "Select record 1"
        - cell "Thumbnail SQE-e6d6b7c415e32dee92e26849":
          - img "Thumbnail"
          - text: SQE-e6d6b7c415e32dee92e26849
        - cell
        - cell "Synthetic SQE part"
        - cell
        - cell
        - cell "10"
        - cell "4"
        - cell "SQE-e6d6b7c415e32dee92e26849":
          - paragraph: SQE-e6d6b7c415e32dee92e26849
        - cell "S1"
        - cell "Not shipped"
        - cell "row-action-menu-0":
          - button "row-action-menu-0":
            - img
  - text: 1 - 1 / 1 Records per page
  - button "25":
    - text: "25"
    - img
  - button "Previous page" [disabled]:
    - img
  - button "1"
  - button "Next page" [disabled]:
    - img
  - img
  - text: No records found
- dialog "Edit Allocation":
  - banner:
    - heading "Edit Allocation" [level=2]:
      - paragraph: Edit Allocation
    - button:
      - img
  - separator
```

# Test source

```ts
  1  | import type { Page } from '@playwright/test';
  2  | import { allocateSeed } from '../../shared/api.mjs';
  3  | import { expect, test, type Scenario } from '../../shared/fixtures';
  4  | import { evidence, setAllocationQuantity, snapshot } from '../../shared/workflows';
  5  | 
  6  | async function openEdit(page: Page, data: Scenario) {
  7  |   await page.goto(`/web/sales/sales-order/${data.order}/allocations`);
  8  |   const row = page.getByRole('row').filter({ hasText: data.name });
  9  |   await expect(row).toBeVisible();
  10 |   await row.getByRole('button', { name: /^row-action-menu-/ }).click();
  11 |   await page.getByRole('menuitem', { name: 'Edit', exact: true }).click();
  12 |   const dialog = page.getByRole('dialog');
  13 |   await expect(dialog.getByRole('heading', { name: 'Edit Allocation' })).toBeVisible();
> 14 |   await expect(dialog.getByLabel('number-field-quantity', { exact: true })).toHaveValue('4');
     |                                                                             ^ Error: expect(locator).toHaveValue(expected) failed
  15 |   return dialog;
  16 | }
  17 | 
  18 | for (const flow of [
  19 |   { id: 'M', title: 'reduce an existing reservation to release stock', quantity: 3 },
  20 |   { id: 'A1', title: 'increase the existing reservation within physical stock', quantity: 6 },
  21 |   { id: 'A2', title: 'save a fractional revision', quantity: 2.5 },
  22 |   { id: 'E1', title: 'reject a zero revision', quantity: 0, error: /quantity must be greater than zero/i },
  23 |   { id: 'E2', title: 'reject a revision exceeding physical stock', quantity: 11, error: /stock item is over-allocated|allocation quantity cannot exceed stock quantity/i },
  24 | ]) {
  25 |   test(`UC-M2-01-${flow.id}: ${flow.title}`, async ({ page, caseData }, info) => {
  26 |     await allocateSeed(caseData);
  27 |     const before = snapshot(caseData);
  28 |     await info.attach('starting-persisted-state', {
  29 |       body: JSON.stringify(before, null, 2), contentType: 'application/json',
  30 |     });
  31 |     expect(before.allocations).toHaveLength(1);
  32 |     const original = before.allocations[0];
  33 |     const dialog = await openEdit(page, caseData);
  34 |     await setAllocationQuantity(page, flow.quantity);
  35 |     const [response] = await Promise.all([
  36 |       page.waitForResponse(r => r.url().endsWith(`/api/order/so-allocation/${original.pk}/`)
  37 |         && ['PUT', 'PATCH'].includes(r.request().method()), { timeout: 30000 }),
  38 |       dialog.getByRole('button', { name: 'Submit', exact: true }).click(),
  39 |     ]);
  40 |     if (flow.error) {
  41 |       expect(response.status()).toBe(400);
  42 |       await info.attach('edit-validation-response', {
  43 |         body: JSON.stringify({ status: response.status(), errors: await response.json() }),
  44 |         contentType: 'application/json',
  45 |       });
  46 |       await expect(dialog.getByText(flow.error).first()).toBeVisible();
  47 |       expect(await evidence(page, info, 'edit-rejected', caseData)).toEqual(before);
  48 |     } else {
  49 |       expect(response.ok()).toBe(true);
  50 |       await expect(dialog).toBeHidden();
  51 |       const after = await evidence(page, info, 'edit-saved', caseData);
  52 |       expect(after.allocations).toHaveLength(1);
  53 |       expect({ ...after.allocations[0], quantity: original.quantity }).toEqual(original);
  54 |       expect(Number(after.allocations[0].quantity)).toBe(flow.quantity);
  55 |       expect(Number(after.stock[0].quantity) - Number(after.allocations[0].quantity)).toBe(10 - flow.quantity);
  56 |       expect({ ...after, allocations: before.allocations }).toEqual(before);
  57 |     }
  58 |   });
  59 | }
  60 | 
```