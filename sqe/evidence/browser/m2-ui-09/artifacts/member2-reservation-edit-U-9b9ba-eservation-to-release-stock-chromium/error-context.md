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
    - generic [ref=e18]:
      - button "open-search" [ref=e19] [cursor=pointer]
      - button "open-spotlight" [ref=e24] [cursor=pointer]
      - button "open-notifications" [ref=e29] [cursor=pointer]
      - button [ref=e34] [cursor=pointer]:
        - paragraph [ref=e36]: sqe_operator
  - generic [ref=e39]:
    - generic [ref=e41]:
      - paragraph [ref=e42]: InvenTree - sqe_operator
      - button "dashboard-menu" [ref=e45] [cursor=pointer]
    - separator [ref=e51]
    - alert "No Widgets Selected" [ref=e54]:
      - generic [ref=e60]:
        - generic [ref=e61]: No Widgets Selected
        - paragraph [ref=e64]: Use the menu to add widgets to the dashboard
    - generic [ref=e69]:
      - paragraph [ref=e70]: Getting Started
      - region [ref=e71]:
        - status [ref=e72]: Slide 1 of 2
        - generic:
          - button "Previous slide" [ref=e73] [cursor=pointer]
          - button "Next slide" [ref=e76] [cursor=pointer]
        - generic [ref=e80]:
          - group "Carousel slide" [ref=e81]:
            - generic [ref=e82]:
              - generic [ref=e83]:
                - paragraph [ref=e84]: Getting Started
                - paragraph [ref=e85]: Getting started with InvenTree
              - link [ref=e86] [cursor=pointer]:
                - /url: https://docs.inventree.org/en/latest/start/
                - button "Read More" [ref=e87]
          - group "Carousel slide" [ref=e90]:
            - generic [ref=e91]:
              - generic [ref=e92]:
                - paragraph [ref=e93]: API
                - paragraph [ref=e94]: InvenTree API documentation
              - link [ref=e95] [cursor=pointer]:
                - /url: https://docs.inventree.org/en/latest/api/
                - button "Read More" [ref=e96]
          - group "Carousel slide" [ref=e99]:
            - generic [ref=e100]:
              - generic [ref=e101]:
                - paragraph [ref=e102]: Developer Manual
                - paragraph [ref=e103]: InvenTree developer manual
              - link [ref=e104] [cursor=pointer]:
                - /url: https://docs.inventree.org/en/latest/develop/contributing/
                - button "Read More" [ref=e105]
          - group "Carousel slide" [ref=e108]:
            - generic [ref=e109]:
              - generic [ref=e110]:
                - paragraph [ref=e111]: FAQ
                - paragraph [ref=e112]: Frequently asked questions
              - link [ref=e113] [cursor=pointer]:
                - /url: https://docs.inventree.org/en/latest/faq/
                - button "Read More" [ref=e114]
          - group "Carousel slide" [ref=e117]:
            - generic [ref=e118]:
              - generic [ref=e119]:
                - paragraph [ref=e120]: GitHub Repository
                - paragraph [ref=e121]: InvenTree source code on GitHub
              - link [ref=e122] [cursor=pointer]:
                - /url: https://github.com/inventree/inventree
                - button "Read More" [ref=e123]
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
  20 |   ], {
  21 |     cwd: sqeDir,
  22 |     encoding: 'utf8',
  23 |     timeout: Number(process.env.SQE_SCENARIO_TIMEOUT_MS ?? 60000),
  24 |     stdio: ['ignore', 'pipe', 'pipe']
  25 |   });
  26 |   const line = stdout.split(/\r?\n/).find(line => line.startsWith('SQE_JSON='));
  27 |   if (!line) throw new Error(`Scenario command produced no result: ${stdout}`);
  28 |   return JSON.parse(line.slice('SQE_JSON='.length));
  29 | }
  30 | 
  31 | export function seed(options = []) {
  32 |   const name = `SQE-${crypto.randomBytes(12).toString('hex')}`;
  33 |   return scenario('seed', name, options);
  34 | }
  35 | 
  36 | export async function login(page, role = 'operator') {
  37 |   if (!['operator', 'reviewer'].includes(role)) throw new Error('Choose a non-staff test role');
  38 |   const account = accounts[role];
  39 |   await page.goto(`${baseURL}/web/login`);
  40 |   // Finish initial server/authentication discovery before the form can be reset by it.
  41 |   await page.waitForLoadState('networkidle');
  42 |   await page.getByLabel('login-username', { exact: true }).fill(account.username);
  43 |   await page.getByLabel('login-password', { exact: true }).fill(account.password);
  44 |   if ((await page.getByLabel('login-username', { exact: true }).inputValue()) !== account.username
  45 |       || (await page.getByLabel('login-password', { exact: true }).inputValue()) !== account.password) {
  46 |     throw new Error('Local login form reset before submission; credential values are not logged');
  47 |   }
  48 |   const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/auth/v1/auth/login')
  49 |     && response.request().method() === 'POST', { timeout: 15000 });
  50 |   await page.getByRole('button', { name: /^log in$/i }).click();
  51 |   const response = await responsePromise;
  52 |   if (response.status() !== 200) throw new Error(`Local login returned HTTP ${response.status()}`);
  53 |   await page.getByRole('button', { name: 'navigation-menu' }).waitFor({ timeout: 30000 });
  54 | }
  55 | 
```