# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member2/reservation-edit.spec.ts >> UC-M2-01-M: reduce an existing reservation to release stock
- Location: tests/member2/reservation-edit.spec.ts:26:3

# Error details

```
Error: spawnSync docker ETIMEDOUT
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - generic [ref=e6]:
    - generic [ref=e7]:
      - button "navigation-menu" [ref=e8] [cursor=pointer]:
        - img "InvenTree Logo" [ref=e9]
      - tablist [ref=e11]:
        - tab "Dashboard" [selected] [ref=e12] [cursor=pointer]
        - tab "Parts" [ref=e14] [cursor=pointer]
        - tab "Stock" [ref=e16] [cursor=pointer]
        - tab "Sales" [ref=e18] [cursor=pointer]
    - generic [ref=e20]:
      - button "open-search" [ref=e21] [cursor=pointer]
      - button "open-spotlight" [ref=e26] [cursor=pointer]
      - button "barcode-scan-button-any" [ref=e30] [cursor=pointer]
      - button "open-notifications" [ref=e37] [cursor=pointer]
      - button [ref=e42] [cursor=pointer]:
        - paragraph [ref=e44]: sqe_operator
  - generic [ref=e47]:
    - generic [ref=e49]:
      - paragraph [ref=e50]: InvenTree - sqe_operator
      - button "dashboard-menu" [ref=e53] [cursor=pointer]
    - separator [ref=e59]
    - alert "No Widgets Selected" [ref=e62]:
      - generic [ref=e68]:
        - generic [ref=e69]: No Widgets Selected
        - paragraph [ref=e72]: Use the menu to add widgets to the dashboard
    - generic [ref=e77]:
      - paragraph [ref=e78]: Getting Started
      - region [ref=e79]:
        - status [ref=e80]: Slide 1 of 2
        - generic:
          - button "Previous slide" [ref=e81] [cursor=pointer]
          - button "Next slide" [ref=e84] [cursor=pointer]
        - generic [ref=e88]:
          - group "Carousel slide" [ref=e89]:
            - generic [ref=e90]:
              - generic [ref=e91]:
                - paragraph [ref=e92]: Getting Started
                - paragraph [ref=e93]: Getting started with InvenTree
              - link [ref=e94] [cursor=pointer]:
                - /url: https://docs.inventree.org/en/latest/start/
                - button "Read More" [ref=e95]
          - group "Carousel slide" [ref=e98]:
            - generic [ref=e99]:
              - generic [ref=e100]:
                - paragraph [ref=e101]: API
                - paragraph [ref=e102]: InvenTree API documentation
              - link [ref=e103] [cursor=pointer]:
                - /url: https://docs.inventree.org/en/latest/api/
                - button "Read More" [ref=e104]
          - group "Carousel slide" [ref=e107]:
            - generic [ref=e108]:
              - generic [ref=e109]:
                - paragraph [ref=e110]: Developer Manual
                - paragraph [ref=e111]: InvenTree developer manual
              - link [ref=e112] [cursor=pointer]:
                - /url: https://docs.inventree.org/en/latest/develop/contributing/
                - button "Read More" [ref=e113]
          - group "Carousel slide" [ref=e116]:
            - generic [ref=e117]:
              - generic [ref=e118]:
                - paragraph [ref=e119]: FAQ
                - paragraph [ref=e120]: Frequently asked questions
              - link [ref=e121] [cursor=pointer]:
                - /url: https://docs.inventree.org/en/latest/faq/
                - button "Read More" [ref=e122]
          - group "Carousel slide" [ref=e125]:
            - generic [ref=e126]:
              - generic [ref=e127]:
                - paragraph [ref=e128]: GitHub Repository
                - paragraph [ref=e129]: InvenTree source code on GitHub
              - link [ref=e130] [cursor=pointer]:
                - /url: https://github.com/inventree/inventree
                - button "Read More" [ref=e131]
```

# Test source

```ts
  1  | import fs from 'node:fs';
  2  | import crypto from 'node:crypto';
  3  | import { execFileSync } from 'node:child_process';
  4  | import { fileURLToPath } from 'node:url';
  5  | 
  6  | export const sqeDir = fileURLToPath(new URL('../', import.meta.url));
  7  | export const accounts = JSON.parse(fs.readFileSync(new URL('../.runtime/accounts.json', import.meta.url), 'utf8'));
  8  | export const baseURL = process.env.SQE_BASE_URL || 'http://localhost:5173';
  9  | export const apiURL = process.env.SQE_API_URL || 'http://localhost:8000';
  10 | for (const url of [baseURL, apiURL]) {
  11 |   if (!['localhost', '127.0.0.1', 'host.docker.internal'].includes(new URL(url).hostname)) {
  12 |     throw new Error('SQE automation is restricted to the local synthetic application');
  13 |   }
  14 | }
  15 | 
  16 | export function scenario(action, name, options = []) {
> 17 |   const stdout = execFileSync('docker', [
     |                  ^ Error: spawnSync docker ETIMEDOUT
  18 |     'compose', '-f', 'compose.yml', 'exec', '-T', 'server',
  19 |     'python', 'sqe/scripts/scenario.py', action, name, ...options
  20 |   ], { cwd: sqeDir, encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'pipe'] });
  21 |   const line = stdout.split(/\r?\n/).find(line => line.startsWith('SQE_JSON='));
  22 |   if (!line) throw new Error(`Scenario command produced no result: ${stdout}`);
  23 |   return JSON.parse(line.slice('SQE_JSON='.length));
  24 | }
  25 | 
  26 | export function seed(options = []) {
  27 |   const name = `SQE-${crypto.randomBytes(12).toString('hex')}`;
  28 |   return scenario('seed', name, options);
  29 | }
  30 | 
  31 | export async function login(page, role = 'operator') {
  32 |   if (!['operator', 'reviewer'].includes(role)) throw new Error('Choose a non-staff test role');
  33 |   const account = accounts[role];
  34 |   await page.goto(`${baseURL}/web/login`);
  35 |   // Finish initial server/authentication discovery before the form can be reset by it.
  36 |   await page.waitForLoadState('networkidle');
  37 |   await page.getByLabel('login-username', { exact: true }).fill(account.username);
  38 |   await page.getByLabel('login-password', { exact: true }).fill(account.password);
  39 |   if ((await page.getByLabel('login-username', { exact: true }).inputValue()) !== account.username
  40 |       || (await page.getByLabel('login-password', { exact: true }).inputValue()) !== account.password) {
  41 |     throw new Error('Local login form reset before submission; credential values are not logged');
  42 |   }
  43 |   const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/auth/v1/auth/login')
  44 |     && response.request().method() === 'POST', { timeout: 15000 });
  45 |   await page.getByRole('button', { name: /^log in$/i }).click();
  46 |   const response = await responsePromise;
  47 |   if (response.status() !== 200) throw new Error(`Local login returned HTTP ${response.status()}`);
  48 |   await page.getByRole('button', { name: 'navigation-menu' }).waitFor({ timeout: 30000 });
  49 | }
  50 | 
```