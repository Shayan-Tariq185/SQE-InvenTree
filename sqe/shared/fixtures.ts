import { test as base, expect } from '@playwright/test';
import { accounts, seed, scenario } from './environment.mjs';
import { sessionRequest } from './api.mjs';
import { loginWithSession } from './session-login.mjs';

export type Scenario = {
  name: string; customer: number; part: number; location: number; stock: number;
  order: number; line: number; shipment: number; required: number; initial_stock: number;
};
type Fixtures = {
  role: 'operator' | 'reviewer'; seedArgs: string[]; caseData: Scenario;
};

export const test = base.extend<Fixtures>({
  role: ['operator', { option: true }],
  seedArgs: [[], { option: true }],
  page: async ({ page, role }, use, info) => {
    await loginWithSession(page, role);
    const response = await sessionRequest(page, 'GET', '/api/user/me/?roles=true');
    expect(response.status()).toBe(200);
    const identity = await response.json();
    expect(identity.username).toBe(accounts[role].username);
    expect(identity.is_staff).toBe(false);
    expect(identity.is_superuser).toBe(false);
    await info.attach('verified-test-role', { body: JSON.stringify({ role, username: identity.username,
      is_staff: identity.is_staff, is_superuser: identity.is_superuser, roles: identity.roles }, null, 2), contentType: 'application/json' });
    await use(page);
    await info.attach('final-visible-screen', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
  },
  caseData: async ({ seedArgs, page }, use, info) => {
    const data = seed(seedArgs) as Scenario;
    await info.attach('synthetic-record-ids', { body: JSON.stringify(data, null, 2), contentType: 'application/json' });
    try {
      await use(data);
    } finally {
      try {
        await info.attach('persisted-state-before-cleanup', {
          body: JSON.stringify(scenario('snapshot', data.name), null, 2), contentType: 'application/json'
        });
      } finally {
        const cleanup = scenario('cleanup', data.name);
        expect(cleanup.remaining, 'All records owned by this scenario are removed').toBe(0);
        await info.attach('cleanup-result', { body: JSON.stringify(cleanup), contentType: 'application/json' });
      }
    }
  }
});
export { expect };
