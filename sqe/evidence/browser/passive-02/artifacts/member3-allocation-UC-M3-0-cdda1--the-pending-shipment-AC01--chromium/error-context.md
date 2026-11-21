# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member3\allocation.spec.ts >> UC-M3-01-M main: allocate four units to the pending shipment [AC01]
- Location: tests\member3\allocation.spec.ts:4:1

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator: getByRole('dialog').getByRole('switch', { name: 'Keep form open', exact: true })
Expected: focused
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeFocused" with timeout 15000ms
  - waiting for getByRole('dialog').getByRole('switch', { name: 'Keep form open', exact: true })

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
- paragraph: "Sales Order: SQE-e408d9540c96617f5ddccea8"
- paragraph: SQE-e408d9540c96617f5ddccea8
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
    - button "action-button-allocate-stock":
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
            - checkbox "Select all records" [checked]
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
        - row "Select record 1 Thumbnail SQE-e408d9540c96617f5ddccea8 Synthetic SQE part 4 - 10 0 / 4 0% 0 / 4 0% row-action-menu-0":
          - cell "Select record 1":
            - checkbox "Select record 1" [checked]
          - cell
          - cell "Thumbnail SQE-e408d9540c96617f5ddccea8":
            - button [disabled]:
              - img
            - img "Thumbnail"
            - text: SQE-e408d9540c96617f5ddccea8
          - cell
          - cell "Synthetic SQE part"
          - cell
          - cell "4"
          - cell
          - cell
          - cell "-"
          - cell "10":
            - paragraph: "10"
          - cell "0 / 4 0%":
            - paragraph: 0 / 4
            - progressbar
          - cell "0 / 4 0%":
            - paragraph: 0 / 4
            - progressbar
          - cell
          - cell "row-action-menu-0":
            - button "row-action-menu-0" [disabled]:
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
- dialog "Allocate Stock":
  - banner:
    - heading "Allocate Stock" [level=2]:
      - paragraph: Allocate Stock
    - button:
      - img
  - separator
  - text: Source Location
  - paragraph: Select the source location for the stock allocation
  - textbox "tree-field-source_location":
    - /placeholder: Select location
  - img
  - table "table-field-items":
    - rowgroup:
      - row "Part Allocated Stock Item Quantity":
        - columnheader "Part"
        - columnheader "Allocated"
        - columnheader "Stock Item"
        - columnheader "Quantity"
        - columnheader
    - rowgroup:
      - 'row "Thumbnail SQE-e408d9540c96617f5ddccea8 0 / 4 0% Thumbnail SQE-e408d9540c96617f5ddccea8 Location: SQE-e408d9540c96617f5ddccea8 OK Quantity: 10 4 action-button-remove-this-row"':
        - cell "Thumbnail SQE-e408d9540c96617f5ddccea8":
          - img "Thumbnail"
          - text: SQE-e408d9540c96617f5ddccea8
        - cell "0 / 4 0%":
          - paragraph: 0 / 4
          - progressbar
        - 'cell "Thumbnail SQE-e408d9540c96617f5ddccea8 Location: SQE-e408d9540c96617f5ddccea8 OK Quantity: 10"':
          - log
          - img "Thumbnail"
          - paragraph: SQE-e408d9540c96617f5ddccea8
          - paragraph: "Location:"
          - paragraph: SQE-e408d9540c96617f5ddccea8
          - text: OK
          - paragraph: "Quantity: 10"
          - img
          - combobox "related-field-stock_item"
        - cell "4":
          - textbox "number-field-quantity": "4"
        - cell "action-button-remove-this-row":
          - button "action-button-remove-this-row":
            - img
  - text: Shipment
  - log
  - paragraph: SQE-e408d9540c96617f5ddccea8
  - paragraph: Shipment S1
  - combobox "related-field-shipment"
  - separator
  - switch "Keep form open Keep form open after submitting"
  - text: Keep form open
  - paragraph: Keep form open after submitting
  - button "Cancel"
  - button "Submit"
