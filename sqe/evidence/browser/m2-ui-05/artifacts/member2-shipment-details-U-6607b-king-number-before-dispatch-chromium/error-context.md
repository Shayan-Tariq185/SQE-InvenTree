# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member2/shipment-details.spec.ts >> UC-M2-02-A1: save a carrier tracking number before dispatch
- Location: tests/member2/shipment-details.spec.ts:25:3

# Error details

```
TimeoutError: locator.waitFor: Timeout 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'navigation-menu' }) to be visible

```

# Page snapshot

```yaml
- generic [ref=e6]:
  - generic [ref=e7]:
    - button "navigation-menu" [ref=e8] [cursor=pointer]:
      - img "InvenTree Logo" [ref=e9]
    - tablist [ref=e11]:
      - tab "Dashboard" [selected] [ref=e12] [cursor=pointer]
      - tab "Parts" [ref=e14] [cursor=pointer]
      - tab "Stock" [ref=e16] [cursor=pointer]
  - generic [ref=e18]:
    - button "open-search" [ref=e19] [cursor=pointer]
    - button "open-spotlight" [ref=e24] [cursor=pointer]
    - button "open-notifications" [ref=e29] [cursor=pointer]
    - button [ref=e34] [cursor=pointer]:
      - paragraph [ref=e36]: sqe_operator
```

# Test source

```ts
  1  | import { accounts, apiURL, baseURL } from './environment.mjs';
  2  | 
  3  | // Real allauth session preparation. Use the UI login helper when login itself is the test goal.
  4  | export async function loginWithSession(page, role = 'operator') {
  5  |   if (!['operator', 'reviewer'].includes(role)) throw new Error('Choose a non-staff test role');
  6  |   const context = page.context();
  7  |   const discovery = await context.request.get(`${apiURL}/api/auth/v1/auth/session`);
  8  |   if (![200, 401].includes(discovery.status())) throw new Error(`Session discovery returned ${discovery.status()}`);
  9  |   const csrf = (await context.cookies(apiURL)).find(cookie => cookie.name === 'csrftoken')?.value;
  10 |   if (!csrf) throw new Error('Real session endpoint did not issue a CSRF cookie');
  11 |   const response = await context.request.post(`${apiURL}/api/auth/v1/auth/login`, {
  12 |     data: accounts[role], headers: { Origin: baseURL, 'X-CSRFToken': csrf }
  13 |   });
  14 |   if (response.status() !== 200) throw new Error(`Local session login returned HTTP ${response.status()}`);
  15 |   await page.goto(`${baseURL}/web/home`);
> 16 |   await page.getByRole('button', { name: 'navigation-menu' }).waitFor({ timeout: 30000 });
     |                                                               ^ TimeoutError: locator.waitFor: Timeout 30000ms exceeded.
  17 | }
  18 | 
```