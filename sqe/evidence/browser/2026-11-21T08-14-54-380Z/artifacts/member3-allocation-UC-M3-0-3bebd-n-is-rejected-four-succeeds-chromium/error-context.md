# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member3\allocation.spec.ts >> UC-M3-01-E2 exception and correction: eleven is rejected, four succeeds
- Location: tests\member3\allocation.spec.ts:31:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('dialog').getByText(/Available quantity \(10\) exceeded/).first()
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByRole('dialog').getByText(/Available quantity \(10\) exceeded/).first()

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
- paragraph: "Sales Order: SQE-d0b3d7267905f8f05eda5abf"
- paragraph: SQE-d0b3d7267905f8f05eda5abf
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
  - tab "Line Items" [selected]:
    - img
    - text: Line Items
  - tab "Shipments":
    - img
    - text: Shipments
  - tab "Allocated Stock":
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
- tabpanel "Line Items":
  - paragraph: Line Items
  - separator
  - button "Line Items" [expanded]:
    - img
    - paragraph: Line Items
  - region "Line Items":
    - button "action-menu-add-line-item":
      - img
      - img
    - button "action-button-allocate-stock" [disabled]:
      - img
    - button "action-button-auto-allocate-stock":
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
        - row "Select all records Line Item Sorted ascending Part Not sorted IPN Not sorted Description Reference Not sorted Quantity Not sorted Sale Price Total Price Target Date Not sorted Available Stock Allocated Not sorted Shipped Not sorted Notes":
          - columnheader "Select all records":
            - checkbox "Select all records"
          - button "Line Item Sorted ascending":
            - text: Line Item
            - img "Sorted ascending":
              - img
          - button "Part Not sorted":
            - text: Part
            - img "Not sorted":
              - img
          - button "IPN Not sorted":
            - text: IPN
            - img "Not sorted":
              - img
          - columnheader "Description"
          - button "Reference Not sorted":
            - text: Reference
            - img "Not sorted":
              - img
          - button "Quantity Not sorted":
            - text: Quantity
            - img "Not sorted":
              - img
          - columnheader "Sale Price"
          - columnheader "Total Price"
          - button "Target Date Not sorted":
            - text: Target Date
            - img "Not sorted":
              - img
          - columnheader "Available Stock"
          - button "Allocated Not sorted":
            - text: Allocated
            - img "Not sorted":
              - img
          - button "Shipped Not sorted":
            - text: Shipped
            - img "Not sorted":
              - img
          - columnheader "Notes"
          - columnheader:
            - button:
              - img
      - rowgroup:
        - row "Select record 1 Thumbnail SQE-d0b3d7267905f8f05eda5abf Synthetic SQE part 4 - 6 4 / 4 100% 0 / 4 0% row-action-menu-0":
          - cell "Select record 1":
            - checkbox "Select record 1"
          - cell
          - cell "Thumbnail SQE-d0b3d7267905f8f05eda5abf":
            - button:
              - img
            - img "Thumbnail"
            - text: SQE-d0b3d7267905f8f05eda5abf
          - cell
          - cell "Synthetic SQE part"
          - cell
          - cell "4"
          - cell
          - cell
          - cell "-"
          - cell "6":
            - paragraph: "6"
          - cell "4 / 4 100%":
            - paragraph: 4 / 4
            - progressbar
          - cell "0 / 4 0%":
            - paragraph: 0 / 4
            - progressbar
          - cell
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
  - button "Extra Line Items" [expanded]:
    - img
    - paragraph: Extra Line Items
  - region "Extra Line Items":
    - button "action-menu-add-extra-line-item":
      - img
      - img
    - img
    - textbox "table-search-input":
      - /placeholder: Search
    - button "table-refresh":
      - img
    - button "table-select-columns":
      - img
    - table:
      - rowgroup:
        - row "Select all records Line Item Sorted ascending Reference Description Quantity Unit Price Total Price Note":
          - columnheader "Select all records":
            - checkbox "Select all records"
          - button "Line Item Sorted ascending":
            - text: Line Item
            - img "Sorted ascending":
              - img
          - columnheader "Reference"
          - columnheader "Description"
          - columnheader "Quantity"
          - columnheader "Unit Price"
          - columnheader "Total Price"
          - columnheader "Note"
          - columnheader:
            - button:
              - img
      - rowgroup:
        - row:
          - cell
    - img
    - text: No records found
```

# Test source

```ts
  1  | import { test, expect } from '../../shared/fixtures';
  2  | import { allocate, assertAllocated, evidence, openAllocation, snapshot } from '../../shared/workflows';
  3  | 
  4  | test('UC-M3-01-M main: allocate four units to the pending shipment [AC01]', async ({ page, caseData }, info) => {
  5  |   await allocate(page, caseData, 4);
  6  |   await assertAllocated(page, caseData, 4, info);
  7  | });
  8  | 
  9  | test('UC-M3-01-A1 alternative: reserve only two of the four required units', async ({ page, caseData }, info) => {
  10 |   await allocate(page, caseData, 2);
  11 |   await assertAllocated(page, caseData, 2, info);
  12 | });
  13 | 
  14 | test.describe('Available stock boundary', () => {
  15 |   test.use({ seedArgs: ['--required', '10'] });
  16 |   test('UC-M3-01-A2 alternative: allocate exactly all ten available units', async ({ page, caseData }, info) => {
  17 |     await allocate(page, caseData, 10);
  18 |     await assertAllocated(page, caseData, 10, info);
  19 |   });
  20 | });
  21 | 
  22 | test('UC-M3-01-E1 exception: zero quantity is explained and does not reserve stock', async ({ page, caseData }, info) => {
  23 |   const before = snapshot(caseData);
  24 |   const dialog = await openAllocation(page, caseData);
  25 |   await dialog.getByLabel('number-field-quantity', { exact: true }).fill('0');
  26 |   await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  27 |   await expect(dialog.getByText('Quantity must be positive', { exact: true }).first()).toBeVisible();
  28 |   expect(await evidence(page, info, 'zero-rejected', caseData)).toEqual(before);
  29 | });
  30 | 
  31 | test('UC-M3-01-E2 exception and correction: eleven is rejected, four succeeds', async ({ page, caseData }, info) => {
  32 |   const before = snapshot(caseData);
  33 |   const dialog = await openAllocation(page, caseData);
  34 |   await dialog.getByLabel('number-field-quantity', { exact: true }).fill('11');
  35 |   await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
> 36 |   await expect(dialog.getByText(/Available quantity \(10\) exceeded/).first()).toBeVisible();
     |                                                                                ^ Error: expect(locator).toBeVisible() failed
  37 |   expect(await evidence(page, info, 'overstock-rejected', caseData)).toEqual(before);
  38 |   await dialog.getByLabel('number-field-quantity', { exact: true }).fill('4');
  39 |   await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  40 |   await expect(page.getByText('Stock items allocated', { exact: true })).toBeVisible();
  41 |   await assertAllocated(page, caseData, 4, info);
  42 | });
  43 | 
```