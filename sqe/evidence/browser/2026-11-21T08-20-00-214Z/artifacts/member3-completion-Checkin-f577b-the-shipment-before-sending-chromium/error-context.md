# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member3\completion.spec.ts >> Checking requirement >> UC-M3-02-E2 exception and correction: check the shipment before sending
- Location: tests\member3\completion.spec.ts:65:3

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.click: Test timeout of 120000ms exceeded.
Call log:
  - waiting for getByRole('menuitem', { name: /^Check$/ })

```

# Page snapshot

```yaml
- generic [ref=f1e1]:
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
        - generic [ref=f1e53]:
          - link "breadcrumb-0-sales" [ref=f1e54] [cursor=pointer]:
            - /url: /web/sales/
            - paragraph [ref=f1e56]: Sales
          - generic [ref=f1e57]: ">"
          - link "breadcrumb-1-sqe-d801f7189329106c5a8ea502" [ref=f1e58] [cursor=pointer]:
            - /url: /web/sales/sales-order/14/
            - paragraph [ref=f1e60]: SQE-d801f7189329106c5a8ea502
        - generic [ref=f1e62]:
          - generic [ref=f1e63]:
            - generic [ref=f1e65]:
              - paragraph [ref=f1e66]: "Sales Order Shipment: S1"
              - paragraph [ref=f1e68]: "Sales Order: SQE-d801f7189329106c5a8ea502"
            - generic [ref=f1e69]:
              - generic [ref=f1e70]: Pending
              - generic [ref=f1e72]: Not Checked
          - generic [ref=f1e74]:
            - button "Send Shipment" [ref=f1e75] [cursor=pointer]
            - button "action-menu-barcode-actions" [ref=f1e84] [cursor=pointer]
            - button "action-menu-printing-actions" [ref=f1e95] [cursor=pointer]
            - button "action-menu-shipment-actions" [ref=f1e106] [cursor=pointer]
      - generic "salesordershipment" [ref=f1e113]:
        - generic "panel-group-salesordershipment" [ref=f1e114]:
          - tablist "panel-tabs-salesordershipment" [ref=f1e115]:
            - generic [ref=f1e116]:
              - tab "Shipment Details" [selected] [ref=f1e117] [cursor=pointer]
              - tab "Allocated Stock" [ref=f1e125] [cursor=pointer]
              - tab "Parameters" [ref=f1e132] [cursor=pointer]
              - tab "Attachments" [ref=f1e140] [cursor=pointer]
              - tab "Notes" [ref=f1e147] [cursor=pointer]
            - separator [ref=f1e154]
            - button [ref=f1e156] [cursor=pointer]
          - tabpanel "Shipment Details" [ref=f1e161]:
            - generic [ref=f1e162]:
              - paragraph [ref=f1e164]: Shipment Details
              - separator [ref=f1e165]
              - generic [ref=f1e168]:
                - table [ref=f1e179]:
                  - rowgroup [ref=f1e184]:
                    - row [ref=f1e185]:
                      - cell [ref=f1e186]:
                        - paragraph [ref=f1e192]: Sales Order
                      - cell [ref=f1e193]:
                        - link [ref=f1e194] [cursor=pointer]:
                          - /url: /web/sales/sales-order/14/
                          - paragraph [ref=f1e195]: SQE-d801f7189329106c5a8ea502
                      - cell [ref=f1e196]
                    - row [ref=f1e197]:
                      - cell [ref=f1e198]:
                        - paragraph [ref=f1e203]: Customer
                      - cell [ref=f1e204]:
                        - link [ref=f1e205] [cursor=pointer]:
                          - /url: /web/company/14/
                          - paragraph [ref=f1e206]: SQE-d801f7189329106c5a8ea502
                      - cell [ref=f1e207]
                - table [ref=f1e210]:
                  - rowgroup [ref=f1e215]:
                    - row [ref=f1e216]:
                      - cell [ref=f1e217]:
                        - paragraph [ref=f1e222]: Shipment Reference
                      - cell [ref=f1e223]:
                        - paragraph [ref=f1e226]: S1
                      - cell [ref=f1e227]:
                        - button [ref=f1e228] [cursor=pointer]
                    - row [ref=f1e233]:
                      - cell [ref=f1e234]:
                        - paragraph [ref=f1e239]: Tracking Number
                      - cell "---" [ref=f1e240]
                      - cell [ref=f1e243]
                    - row [ref=f1e244]:
                      - cell [ref=f1e245]:
                        - paragraph [ref=f1e250]: Invoice Number
                      - cell "---" [ref=f1e251]
                      - cell [ref=f1e254]
                - table [ref=f1e257]:
                  - rowgroup [ref=f1e262]:
                    - row [ref=f1e263]:
                      - cell [ref=f1e264]:
                        - paragraph [ref=f1e269]: Shipping Address
                      - cell [ref=f1e270]:
                        - paragraph [ref=f1e273]: Not specified
                      - cell [ref=f1e274]
                - table [ref=f1e277]:
                  - rowgroup [ref=f1e282]:
                    - row [ref=f1e283]:
                      - cell [ref=f1e284]:
                        - paragraph [ref=f1e295]: Allocated Items
                      - cell [ref=f1e296]:
                        - paragraph [ref=f1e299]: "1"
                      - cell [ref=f1e300]
                    - row [ref=f1e301]:
                      - cell [ref=f1e302]:
                        - paragraph [ref=f1e306]: Checked By
                      - cell [ref=f1e307]:
                        - paragraph [ref=f1e310]: Not checked
                      - cell [ref=f1e311]
  - generic:
    - tooltip "Shipment Actions"
    - menu [ref=f1e314]:
      - menuitem "action-menu-shipment-actions-edit" [ref=f1e316] [cursor=pointer]:
        - generic [ref=f1e322]: Edit
      - menuitem "action-menu-shipment-actions-check" [ref=f1e324] [cursor=pointer]:
        - generic [ref=f1e329]: Check
      - menuitem "action-menu-shipment-actions-cancel" [ref=f1e331] [cursor=pointer]:
        - generic [ref=f1e336]: Cancel
