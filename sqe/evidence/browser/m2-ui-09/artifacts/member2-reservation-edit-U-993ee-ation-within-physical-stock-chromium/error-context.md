# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member2/reservation-edit.spec.ts >> UC-M2-01-A1: increase the existing reservation within physical stock
- Location: tests/member2/reservation-edit.spec.ts:26:3

# Error details

```
TimeoutError: locator.waitFor: Timeout 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'navigation-menu' }) to be visible

```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e7]:
    - paragraph [ref=e8]: Login
    - separator [ref=e9]
    - generic [ref=e10]:
      - generic [ref=e11]:
        - generic [ref=e12]:
          - generic [ref=e13]: Username *
          - textbox "login-username" [ref=e15]:
            - /placeholder: Your username
        - generic [ref=e16]:
          - generic [ref=e17]: Password *
          - generic [ref=e18]:
            - textbox "login-password" [ref=e20]:
              - /placeholder: Your password
            - button "Toggle password visibility" [ref=e22] [cursor=pointer]
        - textbox [ref=e31]
        - button "Reset password" [ref=e33] [cursor=pointer]
      - generic [ref=e34]:
        - button "Send me an email" [ref=e35] [cursor=pointer]
        - button "Log In" [ref=e36] [cursor=pointer]
  - generic [ref=e40]:
    - button [ref=e42] [cursor=pointer]
    - generic "Open language options" [ref=e48]:
      - button "Language toggle" [ref=e49] [cursor=pointer]
    - button [ref=e56] [cursor=pointer]
    - paragraph [ref=e61]: 1.8.0 dev | 582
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