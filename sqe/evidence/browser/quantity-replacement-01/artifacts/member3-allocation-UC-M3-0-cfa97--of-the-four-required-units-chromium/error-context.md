# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member3\allocation.spec.ts >> UC-M3-01-A1 alternative: reserve only two of the four required units
- Location: tests\member3\allocation.spec.ts:10:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 2
Received: 4
```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - generic [ref=f1e6]:
    - generic [ref=f1e7]:
      - button "navigation-menu" [ref=f1e8] [cursor=pointer]:
        - img "InvenTree Logo" [ref=f1e9]
      - tablist [ref=f1e11]:
        - tab "Dashboard" [ref=f1e12] [cursor=pointer]
        - tab "Parts" [ref=f1e14] [cursor=pointer]
        - tab "Stock" [ref=f1e16] [cursor=pointer]
        - tab "Sales" [selected] [ref=f1e18] [cursor=pointer]
    - generic [ref=f1e20]:
      - button "open-search" [ref=f1e21] [cursor=pointer]
      - button "open-spotlight" [ref=f1e26] [cursor=pointer]
      - button "barcode-scan-button-any" [ref=f1e30] [cursor=pointer]
      - button "open-notifications" [ref=f1e37] [cursor=pointer]
      - button [ref=f1e42] [cursor=pointer]:
        - paragraph [ref=f1e44]: sqe_operator
  - generic [ref=f1e48]:
    - generic [ref=f1e49]:
      - link "breadcrumb-0-sales" [ref=f1e54] [cursor=pointer]:
        - /url: /web/sales/
        - paragraph [ref=f1e56]: Sales
      - generic [ref=f1e58]:
        - generic [ref=f1e59]:
          - generic [ref=f1e61]:
            - paragraph [ref=f1e62]: "Sales Order: SQE-9b08de4f735b1eec2bc91199"
            - paragraph [ref=f1e64]: SQE-9b08de4f735b1eec2bc91199
          - generic [ref=f1e65]: Pending
        - generic [ref=f1e68]:
          - button "Issue Order" [ref=f1e69] [cursor=pointer]
          - button "action-menu-barcode-actions" [ref=f1e76] [cursor=pointer]
          - button "action-menu-printing-actions" [ref=f1e87] [cursor=pointer]
          - button "action-menu-order-actions" [ref=f1e98] [cursor=pointer]
    - generic "salesorder" [ref=f1e105]:
      - generic "panel-group-salesorder" [ref=f1e106]:
        - tablist "panel-tabs-salesorder" [ref=f1e107]:
          - generic [ref=f1e108]:
            - tab "Order Details" [ref=f1e109] [cursor=pointer]
            - tab "Line Items" [selected] [ref=f1e117] [cursor=pointer]
            - tab "Shipments" [ref=f1e123] [cursor=pointer]
            - tab "Allocated Stock" [ref=f1e132] [cursor=pointer]
            - tab "Parameters" [ref=f1e139] [cursor=pointer]
            - tab "Attachments" [ref=f1e147] [cursor=pointer]
            - tab "Notes" [ref=f1e154] [cursor=pointer]
          - separator [ref=f1e161]
          - button [ref=f1e163] [cursor=pointer]
        - tabpanel "Line Items" [ref=f1e168]:
          - generic [ref=f1e169]:
            - paragraph [ref=f1e171]: Line Items
            - separator [ref=f1e172]
            - generic [ref=f1e173]:
              - generic [ref=f1e174]:
                - button [expanded] [ref=f1e175] [cursor=pointer]:
                  - paragraph [ref=f1e180]: Line Items
                - region "Line Items" [ref=f1e181]:
                  - generic [ref=f1e183]:
                    - generic [ref=f1e184]:
                      - generic [ref=f1e185]:
                        - button "action-menu-add-line-item" [ref=f1e187] [cursor=pointer]
                        - button "action-button-allocate-stock" [disabled] [ref=f1e194]
                        - button "action-button-auto-allocate-stock" [ref=f1e199] [cursor=pointer]
                      - generic [ref=f1e206]:
                        - textbox "table-search-input" [ref=f1e213]:
                          - /placeholder: Search
                        - button "table-refresh" [ref=f1e214] [cursor=pointer]
                        - button "table-select-columns" [ref=f1e219] [cursor=pointer]
                        - button "table-select-filters" [ref=f1e226] [cursor=pointer]
                        - button "table-export-data" [ref=f1e230] [cursor=pointer]
                    - generic [ref=f1e236]:
                      - table [ref=f1e240]:
                        - rowgroup [ref=f1e241]:
                          - row [ref=f1e242]:
                            - columnheader [ref=f1e243]:
                              - checkbox "Select all records" [ref=f1e247] [cursor=pointer]
                            - button "Line Item Sorted ascending" [ref=f1e248] [cursor=pointer]:
                              - generic [ref=f1e249]:
                                - generic "Line Item" [ref=f1e251]
                                - img "Sorted ascending" [ref=f1e252]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e257]
                            - button "Part Not sorted" [ref=f1e258] [cursor=pointer]:
                              - generic [ref=f1e259]:
                                - generic "Part" [ref=f1e261]
                                - img "Not sorted" [ref=f1e262]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e267]
                            - button "IPN Not sorted" [ref=f1e268] [cursor=pointer]:
                              - generic [ref=f1e269]:
                                - generic "IPN" [ref=f1e271]
                                - img "Not sorted" [ref=f1e272]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e277]
                            - columnheader "Description" [ref=f1e278]:
                              - generic "Description" [ref=f1e281]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e282]
                            - button "Reference Not sorted" [ref=f1e283] [cursor=pointer]:
                              - generic [ref=f1e284]:
                                - generic "Reference" [ref=f1e286]
                                - img "Not sorted" [ref=f1e287]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e292]
                            - button "Quantity Not sorted" [ref=f1e293] [cursor=pointer]:
                              - generic [ref=f1e294]:
                                - generic "Quantity" [ref=f1e296]
                                - img "Not sorted" [ref=f1e297]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e302]
                            - columnheader "Sale Price" [ref=f1e303]:
                              - generic "Sale Price" [ref=f1e306]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e307]
                            - columnheader "Total Price" [ref=f1e308]:
                              - generic "Total Price" [ref=f1e311]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e312]
                            - button "Target Date Not sorted" [ref=f1e313] [cursor=pointer]:
                              - generic [ref=f1e314]:
                                - generic "Target Date" [ref=f1e316]
                                - img "Not sorted" [ref=f1e317]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e322]
                            - columnheader "Available Stock" [ref=f1e323]:
                              - generic "Available Stock" [ref=f1e326]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e327]
                            - button "Allocated Not sorted" [ref=f1e328] [cursor=pointer]:
                              - generic [ref=f1e329]:
                                - generic "Allocated" [ref=f1e331]
                                - img "Not sorted" [ref=f1e332]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e337]
                            - button "Shipped Not sorted" [ref=f1e338] [cursor=pointer]:
                              - generic [ref=f1e339]:
                                - generic "Shipped" [ref=f1e341]
                                - img "Not sorted" [ref=f1e342]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e347]
                            - columnheader "Notes" [ref=f1e348]:
                              - generic "Notes" [ref=f1e351]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e352]
                            - columnheader [ref=f1e353]:
                              - button [ref=f1e357] [cursor=pointer]
                        - rowgroup [ref=f1e364]:
                          - row [ref=f1e365] [cursor=pointer]:
                            - cell [ref=f1e366]:
                              - checkbox "Select record 1" [ref=f1e370]
                            - cell [ref=f1e371]
                            - cell [ref=f1e372]:
                              - generic [ref=f1e373]:
                                - button [ref=f1e374]
                                - generic [ref=f1e379]:
                                  - img "Thumbnail" [ref=f1e381]
                                  - text: SQE-9b08de4f735b1eec2bc91199
                            - cell [ref=f1e382]
                            - cell "Synthetic SQE part" [ref=f1e383]
                            - cell [ref=f1e385]
                            - cell "4" [ref=f1e386]
                            - cell [ref=f1e387]
                            - cell [ref=f1e388]
                            - cell "-" [ref=f1e389]
                            - cell [ref=f1e390]:
                              - paragraph [ref=f1e391]: "6"
                            - cell [ref=f1e392]:
                              - generic [ref=f1e393]:
                                - paragraph [ref=f1e395]: 4 / 4
                                - progressbar [ref=f1e397]
                            - cell [ref=f1e398]:
                              - generic [ref=f1e399]:
                                - paragraph [ref=f1e401]: 0 / 4
                                - generic [ref=f1e402]:
                                  - progressbar
                            - cell [ref=f1e403]
                            - cell [ref=f1e404]:
                              - button "row-action-menu-0" [ref=f1e405]
                      - generic [ref=f1e413]:
                        - generic [ref=f1e414]: 1 - 1 / 1
                        - generic [ref=f1e415]:
                          - generic [ref=f1e416]: Records per page
                          - button "25" [ref=f1e417] [cursor=pointer]
                        - generic [ref=f1e426]:
                          - button "Previous page" [disabled] [ref=f1e427]
                          - button "1" [ref=f1e430] [cursor=pointer]
                          - button "Next page" [disabled] [ref=f1e431]
                      - generic: No records found
              - generic [ref=f1e434]:
                - button [expanded] [ref=f1e435] [cursor=pointer]:
                  - paragraph [ref=f1e440]: Extra Line Items
                - region "Extra Line Items" [ref=f1e441]:
                  - generic [ref=f1e443]:
                    - generic [ref=f1e444]:
                      - button "action-menu-add-extra-line-item" [ref=f1e447] [cursor=pointer]
                      - generic [ref=f1e454]:
                        - textbox "table-search-input" [ref=f1e461]:
                          - /placeholder: Search
                        - button "table-refresh" [ref=f1e462] [cursor=pointer]
                        - button "table-select-columns" [ref=f1e467] [cursor=pointer]
                    - generic [ref=f1e474]:
                      - table [ref=f1e478]:
                        - rowgroup [ref=f1e479]:
                          - row [ref=f1e480]:
                            - columnheader [ref=f1e481]:
                              - checkbox "Select all records" [ref=f1e485] [cursor=pointer]
                            - button "Line Item Sorted ascending" [ref=f1e486] [cursor=pointer]:
                              - generic [ref=f1e487]:
                                - generic "Line Item" [ref=f1e489]
                                - img "Sorted ascending" [ref=f1e490]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e495]
                            - columnheader "Reference" [ref=f1e496]:
                              - generic "Reference" [ref=f1e499]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e500]
                            - columnheader "Description" [ref=f1e501]:
                              - generic "Description" [ref=f1e504]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e505]
                            - columnheader "Quantity" [ref=f1e506]:
                              - generic "Quantity" [ref=f1e509]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e510]
                            - columnheader "Unit Price" [ref=f1e511]:
                              - generic "Unit Price" [ref=f1e514]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e515]
                            - columnheader "Total Price" [ref=f1e516]:
                              - generic "Total Price" [ref=f1e519]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e520]
                            - columnheader "Note" [ref=f1e521]:
                              - generic "Note" [ref=f1e524]
                              - generic "Drag to resize column, double-click to reset" [ref=f1e525]
                            - columnheader [ref=f1e526]:
                              - button [ref=f1e530] [cursor=pointer]
                        - rowgroup [ref=f1e537]:
                          - row [ref=f1e538]:
                            - cell [ref=f1e539]
                      - generic: No records found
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
  30  |   // Replace the value in one actionable browser operation. Separate selection and
  31  |   // typing left the original value intact in team-final-02; never submit that value.
  32  |   // Keyboard focus/order and Enter submission remain explicit in the main flow.
  33  |   await input.fill(String(quantity));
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
  56  |     await expect(dialog.getByRole('switch', { name: 'Keep form open Keep form open after submitting', exact: true })).toBeFocused();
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
> 74  |   expect(Number(state.allocations[0].quantity)).toBe(quantity);
      |                                                 ^ Error: expect(received).toBe(expected) // Object.is equality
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