import { test as base, expect, Page, APIRequestContext } from '@playwright/test';

export interface SeedData {
  order: { pk: number; reference: string };
  shipment: { pk: number; reference: string };
  stock: { pk: number; quantity: number };
  part: { pk: number; name: string };
  line: { pk: number; quantity: number };
}

export interface FixtureContext {
  page: Page;
  api: APIRequestContext;
  seed: {
    salesOrderWithStock: (options?: { qty?: number; lineQty?: number; partName?: string }) => Promise<SeedData>;
    cleanup: (seedData: SeedData) => Promise<void>;
  };
}

export const test = base.extend<{
  api: APIRequestContext;
  seed: FixtureContext['seed'];
}>({
  api: async ({ playwright, baseURL }, use) => {
    const apiContext = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': 'Basic ' + Buffer.from('admin:admin').toString('base64'),
      },
    });
    await use(apiContext);
    await apiContext.dispose();
  },

  seed: async ({ api }, use) => {
    const seed = {
      salesOrderWithStock: async (options = { qty: 10, lineQty: 10 }) => {
        const uid = Math.random().toString(36).substring(2, 9);
        
        // 1. Create company / customer
        const custRes = await api.post('/api/company/', {
          data: { name: `Customer-${uid}`, is_customer: true }
        });
        const customer = await custRes.json();

        // 2. Create part
        const partRes = await api.post('/api/part/', {
          data: { name: `Part-${uid}`, description: 'Test Part', salable: true }
        });
        const part = await partRes.json();

        // 3. Create stock location & item
        const locRes = await api.post('/api/stock/location/', {
          data: { name: `Loc-${uid}` }
        });
        const location = await locRes.json();

        const stockRes = await api.post('/api/stock/', {
          data: {
            part: part.pk,
            location: location.pk,
            quantity: options.qty ?? 10
          }
        });
        const stock = await stockRes.json();

        // 4. Create Sales Order
        const orderRes = await api.post('/api/order/so/', {
          data: {
            customer: customer.pk,
            reference: `SO-${uid}`,
            description: 'M1 Test SO'
          }
        });
        const order = await orderRes.json();

        // 5. Line item
        const lineRes = await api.post('/api/order/so-line/', {
          data: {
            order: order.pk,
            part: part.pk,
            quantity: options.lineQty ?? 10
          }
        });
        const line = await lineRes.json();

        // 6. Shipment
        const shipRes = await api.post('/api/order/so/shipment/', {
          data: {
            order: order.pk,
            reference: `SHP-${uid}`
          }
        });
        const shipment = await shipRes.json();

        return { order, shipment, stock, part, line };
      },

      cleanup: async (data: SeedData) => {
        try {
          if (data.order?.pk) await api.delete(`/api/order/so/${data.order.pk}/`);
          if (data.stock?.pk) await api.delete(`/api/stock/${data.stock.pk}/`);
          if (data.part?.pk) await api.delete(`/api/part/${data.part.pk}/`);
        } catch {
          // Best effort cleanup
        }
      }
    };

    await use(seed);
  },
});

export { expect };