```

# Test source

```ts
  1   | import type { Page, TestInfo } from '@playwright/test';
  2   | import { expect, type Scenario } from './fixtures';
  3   | import { scenario } from './environment.mjs';
  4   | 
  5   | export function snapshot(data: Scenario) { return scenario('snapshot', data.name); }
  6   | 
  7   | export async function evidence(page: Page, info: TestInfo, label: string, data: Scenario) {
  8   |   await info.attach(`${label}-screen`, { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
  9   |   const state = snapshot(data);
  10  |   await info.attach(`${label}-persisted-state`, { body: JSON.stringify(state, null, 2), contentType: 'application/json' });
  11  |   return state;
  12  | }
  13  | 
  14  | export async function openAllocation(page: Page, data: Scenario) {
  15  |   await page.goto(`/web/sales/sales-order/${data.order}/line-items`);
  16  |   const row = page.getByRole('row').filter({ hasText: data.name });
  17  |   await expect(row).toBeVisible();
  18  |   await row.getByRole('checkbox').check();
  19  |   await page.getByRole('button', { name: 'action-button-allocate-stock', exact: true }).click();
  20  |   const dialog = page.getByRole('dialog');
  21  |   await expect(dialog.getByText('Shipment S1', { exact: true })).toBeVisible();
  22  |   // Both related selectors can auto-fill independently; finish that work before typing.
  23  |   await page.waitForLoadState('networkidle');
  24  |   await expect(dialog.getByLabel('number-field-quantity', { exact: true })).toHaveValue(String(data.required));
  25  |   return dialog;
  26  | }
  27  | 
  28  | export async function setAllocationQuantity(page: Page, quantity: number) {
  29  |   const input = page.getByRole('dialog').getByLabel('number-field-quantity', { exact: true });
  30  |   await input.focus();
  31  |   await page.keyboard.press('ControlOrMeta+A');
  32  |   // This controlled numeric component preserves multi-digit values with normal key events.
  33  |   await page.keyboard.type(String(quantity), { delay: 100 });
  34  |   await expect(input).toHaveValue(String(quantity));
  35  | }
  36  | 
  37  | export async function allocate(page: Page, data: Scenario, quantity = data.required, keyboard = false) {
  38  |   const dialog = await openAllocation(page, data);
  39  |   const input = dialog.getByLabel('number-field-quantity', { exact: true });
  40  |   if (keyboard) {
  41  |     const source = dialog.getByLabel('tree-field-source_location', { exact: true });
  42  |     await source.focus();
  43  |     await expect(source).toBeFocused();
  44  |     await page.keyboard.press('Tab');
  45  |     await expect(dialog.getByLabel('related-field-stock_item', { exact: true })).toBeFocused();
  46  |     await page.keyboard.press('Tab');
  47  |     await expect(input).toBeFocused();
  48  |     await page.keyboard.press('ControlOrMeta+A');
  49  |     await page.keyboard.type(String(quantity), { delay: 100 });
  50  |     await expect(input).toHaveValue(String(quantity));
  51  |     await page.keyboard.press('Tab');
  52  |     await expect(dialog.getByRole('button', { name: 'action-button-remove-this-row', exact: true })).toBeFocused();
  53  |     await page.keyboard.press('Tab');
  54  |     await expect(dialog.getByLabel('related-field-shipment', { exact: true })).toBeFocused();
  55  |     await page.keyboard.press('Tab');
> 56  |     await expect(dialog.getByRole('switch', { name: 'Keep form open', exact: true })).toBeFocused();
      |                                                                                       ^ Error: expect(locator).toBeFocused() failed
  57  |     await page.keyboard.press('Tab');
  58  |     await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
  59  |     await page.keyboard.press('Tab');
  60  |     await expect(dialog.getByRole('button', { name: 'Submit', exact: true })).toBeFocused();
  61  |     await page.keyboard.press('Enter');
  62  |   } else {
  63  |     await setAllocationQuantity(page, quantity);
  64  |     await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  65  |   }
  66  |   await expect(page.getByText('Stock items allocated', { exact: true })).toBeVisible();
  67  |   await expect(dialog).toBeHidden();
  68  | }
  69  | 
  70  | export async function assertAllocated(page: Page, data: Scenario, quantity: number, info: TestInfo) {
  71  |   const state = await evidence(page, info, 'allocation', data);
  72  |   expect(state.allocations).toHaveLength(1);
  73  |   expect(state.allocations[0]).toMatchObject({ item_id: data.stock, line_id: data.line, shipment_id: data.shipment });
  74  |   expect(Number(state.allocations[0].quantity)).toBe(quantity);
  75  |   expect(Number(state.lines[0].shipped)).toBe(0);
  76  |   expect(state.shipments[0].shipment_date).toBeNull();
  77  |   expect(state.stock).toHaveLength(1);
  78  |   expect(Number(state.stock[0].quantity)).toBe(data.initial_stock);
  79  |   expect(state.stock[0].location_id).toBe(data.location);
  80  |   expect(state.stock[0].customer_id).toBeNull();
  81  |   expect(Number(state.stock[0].quantity) - Number(state.allocations[0].quantity)).toBe(data.initial_stock - quantity);
  82  |   return state;
  83  | }
  84  | 
  85  | export async function openCompletion(page: Page, data: Scenario) {
  86  |   await page.goto(`/web/sales/shipment/${data.shipment}/detail`);
  87  |   await expect(page.getByText(data.name, { exact: false }).first()).toBeVisible();
  88  |   await page.getByRole('button', { name: 'Send Shipment', exact: true }).click();
  89  |   const dialog = page.getByRole('dialog');
  90  |   await expect(dialog.getByLabel('text-field-tracking_number', { exact: true })).toBeVisible();
  91  |   return dialog;
  92  | }
  93  | 
  94  | export async function submitCompletion(page: Page, keyboard = false) {
  95  |   const dialog = page.getByRole('dialog');
  96  |   if (keyboard) await page.keyboard.press('Enter');
  97  |   else await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  98  |   await expect(page.getByText('Shipment completed successfully', { exact: true })).toBeVisible({ timeout: 45000 });
  99  |   await expect(page.getByText(/^shipped$/i)).toBeVisible();
  100 |   await expect(page.getByRole('button', { name: 'Send Shipment', exact: true })).toHaveCount(0);
  101 | }
  102 | 
  103 | export async function assertCompleted(page: Page, data: Scenario, quantity: number, before: any, info: TestInfo) {
  104 |   const state = await evidence(page, info, 'completion', data);
  105 |   expect(state.shipments[0].shipment_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  106 |   expect(Number(state.lines[0].shipped)).toBe(quantity);
  107 |   expect(state.allocations).toHaveLength(1);
  108 |   expect(state.allocations[0].pk).toBe(before.allocations[0].pk);
  109 |   expect(state.allocations[0]).toMatchObject({ line_id: data.line, shipment_id: data.shipment });
  110 |   expect(Number(state.allocations[0].quantity)).toBe(quantity);
  111 |   const shipped = state.stock.filter((item: any) => item.sales_order_id === data.order);
  112 |   const remaining = state.stock.filter((item: any) => item.location_id === data.location && item.customer_id === null);
  113 |   expect(shipped.reduce((sum: number, item: any) => sum + Number(item.quantity), 0)).toBe(quantity);
  114 |   expect(remaining.reduce((sum: number, item: any) => sum + Number(item.quantity), 0)).toBe(data.initial_stock - quantity);
  115 |   expect(state.stock.reduce((sum: number, item: any) => sum + Number(item.quantity), 0)).toBe(data.initial_stock);
  116 |   expect(shipped[0]).toMatchObject({ customer_id: data.customer, location_id: null, pk: state.allocations[0].item_id });
  117 |   if (quantity < data.initial_stock) expect(shipped[0].parent_id).toBe(data.stock);
  118 |   return state;
  119 | }
  120 | 
```