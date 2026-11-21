import { test, expect } from '../../shared/fixtures';
import { allocateSeed, sessionRequest } from '../../shared/api.mjs';
import { evidence, snapshot } from '../../shared/workflows';

test.describe('Read-only reviewer', () => {
  test.use({ role: 'reviewer' });

  test('AC03: reviewer allocation is denied by the server with no persisted change', async ({ page, caseData }, info) => {
    await page.goto(`/web/sales/sales-order/${caseData.order}/line-items`);
    await expect(page.getByRole('row').filter({ hasText: caseData.name })).toBeVisible();
    const before = snapshot(caseData);
    const response = await sessionRequest(page, 'POST', `/api/order/so/${caseData.order}/allocate/`, {
      shipment: caseData.shipment,
      items: [{ line_item: caseData.line, stock_item: caseData.stock, quantity: 4 }]
    });
    await info.attach('access-decision', { body: JSON.stringify({ id: 'AC03', role: 'reviewer',
      action: 'allocate stock', expectedStatus: 403, observedStatus: response.status(), body: await response.json() }, null, 2), contentType: 'application/json' });
    expect(response.status()).toBe(403);
    expect((await response.json()).detail).toMatch(/permission/i);
    await expect(page.getByText(/^pending$/i)).toBeVisible();
    expect(await evidence(page, info, 'access-denied', caseData)).toEqual(before);
  });

  test('AC04: reviewer completion is denied even when all business preconditions hold', async ({ page, caseData }, info) => {
    await allocateSeed(caseData);
    await page.goto(`/web/sales/shipment/${caseData.shipment}/detail`);
    await expect(page.getByText(/^pending$/i)).toBeVisible();
    await expect(page.getByText(/^checked$/i)).toBeVisible();
    const before = snapshot(caseData);
    const response = await sessionRequest(page, 'POST', `/api/order/so/shipment/${caseData.shipment}/ship/`, {});
    await info.attach('access-decision', { body: JSON.stringify({ id: 'AC04', role: 'reviewer',
      action: 'complete checked nonempty shipment', expectedStatus: 403, observedStatus: response.status(), body: await response.json() }, null, 2), contentType: 'application/json' });
    expect(response.status()).toBe(403);
    expect((await response.json()).detail).toMatch(/permission/i);
    await expect(page.getByText(/^pending$/i)).toBeVisible();
    expect(await evidence(page, info, 'access-denied', caseData)).toEqual(before);
  });

  test('AC05 and AC06: reviewer can read the order and shipment through the browser', async ({ page, caseData }, info) => {
    const before = snapshot(caseData);
    for (const [id, route] of [['AC05', `/web/sales/sales-order/${caseData.order}/line-items`],
      ['AC06', `/web/sales/shipment/${caseData.shipment}/detail`]]) {
      await page.goto(route);
      await expect(page.getByText(caseData.name, { exact: false }).first()).toBeVisible();
      await info.attach(`${id}-visible-screen`, { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
    }
    expect(snapshot(caseData)).toEqual(before);
    await info.attach('access-decisions', { body: JSON.stringify({ role: 'reviewer',
      AC05: { action: 'read order', expected: 'allowed', observed: 'synthetic order visible' },
      AC06: { action: 'read shipment', expected: 'allowed', observed: 'synthetic order reference visible on shipment' }
    }, null, 2), contentType: 'application/json' });
  });
});
