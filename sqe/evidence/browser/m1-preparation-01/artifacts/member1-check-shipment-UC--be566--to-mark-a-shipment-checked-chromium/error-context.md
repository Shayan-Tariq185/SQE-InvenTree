# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member1\check-shipment.spec.ts >> UC-M1-02 Verify shipment readiness >> Read-only reviewer >> UC-M1-02-E1: deny a reviewer attempting to mark a shipment checked
- Location: tests\member1\check-shipment.spec.ts:40:5

# Error details

```
Test timeout of 360000ms exceeded.
```

```
Error: page.waitForResponse: Test timeout of 360000ms exceeded.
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
          - paragraph [ref=f1e44]: sqe_reviewer
    - generic [ref=f1e48]:
      - generic [ref=f1e49]:
        - generic [ref=f1e53]:
          - link "breadcrumb-0-sales" [ref=f1e54] [cursor=pointer]:
            - /url: /web/sales/
            - paragraph [ref=f1e56]: Sales
          - generic [ref=f1e57]: ">"
          - link "breadcrumb-1-sqe-0b2460ed6726542b9e2e8bea" [ref=f1e58] [cursor=pointer]:
            - /url: /web/sales/sales-order/49/
            - paragraph [ref=f1e60]: SQE-0b2460ed6726542b9e2e8bea
        - generic [ref=f1e62]:
          - generic [ref=f1e63]:
            - generic [ref=f1e65]:
              - paragraph [ref=f1e66]: "Sales Order Shipment: S1"
              - paragraph [ref=f1e68]: "Sales Order: SQE-0b2460ed6726542b9e2e8bea"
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
                - table [ref=f1e178]:
                  - rowgroup [ref=f1e183]:
                    - row [ref=f1e184]:
                      - cell [ref=f1e185]:
                        - paragraph [ref=f1e191]: Sales Order
                      - cell [ref=f1e192]:
                        - link [ref=f1e193] [cursor=pointer]:
                          - /url: /web/sales/sales-order/49/
                          - paragraph [ref=f1e194]: SQE-0b2460ed6726542b9e2e8bea
                      - cell [ref=f1e195]
                    - row [ref=f1e196]:
                      - cell [ref=f1e197]:
                        - paragraph [ref=f1e202]: Customer
                      - cell [ref=f1e203]:
                        - link [ref=f1e204] [cursor=pointer]:
                          - /url: /web/company/49/
                          - paragraph [ref=f1e205]: SQE-0b2460ed6726542b9e2e8bea
                      - cell [ref=f1e206]
                - table [ref=f1e209]:
                  - rowgroup [ref=f1e214]:
                    - row [ref=f1e215]:
                      - cell [ref=f1e216]:
                        - paragraph [ref=f1e221]: Shipment Reference
                      - cell [ref=f1e222]:
                        - paragraph [ref=f1e225]: S1
                      - cell [ref=f1e226]:
                        - button [ref=f1e227] [cursor=pointer]
                    - row [ref=f1e232]:
                      - cell [ref=f1e233]:
                        - paragraph [ref=f1e238]: Tracking Number
                      - cell "---" [ref=f1e239]
                      - cell [ref=f1e242]
                    - row [ref=f1e243]:
                      - cell [ref=f1e244]:
                        - paragraph [ref=f1e249]: Invoice Number
                      - cell "---" [ref=f1e250]
                      - cell [ref=f1e253]
                - table [ref=f1e256]:
                  - rowgroup [ref=f1e261]:
                    - row [ref=f1e262]:
                      - cell [ref=f1e263]:
                        - paragraph [ref=f1e268]: Shipping Address
                      - cell [ref=f1e269]:
                        - paragraph [ref=f1e272]: Not specified
                      - cell [ref=f1e273]
                - table [ref=f1e276]:
                  - rowgroup [ref=f1e281]:
                    - row [ref=f1e282]:
                      - cell [ref=f1e283]:
                        - paragraph [ref=f1e294]: Allocated Items
                      - cell [ref=f1e295]:
                        - paragraph [ref=f1e298]: "0"
                      - cell [ref=f1e299]
                    - row [ref=f1e300]:
                      - cell [ref=f1e301]:
                        - paragraph [ref=f1e305]: Checked By
                      - cell [ref=f1e306]:
                        - paragraph [ref=f1e309]: Not checked
                      - cell [ref=f1e310]
  - dialog [ref=f1e314]:
    - banner [ref=f1e315]:
      - heading [level=2] [ref=f1e316]:
        - paragraph [ref=f1e317]: Check Shipment
      - button [active] [ref=f1e318] [cursor=pointer]
    - separator [ref=f1e323]
```

# Test source

