import { test, expect } from '../../shared/fixtures';
import { snapshot, evidence } from '../../shared/workflows';

test.describe('M1 real workflow discovery', () => {
  test.use({ seedArgs: ['--unchecked'] });
  test('discover shipment preparation: create a pending shipment and mark the seeded shipment checked', async ({ page, caseData }, info) => {
    await page.goto(`/web/sales/sales-order/${caseData.order}/shipments`);
    await expect(page.getByText(caseData.name).first()).toBeVisible();
    await info.attach('shipment-table-dom', { body: await page.locator('body').innerText(), contentType: 'text/plain' });
    const add = page.getByRole('button', { name: 'action-button-add-shipment', exact: true });
    await expect(add).toBeVisible();
    await add.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByLabel('text-field-reference', { exact: true })).toBeVisible();
    await dialog.getByLabel('text-field-reference', { exact: true }).fill('M1-DISCOVERY');
    await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(page.getByText('Shipment created', { exact: true })).toBeVisible();
    const created = await evidence(page, info, 'created-pending-shipment', caseData);
    expect(created.shipments).toHaveLength(2);
    expect(created.shipments.find((item: any) => item.reference === 'M1-DISCOVERY').shipment_date).toBeNull();
    await page.goto(`/web/sales/shipment/${caseData.shipment}/detail`);
    await page.getByRole('button', { name: 'action-menu-shipment-actions', exact: true }).click();
    await page.getByRole('menuitem', { name: 'action-menu-shipment-actions-check', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(page.getByText('Shipment marked as checked', { exact: true })).toBeVisible();
    expect(snapshot(caseData).shipments.find((item: any) => item.pk === caseData.shipment).checked_by_id).not.toBeNull();
    await evidence(page, info, 'shipment-checked', caseData);
  });
});
