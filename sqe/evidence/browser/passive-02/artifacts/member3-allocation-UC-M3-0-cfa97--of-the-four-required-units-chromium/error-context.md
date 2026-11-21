# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member3\allocation.spec.ts >> UC-M3-01-A1 alternative: reserve only two of the four required units
- Location: tests\member3\allocation.spec.ts:10:1

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator:  getByRole('dialog').getByLabel('number-field-quantity', { exact: true })
Expected: "2"
Received: "4"
Timeout:  15000ms

Call log:
  - Expect "toHaveValue" with timeout 15000ms
  - waiting for getByRole('dialog').getByLabel('number-field-quantity', { exact: true })
    33 × locator resolved to <input value="4" type="text" inputmode="decimal" data-variant="default" id="mantine-xgjy67et3" aria-label="number-field-quantity" class="m_8fb7ebe7 mantine-Input-input mantine-NumberInput-input"/>
       - unexpected value "4"

```

```yaml
- textbox "number-field-quantity": "4"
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
> 34  |   await expect(input).toHaveValue(String(quantity));
      |                       ^ Error: expect(locator).toHaveValue(expected) failed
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
  56  |     await expect(dialog.getByRole('switch', { name: 'Keep form open', exact: true })).toBeFocused();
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