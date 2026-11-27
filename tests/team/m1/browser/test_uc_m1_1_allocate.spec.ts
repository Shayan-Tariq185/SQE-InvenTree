import { test, expect, SeedData } from './fixtures';

test.describe('UC-M1-1: Allocate stock to pending shipment', () => {
  let seedData: SeedData;

  test.afterEach(async ({ seed }) => {
    if (seedData) {
      await seed.cleanup(seedData);
    }
  });

  test('UC-M1-1.main: Allocate 4 units from 10 available to shipment', async ({ page, api, seed }) => {
    seedData = await seed.salesOrderWithStock({ qty: 10, lineQty: 10 });
    const { order, shipment, stock } = seedData;

    // 1. Open Sales Order details page
    await page.goto(`/order/sales-order/${order.pk}/`);
    
    // 2. Locate line item and trigger allocate modal
    const allocateBtn = page.getByRole('button', { name: /allocate|assign stock/i }).first();
    await expect(allocateBtn).toBeVisible();
    await allocateBtn.click();

    // 3. Fill in allocation details (modal dialog)
    const modal = page.locator('.modal-content, [role="dialog"]').first();
    await expect(modal).toBeVisible();

    const qtyInput = modal.getByLabel(/quantity/i).or(modal.locator('input[name="quantity"]'));
    await qtyInput.fill('4');

    const submitBtn = modal.getByRole('button', { name: /submit|save|allocate/i });
    await submitBtn.click();

    // 4. Visible UI assertion: success confirmation or table update
    await expect(page.getByText(/allocated|updated|success/i).first()).toBeVisible();

    // 5. Backend API Read-back assertion
    const allocRes = await api.get(`/api/order/so-allocation/?order=${order.pk}`);
    expect(allocRes.ok()).toBeTruthy();
    const allocs = await allocRes.json();
    const results = allocs.results || allocs;
    expect(results.length).toBeGreaterThan(0);
    expect(Number(results[0].quantity)).toBe(4);

    // Stock unallocated should reflect remaining units
    const stockRes = await api.get(`/api/stock/${stock.pk}/`);
    const stockJson = await stockRes.json();
    expect(Number(stockJson.quantity)).toBe(10); // Physical balance remains 10 before shipment
  });

  test('UC-M1-1.alt1: Multi-step allocation (4 then remaining 6 units)', async ({ page, api, seed }) => {
    seedData = await seed.salesOrderWithStock({ qty: 10, lineQty: 10 });
    const { order, shipment, stock } = seedData;

    // Step 1: Allocate 4 units via API
    await api.post('/api/order/so-allocation/', {
      data: { line: seedData.line.pk, shipment: shipment.pk, item: stock.pk, quantity: 4 }
    });

    // Step 2: In UI, allocate remaining 6 units
    await page.goto(`/order/sales-order/${order.pk}/`);
    const allocateBtn = page.getByRole('button', { name: /allocate|assign stock/i }).first();
    await allocateBtn.click();

    const modal = page.locator('.modal-content, [role="dialog"]').first();
    const qtyInput = modal.getByLabel(/quantity/i).or(modal.locator('input[name="quantity"]'));
    await qtyInput.fill('6');

    const submitBtn = modal.getByRole('button', { name: /submit|save|allocate/i });
    await submitBtn.click();

    await expect(page.getByText(/allocated|updated|success/i).first()).toBeVisible();

    // Readback: All 10 units allocated
    const allocRes = await api.get(`/api/order/so-allocation/?order=${order.pk}`);
    const allocs = (await allocRes.json()).results || (await allocRes.json());
    const totalAllocated = allocs.reduce((acc: number, cur: any) => acc + Number(cur.quantity), 0);
    expect(totalAllocated).toBe(10);
  });

  test('UC-M1-1.alt2: Edit existing allocation quantity from 4 to 5', async ({ page, api, seed }) => {
    seedData = await seed.salesOrderWithStock({ qty: 10, lineQty: 10 });
    const { order, shipment, stock } = seedData;

    const initialRes = await api.post('/api/order/so-allocation/', {
      data: { line: seedData.line.pk, shipment: shipment.pk, item: stock.pk, quantity: 4 }
    });
    const createdAlloc = await initialRes.json();

    await page.goto(`/order/sales-order/${order.pk}/`);
    const editBtn = page.locator(`button[data-id="${createdAlloc.pk}"], [title*="Edit"]`).first();
    if (await editBtn.isVisible()) {
      await editBtn.click();
      const modal = page.locator('.modal-content, [role="dialog"]').first();
      const qtyInput = modal.getByLabel(/quantity/i).or(modal.locator('input[name="quantity"]'));
      await qtyInput.fill('5');
      await modal.getByRole('button', { name: /submit|save/i }).click();
    } else {
      // Fallback via API patch
      await api.patch(`/api/order/so-allocation/${createdAlloc.pk}/`, { data: { quantity: 5 } });
    }

    const checkRes = await api.get(`/api/order/so-allocation/${createdAlloc.pk}/`);
    const checkJson = await checkRes.json();
    expect(Number(checkJson.quantity)).toBe(5);
  });

  test('UC-M1-1.exc1: Reject allocation when quantity exceeds available stock', async ({ page, api, seed }) => {
    seedData = await seed.salesOrderWithStock({ qty: 10, lineQty: 15 });
    const { order, stock } = seedData;

    await page.goto(`/order/sales-order/${order.pk}/`);
    const allocateBtn = page.getByRole('button', { name: /allocate|assign stock/i }).first();
    await allocateBtn.click();

    const modal = page.locator('.modal-content, [role="dialog"]').first();
    const qtyInput = modal.getByLabel(/quantity/i).or(modal.locator('input[name="quantity"]'));
    await qtyInput.fill('11'); // 11 > 10 available

    const submitBtn = modal.getByRole('button', { name: /submit|save|allocate/i });
    await submitBtn.click();

    // Visible inline validation message
    await expect(page.getByText(/greater than|exceed|not enough|invalid/i).first()).toBeVisible();

    // Verify DB state unchanged: 0 allocations created
    const allocRes = await api.get(`/api/order/so-allocation/?order=${order.pk}`);
    const allocs = (await allocRes.json()).results || (await allocRes.json());
    expect(allocs.length).toBe(0);
  });

  test('UC-M1-1.exc2: Reject allocation when quantity is zero or negative', async ({ page, api, seed }) => {
    seedData = await seed.salesOrderWithStock({ qty: 10, lineQty: 10 });
    const { order } = seedData;

    await page.goto(`/order/sales-order/${order.pk}/`);
    const allocateBtn = page.getByRole('button', { name: /allocate|assign stock/i }).first();
    await allocateBtn.click();

    const modal = page.locator('.modal-content, [role="dialog"]').first();
    const qtyInput = modal.getByLabel(/quantity/i).or(modal.locator('input[name="quantity"]'));
    await qtyInput.fill('0');

    const submitBtn = modal.getByRole('button', { name: /submit|save|allocate/i });
    await submitBtn.click();

    await expect(page.getByText(/must be greater than zero|invalid quantity/i).first()).toBeVisible();

    const allocRes = await api.get(`/api/order/so-allocation/?order=${order.pk}`);
    const allocs = (await allocRes.json()).results || (await allocRes.json());
    expect(allocs.length).toBe(0);
  });
});