```ts
  1  | import { test, expect } from '../../shared/fixtures';
  2  | import { allocateSeed, seedApi, sessionRequest } from '../../shared/api.mjs';
  3  | import { evidence, snapshot } from '../../shared/workflows';
  4  | import { openShipmentCheck, submitShipmentCheck } from '../../shared/shipment-preparation';
  5  | 
  6  | test.describe('UC-M1-02 Verify shipment readiness', () => {
  7  |   test.use({ seedArgs: ['--unchecked'] });
  8  |   test.setTimeout(360000);
  9  | 
  10 |   for (const flow of [
  11 |     { id: 'M', title: 'mark an unchecked pending shipment as checked', allocated: false, recheck: false },
  12 |     { id: 'A1', title: 'check after stock has been allocated', allocated: true, recheck: false },
  13 |     { id: 'A2', title: 'uncheck and verify again before dispatch', allocated: true, recheck: true },
  14 |   ]) {
  15 |     test(`UC-M1-02-${flow.id}: ${flow.title}`, async ({ page, caseData }, info) => {
  16 |       if (flow.allocated) await allocateSeed(caseData);
  17 |       const before = snapshot(caseData);
  18 |       const identity = await (await sessionRequest(page, 'GET', '/api/user/me/')).json();
  19 |       await openShipmentCheck(page, caseData);
  20 |       await submitShipmentCheck(page, 'check', flow.id === 'M');
  21 |       if (flow.recheck) {
  22 |         await openShipmentCheck(page, caseData, 'uncheck');
  23 |         await submitShipmentCheck(page, 'uncheck');
  24 |         expect(snapshot(caseData).shipments[0].checked_by_id).toBeNull();
  25 |         await openShipmentCheck(page, caseData);
  26 |         await submitShipmentCheck(page);
  27 |       }
  28 |       await expect(page.getByText(/^checked$/i).first()).toBeVisible();
  29 |       const after = await evidence(page, info, 'readiness-saved', caseData);
  30 |       expect(after.shipments[0].checked_by_id).toBe(identity.pk);
  31 |       expect(after.shipments[0].shipment_date).toBeNull();
  32 |       expect({ ...after, shipments: [{ ...after.shipments[0], checked_by_id: null }] }).toEqual(before);
  33 |       await page.reload();
  34 |       await expect(page.getByText(/^checked$/i).first()).toBeVisible();
  35 |     });
  36 |   }
  37 | 
  38 |   test.describe('Read-only reviewer', () => {
  39 |     test.use({ role: 'reviewer' });
  40 |     test('UC-M1-02-E1: deny a reviewer attempting to mark a shipment checked', async ({ page, caseData }, info) => {
  41 |       const before = snapshot(caseData);
  42 |       const dialog = await openShipmentCheck(page, caseData);
> 43 |       const responsePromise = page.waitForResponse(response => response.url().endsWith(`/api/order/so/shipment/${caseData.shipment}/`)
     |                                    ^ Error: page.waitForResponse: Test timeout of 360000ms exceeded.
  44 |         && ['PATCH', 'PUT'].includes(response.request().method()));
  45 |       await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
  46 |       const response = await responsePromise;
  47 |       expect(response.status()).toBe(403);
  48 |       await expect(dialog.getByText(/permission/i).first()).toBeVisible();
  49 |       expect(await evidence(page, info, 'reviewer-check-denied', caseData)).toEqual(before);
  50 |       await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  51 |     });
  52 |   });
  53 | 
  54 |   test('UC-M1-02-E2: a shipped shipment cannot enter the checking flow', async ({ page, caseData }, info) => {
  55 |     await allocateSeed(caseData);
  56 |     const identity = await (await sessionRequest(page, 'GET', '/api/user/me/')).json();
  57 |     const api = await seedApi();
  58 |     try {
  59 |       expect((await api.patch(`/api/order/so/shipment/${caseData.shipment}/`, { data: { checked_by: identity.pk } })).ok()).toBe(true);
  60 |       expect((await api.post(`/api/order/so/shipment/${caseData.shipment}/ship/`, { data: {} })).ok()).toBe(true);
  61 |       await expect.poll(async () => (await (await api.get(`/api/order/so/shipment/${caseData.shipment}/`)).json()).shipment_date,
  62 |         { timeout: 90000, intervals: [1000, 2000] }).not.toBeNull();
  63 |     } finally { await api.dispose(); }
  64 |     const before = snapshot(caseData);
  65 |     await page.goto(`/web/sales/shipment/${caseData.shipment}/detail`);
  66 |     await expect(page.getByText(/^shipped$/i)).toBeVisible();
  67 |     await page.getByRole('button', { name: 'action-menu-shipment-actions', exact: true }).click();
  68 |     await expect(page.getByRole('menuitem', { name: 'action-menu-shipment-actions-check', exact: true })).toHaveCount(0);
  69 |     await expect(page.getByRole('menuitem', { name: 'action-menu-shipment-actions-uncheck', exact: true })).toHaveCount(0);
  70 |     expect(await evidence(page, info, 'completed-check-unavailable', caseData)).toEqual(before);
  71 |   });
  72 | });
  73 | 
```