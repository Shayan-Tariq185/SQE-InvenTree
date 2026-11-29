# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member1\preparation.spec.ts >> M1 real workflow discovery >> discover shipment preparation: create a pending shipment and mark the seeded shipment checked
- Location: tests\member1\preparation.spec.ts:6:3

# Error details

```
Test timeout of 180000ms exceeded.
```

```
Error: locator.click: Test timeout of 180000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'action-button-add', exact: true })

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
            - paragraph [ref=f1e62]: "Sales Order: SQE-2ebca1682ed0beb196b226e2"
            - paragraph [ref=f1e64]: SQE-2ebca1682ed0beb196b226e2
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
            - tab "Line Items" [ref=f1e117] [cursor=pointer]
            - tab "Shipments" [selected] [ref=f1e123] [cursor=pointer]
            - tab "Allocated Stock" [ref=f1e132] [cursor=pointer]
            - tab "Parameters" [ref=f1e139] [cursor=pointer]
            - tab "Attachments" [ref=f1e147] [cursor=pointer]
            - tab "Notes" [ref=f1e154] [cursor=pointer]
          - separator [ref=f1e161]
          - button [ref=f1e163] [cursor=pointer]
        - tabpanel "Shipments" [ref=f1e168]:
          - generic [ref=f1e169]:
            - paragraph [ref=f1e171]: Shipments
            - separator [ref=f1e172]
            - generic [ref=f1e173]:
              - generic [ref=f1e174]:
                - button "action-button-add-shipment" [ref=f1e176] [cursor=pointer]
                - generic [ref=f1e179]:
                  - textbox "table-search-input" [ref=f1e186]:
                    - /placeholder: Search
                  - button "table-refresh" [ref=f1e187] [cursor=pointer]
                  - button "table-select-columns" [ref=f1e192] [cursor=pointer]
                  - button "table-select-filters" [ref=f1e199] [cursor=pointer]
              - generic [ref=f1e204]:
                - table [ref=f1e208]:
                  - rowgroup [ref=f1e209]:
                    - row [ref=f1e210]:
                      - columnheader [ref=f1e211]:
                        - checkbox "Select all records" [ref=f1e215] [cursor=pointer]
                      - button "Shipment Reference Not sorted" [ref=f1e216] [cursor=pointer]:
                        - generic [ref=f1e217]:
                          - generic "Shipment Reference" [ref=f1e219]
                          - img "Not sorted" [ref=f1e220]
                        - generic "Drag to resize column, double-click to reset" [ref=f1e225]
                      - button "Items Not sorted" [ref=f1e226] [cursor=pointer]:
                        - generic [ref=f1e227]:
                          - generic "Items" [ref=f1e229]
                          - img "Not sorted" [ref=f1e230]
                        - generic "Drag to resize column, double-click to reset" [ref=f1e235]
                      - columnheader "Contact" [ref=f1e236]:
                        - generic "Contact" [ref=f1e239]
                        - generic "Drag to resize column, double-click to reset" [ref=f1e240]
                      - columnheader "Checked" [ref=f1e241]:
                        - generic [ref=f1e242]:
                          - generic "Checked" [ref=f1e244]
                          - button [ref=f1e245] [cursor=pointer]
                        - generic "Drag to resize column, double-click to reset" [ref=f1e250]
                      - columnheader "Shipped" [ref=f1e251]:
                        - generic [ref=f1e252]:
                          - generic "Shipped" [ref=f1e254]
                          - button [ref=f1e255] [cursor=pointer]
                        - generic "Drag to resize column, double-click to reset" [ref=f1e260]
                      - columnheader "Delivered" [ref=f1e261]:
                        - generic [ref=f1e262]:
                          - generic "Delivered" [ref=f1e264]
                          - button [ref=f1e265] [cursor=pointer]
                        - generic "Drag to resize column, double-click to reset" [ref=f1e270]
                      - button "Shipment Date Not sorted" [ref=f1e271] [cursor=pointer]:
                        - generic [ref=f1e272]:
                          - generic "Shipment Date" [ref=f1e274]
                          - img "Not sorted" [ref=f1e275]
                        - generic "Drag to resize column, double-click to reset" [ref=f1e280]
                      - button "Delivery Date Not sorted" [ref=f1e281] [cursor=pointer]:
                        - generic [ref=f1e282]:
                          - generic "Delivery Date" [ref=f1e284]
                          - img "Not sorted" [ref=f1e285]
                        - generic "Drag to resize column, double-click to reset" [ref=f1e290]
                      - columnheader "Tracking Number" [ref=f1e291]:
                        - generic "Tracking Number" [ref=f1e294]
                        - generic "Drag to resize column, double-click to reset" [ref=f1e295]
                      - columnheader "Invoice Number" [ref=f1e296]:
                        - generic "Invoice Number" [ref=f1e299]
                        - generic "Drag to resize column, double-click to reset" [ref=f1e300]
                      - columnheader [ref=f1e301]:
                        - button [ref=f1e305] [cursor=pointer]
                  - rowgroup [ref=f1e312]:
                    - row [ref=f1e313]:
                      - cell [ref=f1e314]:
                        - checkbox "Select record 1" [ref=f1e318] [cursor=pointer]
                      - cell "S1" [ref=f1e319] [cursor=pointer]
                      - cell "0" [ref=f1e321] [cursor=pointer]
                      - cell [ref=f1e322] [cursor=pointer]
                      - cell "No" [ref=f1e323] [cursor=pointer]
                      - cell "No" [ref=f1e326] [cursor=pointer]
                      - cell "No" [ref=f1e329] [cursor=pointer]
                      - cell "-" [ref=f1e332] [cursor=pointer]
                      - cell "-" [ref=f1e333] [cursor=pointer]
                      - cell [ref=f1e334] [cursor=pointer]
                      - cell [ref=f1e335] [cursor=pointer]
                      - cell [ref=f1e336] [cursor=pointer]:
                        - button "row-action-menu-0" [ref=f1e337]
                - generic [ref=f1e343]:
                  - generic [ref=f1e344]: 1 - 1 / 1
                  - generic [ref=f1e345]:
                    - generic [ref=f1e346]: Records per page
                    - button "25" [ref=f1e347] [cursor=pointer]
                  - generic [ref=f1e356]:
                    - button "Previous page" [disabled] [ref=f1e357]
                    - button "1" [ref=f1e360] [cursor=pointer]
                    - button "Next page" [disabled] [ref=f1e361]
                - generic: No records found
```

