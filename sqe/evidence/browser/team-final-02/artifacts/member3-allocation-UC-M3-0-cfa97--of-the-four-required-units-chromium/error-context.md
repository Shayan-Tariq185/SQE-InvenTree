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
    33 × locator resolved to <input value="4" type="text" inputmode="decimal" data-variant="default" id="mantine-wbt89az5w" aria-label="number-field-quantity" class="m_8fb7ebe7 mantine-Input-input mantine-NumberInput-input"/>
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
  30  |   // Wait for an actionable input, then keep each keyboard action tied to that input.
  31  |   // The event probe verifies normal typing and blur retain partial/invalid values.
  32  |   await input.click();
  33  |   await input.press('ControlOrMeta+A');
  34  |   await input.pressSequentially(String(quantity), { delay: 100 });
> 35  |   await expect(input).toHaveValue(String(quantity));
      |                       ^ Error: expect(locator).toHaveValue(expected) failed
  36  | }
  37  | 
  38  | export async function allocate(page: Page, data: Scenario, quantity = data.required, keyboard = false) {
  39  |   const dialog = await openAllocation(page, data);
  40  |   const input = dialog.getByLabel('number-field-quantity', { exact: true });
  41  |   if (keyboard) {
  42  |     const source = dialog.getByLabel('tree-field-source_location', { exact: true });
  43  |     await source.focus();
  44  |     await expect(source).toBeFocused();
  45  |     await page.keyboard.press('Tab');
  46  |     await expect(dialog.getByLabel('related-field-stock_item', { exact: true })).toBeFocused();
  47  |     await page.keyboard.press('Tab');
  48  |     await expect(input).toBeFocused();
  49  |     await page.keyboard.press('ControlOrMeta+A');
  50  |     await page.keyboard.type(String(quantity), { delay: 100 });
  51  |     await expect(input).toHaveValue(String(quantity));
  52  |     await page.keyboard.press('Tab');
  53  |     await expect(dialog.getByRole('button', { name: 'action-button-remove-this-row', exact: true })).toBeFocused();
  54  |     await page.keyboard.press('Tab');
  55  |     await expect(dialog.getByLabel('related-field-shipment', { exact: true })).toBeFocused();
  56  |     await page.keyboard.press('Tab');
  57  |     await expect(dialog.getByRole('switch', { name: 'Keep form open Keep form open after submitting', exact: true })).toBeFocused();
  58  |     await page.keyboard.press('Tab');
  59  |     await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
  60  |     await page.keyboard.press('Tab');
  61  |     await expect(dialog.getByRole('button', { name: 'Submit', exact: true })).toBeFocused();
  62  |     await page.keyboard.press('Enter');
  63  |   } else {
  64  |     await setAllocationQuantity(page, quantity);
  65  |     await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  66  |   }
  67  |   await expect(page.getByText('Stock items allocated', { exact: true })).toBeVisible();
  68  |   await expect(dialog).toBeHidden();
  69  | }
  70  | 
  71  | export async function assertAllocated(page: Page, data: Scenario, quantity: number, info: TestInfo) {
  72  |   const state = await evidence(page, info, 'allocation', data);
  73  |   expect(state.allocations).toHaveLength(1);
  74  |   expect(state.allocations[0]).toMatchObject({ item_id: data.stock, line_id: data.line, shipment_id: data.shipment });
  75  |   expect(Number(state.allocations[0].quantity)).toBe(quantity);
  76  |   expect(Number(state.lines[0].shipped)).toBe(0);
  77  |   expect(state.shipments[0].shipment_date).toBeNull();
  78  |   expect(state.stock).toHaveLength(1);
  79  |   expect(Number(state.stock[0].quantity)).toBe(data.initial_stock);
  80  |   expect(state.stock[0].location_id).toBe(data.location);
  81  |   expect(state.stock[0].customer_id).toBeNull();
  82  |   expect(Number(state.stock[0].quantity) - Number(state.allocations[0].quantity)).toBe(data.initial_stock - quantity);
  83  |   return state;
  84  | }
  85  | 
  86  | export async function openCompletion(page: Page, data: Scenario) {
  87  |   await page.goto(`/web/sales/shipment/${data.shipment}/detail`);
  88  |   await expect(page.getByText(data.name, { exact: false }).first()).toBeVisible();
  89  |   await page.getByRole('button', { name: 'Send Shipment', exact: true }).click();
  90  |   const dialog = page.getByRole('dialog');
  91  |   await expect(dialog.getByLabel('text-field-tracking_number', { exact: true })).toBeVisible();
  92  |   return dialog;
  93  | }
  94  | 
  95  | export async function submitCompletion(page: Page, keyboard = false) {
  96  |   const dialog = page.getByRole('dialog');
  97  |   if (keyboard) await page.keyboard.press('Enter');
  98  |   else await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  99  |   await expect(page.getByText('Shipment completed successfully', { exact: true })).toBeVisible({ timeout: 45000 });
  100 |   await expect(page.getByText(/^shipped$/i)).toBeVisible();
  101 |   await expect(page.getByRole('button', { name: 'Send Shipment', exact: true })).toHaveCount(0);
  102 | }
  103 | 
  104 | export async function assertCompleted(page: Page, data: Scenario, quantity: number, before: any, info: TestInfo) {
  105 |   const state = await evidence(page, info, 'completion', data);
  106 |   expect(state.shipments[0].shipment_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  107 |   expect(Number(state.lines[0].shipped)).toBe(quantity);
  108 |   expect(state.allocations).toHaveLength(1);
  109 |   expect(state.allocations[0].pk).toBe(before.allocations[0].pk);
  110 |   expect(state.allocations[0]).toMatchObject({ line_id: data.line, shipment_id: data.shipment });
  111 |   expect(Number(state.allocations[0].quantity)).toBe(quantity);
  112 |   const shipped = state.stock.filter((item: any) => item.sales_order_id === data.order);
  113 |   const remaining = state.stock.filter((item: any) => item.location_id === data.location && item.customer_id === null);
  114 |   expect(shipped.reduce((sum: number, item: any) => sum + Number(item.quantity), 0)).toBe(quantity);
  115 |   expect(remaining.reduce((sum: number, item: any) => sum + Number(item.quantity), 0)).toBe(data.initial_stock - quantity);
  116 |   expect(state.stock.reduce((sum: number, item: any) => sum + Number(item.quantity), 0)).toBe(data.initial_stock);
  117 |   expect(shipped[0]).toMatchObject({ customer_id: data.customer, location_id: null, pk: state.allocations[0].item_id });
  118 |   if (quantity < data.initial_stock) expect(shipped[0].parent_id).toBe(data.stock);
  119 |   return state;
  120 | }
  121 | 
```