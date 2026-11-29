import { test, expect } from '../../shared/fixtures';
import { evidence, snapshot } from '../../shared/workflows';
import { openShipmentCreation } from '../../shared/shipment-preparation';

test.describe('UC-M1-01 Create a pending shipment', () => {
  test.setTimeout(360000);
  for (const flow of [
    { id: 'M', title: 'create a second pending shipment for the order', reference: 'M1-MAIN' },
    { id: 'A1', title: 'create with tracking and invoice details', reference: 'M1-CARRIER', tracking_number: 'TRACK-M1', invoice_number: 'INV-M1' },
    { id: 'A2', title: 'create with an HTTPS logistics link using keyboard submission', reference: 'M1-LINK', link: 'https://example.invalid/m1', keyboard: true },
    { id: 'E1', title: 'reject a reference already used within the order', reference: 'S1', error: /unique|already exists|already used/i },
    { id: 'E2', title: 'reject an empty required reference', reference: '', error: /required|may not be blank/i },
  ]) {
    test(`UC-M1-01-${flow.id}: ${flow.title}`, async ({ page, caseData }, info) => {
      const before = snapshot(caseData);
      const dialog = await openShipmentCreation(page, caseData);
      await dialog.getByLabel('text-field-reference', { exact: true }).fill(flow.reference);
      for (const field of ['tracking_number', 'invoice_number', 'link'] as const) {
        if (field in flow) await dialog.getByLabel(`text-field-${field}`, { exact: true }).fill(String(flow[field as keyof typeof flow]));
      }
      const submit = dialog.getByRole('button', { name: 'Submit', exact: true });
      if ('keyboard' in flow && flow.keyboard) {
        await submit.focus();
        await expect(submit).toBeFocused();
        await page.keyboard.press('Enter');
      } else await submit.click();
      if ('error' in flow && flow.error) {
        await expect(dialog.getByText(flow.error).first()).toBeVisible();
        expect(await evidence(page, info, 'creation-rejected', caseData)).toEqual(before);
        await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
      } else {
        await expect(page.getByText('Shipment created', { exact: true })).toBeVisible();
        await expect(dialog).toBeHidden();
        await expect(page.getByRole('row').filter({ hasText: flow.reference })).toBeVisible();
        const after = await evidence(page, info, 'creation-saved', caseData);
        expect(after.shipments).toHaveLength(before.shipments.length + 1);
        const created = after.shipments.find((item: any) => item.reference === flow.reference);
        expect(created).toBeDefined();
        expect(created.shipment_date).toBeNull();
        expect(created.checked_by_id).toBeNull();
        for (const field of ['tracking_number', 'invoice_number', 'link'] as const) {
          expect(created[field]).toBe(field in flow ? flow[field as keyof typeof flow] : '');
        }
        expect({ ...after, shipments: after.shipments.filter((item: any) => item.pk !== created.pk) }).toEqual(before);
        await page.reload();
        await expect(page.getByRole('row').filter({ hasText: flow.reference })).toBeVisible();
      }
    });
  }
});