# Test source

```ts
  1  | import { test, expect } from '../../shared/fixtures';
  2  | import { snapshot, evidence } from '../../shared/workflows';
  3  | 
  4  | test.describe('M1 real workflow discovery', () => {
  5  |   test.use({ seedArgs: ['--unchecked'] });
  6  |   test('discover shipment preparation: create a pending shipment and mark the seeded shipment checked', async ({ page, caseData }, info) => {
  7  |     await page.goto(`/web/sales/sales-order/${caseData.order}/shipments`);
  8  |     await expect(page.getByText(caseData.name).first()).toBeVisible();
  9  |     await info.attach('shipment-table-dom', { body: await page.locator('body').innerText(), contentType: 'text/plain' });
> 10 |     const add = page.getByRole('button', { name: 'action-button-add-shipment', exact: true });
     |                                                                                ^ Error: locator.click: Test timeout of 180000ms exceeded.
  11 |     await expect(add).toBeVisible();
  12 |     await add.click();
  13 |     const dialog = page.getByRole('dialog');
  14 |     await expect(dialog.getByLabel('text-field-reference', { exact: true })).toBeVisible();
  15 |     await dialog.getByLabel('text-field-reference', { exact: true }).fill('M1-DISCOVERY');
  16 |     await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  17 |     await expect(page.getByText('Shipment created', { exact: true })).toBeVisible();
  18 |     const created = await evidence(page, info, 'created-pending-shipment', caseData);
  19 |     expect(created.shipments).toHaveLength(2);
  20 |     expect(created.shipments.find((item: any) => item.reference === 'M1-DISCOVERY').shipment_date).toBeNull();
  21 |     await page.goto(`/web/sales/shipment/${caseData.shipment}/detail`);
  22 |     await page.getByRole('button', { name: 'action-menu-shipment-actions', exact: true }).click();
  23 |     await page.getByRole('menuitem', { name: 'action-menu-shipment-actions-check', exact: true }).click();
  24 |     await page.getByRole('dialog').getByRole('button', { name: 'Submit', exact: true }).click();
  25 |     await expect(page.getByText('Shipment marked as checked', { exact: true })).toBeVisible();
  26 |     expect(snapshot(caseData).shipments.find((item: any) => item.pk === caseData.shipment).checked_by_id).not.toBeNull();
  27 |     await evidence(page, info, 'shipment-checked', caseData);
  28 |   });
  29 | });
  30 | 
```