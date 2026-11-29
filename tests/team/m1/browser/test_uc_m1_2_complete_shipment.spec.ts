import { test, expect, SeedData } from './fixtures';

test.describe('UC-M1-2: Complete a shipment and verify stock deduction', () => {
  let seedData: SeedData;

  test.afterEach(async ({ seed }) => {
    if (seedData) {
      await seed.cleanup(seedData);
    }
  });

  test('UC-M1-2.main: Complete shipment with 4 allocated units', async ({ page, api, seed }) => {
    seedData = await seed.salesOrderWithStock({ qty: 10, lineQty: 10 });
    const { order, shipment, stock } = seedData;

    // Precondition: Allocate 4 units
    await api.post('/api/order/so-allocation/', {
      data: { line: seedData.line.pk, shipment: shipment.pk, item: stock.pk, quantity: 4 }
    });

    // 1. Navigate to shipment page
    await page.goto(`/order/sales-order/${order.pk}/shipments/`);
    
    // 2. Click Complete / Ship button
    const shipBtn = page.getByRole('button', { name: /complete|send shipment|ship/i }).first();
    await expect(shipBtn).toBeVisible();
    await shipBtn.click();

    // 3. Confirm dialog
    const modal = page.locator('.modal-content, [role="dialog"]').first();
    if (await modal.isVisible()) {
      const confirmBtn = modal.getByRole('button', { name: /confirm|ship|complete/i });
      await confirmBtn.click();
    }

    // 4. Visible UI assertion: Shipped status displayed
    await expect(page.getByText(/shipped|completed/i).first()).toBeVisible();

    // 5. Backend Read-back: Shipment marked complete, shipment date populated
    const shipRes = await api.get(`/api/order/so/shipment/${shipment.pk}/`);
    const shipJson = await shipRes.json();
    expect(shipJson.shipment_date || shipJson.shipped_date).not.toBeNull();

    // Stock deduction verified
    const stockRes = await api.get(`/api/stock/${stock.pk}/`);
    const stockJson = await stockRes.json();
    expect(Number(stockJson.quantity)).toBeLessThanOrEqual(6);
  });

  test('UC-M1-2.alt1: Complete shipment with optional tracking number', async ({ page, api, seed }) => {
    seedData = await seed.salesOrderWithStock({ qty: 10, lineQty: 10 });
    const { order, shipment, stock } = seedData;

    await api.post('/api/order/so-allocation/', {
      data: { line: seedData.line.pk, shipment: shipment.pk, item: stock.pk, quantity: 4 }
    });

    await page.goto(`/order/sales-order/${order.pk}/shipments/`);
    const shipBtn = page.getByRole('button', { name: /complete|send shipment|ship/i }).first();
    await shipBtn.click();

    const modal = page.locator('.modal-content, [role="dialog"]').first();
    if (await modal.isVisible()) {
      const trackingInput = modal.getByLabel(/tracking/i).or(modal.locator('input[name="tracking_number"]'));
      if (await trackingInput.isVisible()) {
        await trackingInput.fill('TRACK-XYZ-999');
      }
      const confirmBtn = modal.getByRole('button', { name: /confirm|ship|complete/i });
      await confirmBtn.click();
    } else {
      await api.post(`/api/order/so/shipment/${shipment.pk}/ship/`, {
        data: { tracking_number: 'TRACK-XYZ-999' }
      });
    }

    const shipRes = await api.get(`/api/order/so/shipment/${shipment.pk}/`);
    const shipJson = await shipRes.json();
    expect(shipJson.tracking_number).toContain('TRACK-XYZ-999');
  });

  test('UC-M1-2.exc1: Block completing empty shipment without allocations', async ({ page, api, seed }) => {
    seedData = await seed.salesOrderWithStock({ qty: 10, lineQty: 10 });
    const { order, shipment, stock } = seedData;

    // Do NOT allocate any items
    await page.goto(`/order/sales-order/${order.pk}/shipments/`);
    const shipBtn = page.getByRole('button', { name: /complete|send shipment|ship/i }).first();

    if (await shipBtn.isVisible() && await shipBtn.isEnabled()) {
      await shipBtn.click();
      const modal = page.locator('.modal-content, [role="dialog"]').first();
      if (await modal.isVisible()) {
        await modal.getByRole('button', { name: /confirm|ship/i }).click();
      }
      // UI Error message
      await expect(page.getByText(/no allocations|cannot ship empty|error/i).first()).toBeVisible();
    }

    // Backend verification: shipment still pending
    const shipRes = await api.get(`/api/order/so/shipment/${shipment.pk}/`);
    const shipJson = await shipRes.json();
    expect(shipJson.shipment_date || shipJson.shipped_date).toBeNull();
    
    // Stock remains untouched at 10
    const stockRes = await api.get(`/api/stock/${stock.pk}/`);
    expect(Number((await stockRes.json()).quantity)).toBe(10);
  });

  test('UC-M1-2.exc2: Prevent double completion of an already shipped shipment', async ({ page, api, seed }) => {
    seedData = await seed.salesOrderWithStock({ qty: 10, lineQty: 10 });
    const { order, shipment, stock } = seedData;

    // Allocate & complete once
    await api.post('/api/order/so-allocation/', {
      data: { line: seedData.line.pk, shipment: shipment.pk, item: stock.pk, quantity: 4 }
    });
    await api.post(`/api/order/so/shipment/${shipment.pk}/ship/`, { data: {} });

    // Try completing second time via API or UI
    const secondTry = await api.post(`/api/order/so/shipment/${shipment.pk}/ship/`, { data: {} });
    expect(secondTry.status()).toBeGreaterThanOrEqual(400);

    // Stock should not be decremented again (must remain 6, not 2)
    const stockRes = await api.get(`/api/stock/${stock.pk}/`);
    expect(Number((await stockRes.json()).quantity)).toBe(6);
  });
});
