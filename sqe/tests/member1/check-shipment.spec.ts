import { test, expect } from '../../shared/fixtures';
import { allocateSeed, seedApi, sessionRequest } from '../../shared/api.mjs';
import { evidence, snapshot } from '../../shared/workflows';
import { openShipmentCheck, submitShipmentCheck } from '../../shared/shipment-preparation';

test.describe('UC-M1-02 Verify shipment readiness', () => {
  test.use({ seedArgs: ['--unchecked'] });
  test.setTimeout(360000);

  for (const flow of [
    { id: 'M', title: 'mark an unchecked pending shipment as checked', allocated: false, recheck: false },
    { id: 'A1', title: 'check after stock has been allocated', allocated: true, recheck: false },
    { id: 'A2', title: 'uncheck and verify again before dispatch', allocated: true, recheck: true },
  ]) {
    test(`UC-M1-02-${flow.id}: ${flow.title}`, async ({ page, caseData }, info) => {
      if (flow.allocated) await allocateSeed(caseData);
      const before = snapshot(caseData);
      const identity = await (await sessionRequest(page, 'GET', '/api/user/me/')).json();
      await openShipmentCheck(page, caseData);
      await submitShipmentCheck(page, 'check', flow.id === 'M');
      if (flow.recheck) {
        await openShipmentCheck(page, caseData, 'uncheck');
        await submitShipmentCheck(page, 'uncheck');
        expect(snapshot(caseData).shipments[0].checked_by_id).toBeNull();
        await openShipmentCheck(page, caseData);
        await submitShipmentCheck(page);
      }
      await expect(page.getByText(/^checked$/i).first()).toBeVisible();
      const after = await evidence(page, info, 'readiness-saved', caseData);
      expect(after.shipments[0].checked_by_id).toBe(identity.pk);
      expect(after.shipments[0].shipment_date).toBeNull();
      expect({ ...after, shipments: [{ ...after.shipments[0], checked_by_id: null }] }).toEqual(before);
      await page.reload();
      await expect(page.getByText(/^checked$/i).first()).toBeVisible();
    });
  }

  test.describe('Read-only reviewer', () => {
    test.use({ role: 'reviewer' });
    test('UC-M1-02-E1: prevent reviewer checking and deny a forged write', async ({ page, caseData }, info) => {
      const before = snapshot(caseData);
      await page.goto(`/web/sales/shipment/${caseData.shipment}/detail`);
      await expect(page.getByText(/^not checked$/i).first()).toBeVisible();
      await page.getByRole('button', { name: 'action-menu-shipment-actions', exact: true }).click();
      await expect(page.getByRole('menuitem', { name: 'action-menu-shipment-actions-check', exact: true })).toHaveCount(0);
      await expect(page.getByRole('menuitem', { name: 'action-menu-shipment-actions-uncheck', exact: true })).toHaveCount(0);
      const identity = await (await sessionRequest(page, 'GET', '/api/user/me/')).json();
      const response = await sessionRequest(page, 'PATCH', `/api/order/so/shipment/${caseData.shipment}/`, { checked_by: identity.pk });
      expect(response.status()).toBe(403);
      expect((await response.json()).detail).toMatch(/permission/i);
      await info.attach('reviewer-check-access-decision', { body: JSON.stringify({ role: 'reviewer', status: response.status(),
        visibleOutcome: 'Checking actions unavailable; shipment remains Not Checked', body: await response.json() }), contentType: 'application/json' });
      expect(await evidence(page, info, 'reviewer-check-denied', caseData)).toEqual(before);
    });
  });

  test('UC-M1-02-E2: a shipped shipment cannot enter the checking flow', async ({ page, caseData }, info) => {
    await allocateSeed(caseData);
    const identity = await (await sessionRequest(page, 'GET', '/api/user/me/')).json();
    const api = await seedApi();
    try {
      expect((await api.patch(`/api/order/so/shipment/${caseData.shipment}/`, { data: { checked_by: identity.pk } })).ok()).toBe(true);
      expect((await api.post(`/api/order/so/shipment/${caseData.shipment}/ship/`, { data: {} })).ok()).toBe(true);
      await expect.poll(async () => (await (await api.get(`/api/order/so/shipment/${caseData.shipment}/`)).json()).shipment_date,
        { timeout: 90000, intervals: [1000, 2000] }).not.toBeNull();
    } finally { await api.dispose(); }
    const before = snapshot(caseData);
    await page.goto(`/web/sales/shipment/${caseData.shipment}/detail`);
    await expect(page.getByText(/^shipped$/i)).toBeVisible();
    await page.getByRole('button', { name: 'action-menu-shipment-actions', exact: true }).click();
    await expect(page.getByRole('menuitem', { name: 'action-menu-shipment-actions-check', exact: true })).toHaveCount(0);
    await expect(page.getByRole('menuitem', { name: 'action-menu-shipment-actions-uncheck', exact: true })).toHaveCount(0);
    expect(await evidence(page, info, 'completed-check-unavailable', caseData)).toEqual(before);
  });
});