```

# Test source

```ts
  1  | import { test, expect } from '../../shared/fixtures';
  2  | import { allocateSeed } from '../../shared/api.mjs';
  3  | import { allocate, assertCompleted, evidence, openCompletion, snapshot, submitCompletion } from '../../shared/workflows';
  4  | 
  5  | test('UC-M3-02-M main: complete the same browser allocation using the keyboard [AC02]', async ({ page, caseData }, info) => {
  6  |   await allocate(page, caseData, 4);
  7  |   const before = snapshot(caseData);
  8  |   const dialog = await openCompletion(page, caseData);
  9  |   const date = dialog.getByLabel('date-field-shipment_date', { exact: true });
  10 |   const shipmentDate = await date.inputValue();
  11 |   await date.focus();
  12 |   await expect(date).toBeFocused();
  13 |   await page.keyboard.press('Tab');
  14 |   await expect(dialog.locator('button').nth(1), 'Date clear control follows the date input').toBeFocused();
  15 |   for (const field of ['tracking_number', 'invoice_number', 'link']) {
  16 |     await page.keyboard.press('Tab');
  17 |     await expect(dialog.getByLabel(`text-field-${field}`, { exact: true })).toBeFocused();
  18 |   }
  19 |   await page.keyboard.press('Tab');
  20 |   await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
  21 |   await page.keyboard.press('Tab');
  22 |   await expect(dialog.getByRole('button', { name: 'Submit', exact: true })).toBeFocused();
  23 |   await info.attach('keyboard-order', { body: JSON.stringify(['shipment_date', 'clear date', 'tracking_number', 'invoice_number', 'link', 'Cancel', 'Submit']), contentType: 'application/json' });
  24 |   await submitCompletion(page, true);
  25 |   const after = await assertCompleted(page, caseData, 4, before, info);
  26 |   expect(after.shipments[0].shipment_date).toBe(shipmentDate);
  27 | });
  28 | 
  29 | test('UC-M3-02-A1 alternative: persist tracking and invoice metadata', async ({ page, caseData }, info) => {
  30 |   await allocateSeed(caseData);
  31 |   const before = snapshot(caseData);
  32 |   const dialog = await openCompletion(page, caseData);
  33 |   await dialog.getByLabel('text-field-tracking_number', { exact: true }).fill('SQE-TRACK-4');
  34 |   await dialog.getByLabel('text-field-invoice_number', { exact: true }).fill('SQE-INV-4');
  35 |   await submitCompletion(page);
  36 |   await expect(page.getByText('SQE-TRACK-4', { exact: true })).toBeVisible();
  37 |   await expect(page.getByText('SQE-INV-4', { exact: true })).toBeVisible();
  38 |   const after = await assertCompleted(page, caseData, 4, before, info);
  39 |   expect(after.shipments[0]).toMatchObject({ tracking_number: 'SQE-TRACK-4', invoice_number: 'SQE-INV-4' });
  40 | });
  41 | 
  42 | test.describe('Full stock completion', () => {
  43 |   test.use({ seedArgs: ['--required', '10'] });
  44 |   test('UC-M3-02-A2 alternative: ship all ten units without creating a remainder', async ({ page, caseData }, info) => {
  45 |     await allocateSeed(caseData);
  46 |     const before = snapshot(caseData);
  47 |     await openCompletion(page, caseData);
  48 |     await submitCompletion(page);
  49 |     const after = await assertCompleted(page, caseData, 10, before, info);
  50 |     expect(after.stock).toHaveLength(1);
  51 |     expect(after.stock[0].pk).toBe(caseData.stock);
  52 |   });
  53 | });
  54 | 
  55 | test('UC-M3-02-E1 exception: an empty shipment cannot be completed', async ({ page, caseData }, info) => {
  56 |   const before = snapshot(caseData);
  57 |   const dialog = await openCompletion(page, caseData);
  58 |   await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  59 |   await expect(dialog.getByText('Shipment has no allocated stock items', { exact: true }).first()).toBeVisible();
  60 |   expect(await evidence(page, info, 'empty-rejected', caseData)).toEqual(before);
  61 | });
  62 | 
  63 | test.describe('Checking requirement', () => {
  64 |   test.use({ seedArgs: ['--unchecked'] });
  65 |   test('UC-M3-02-E2 exception and correction: check the shipment before sending', async ({ page, caseData }, info) => {
  66 |     await allocateSeed(caseData);
  67 |     const before = snapshot(caseData);
  68 |     const dialog = await openCompletion(page, caseData);
  69 |     await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  70 |     await expect(dialog.getByText('Shipment must be checked before it can be completed', { exact: true }).first()).toBeVisible();
  71 |     expect(await evidence(page, info, 'unchecked-rejected', caseData)).toEqual(before);
  72 |     await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  73 |     await page.getByRole('button', { name: 'action-menu-shipment-actions', exact: true }).click();
> 74 |     await page.getByRole('menuitem', { name: /^Check$/ }).click();
     |                                                           ^ Error: locator.click: Test timeout of 120000ms exceeded.
  75 |     await page.getByRole('dialog').getByRole('button', { name: 'Submit', exact: true }).click();
  76 |     await expect(page.getByText('Shipment marked as checked', { exact: true })).toBeVisible();
  77 |     const checked = snapshot(caseData);
  78 |     expect(checked.shipments[0].checked_by_id).not.toBeNull();
  79 |     await openCompletion(page, caseData);
  80 |     await submitCompletion(page);
  81 |     await assertCompleted(page, caseData, 4, checked, info);
  82 |   });
  83 | });
  84 | 
```