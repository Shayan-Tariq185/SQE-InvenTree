> Privacy-redacted derivative: local test credentials omitted. Unedited original is private; hashes and changes are recorded in the evidence/checks redaction manifest. Test status and errors are unchanged.

# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: member3\allocation.spec.ts >> Available stock boundary >> UC-M3-01-A2 alternative: allocate exactly all ten available units
- Location: tests\member3\allocation.spec.ts:17:3

# Error details

```
Test timeout of 180000ms exceeded while setting up "page".
```

```
Error: locator.waitFor: Test timeout of 180000ms exceeded.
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
          - textbox "login-username" [active] [ref=e15]:
            - /placeholder: Your username
        - generic [ref=e16]:
          - generic [ref=e17]: Password *
          - generic [ref=e18]:
            - textbox "login-password" [ref=e20]:
              - /placeholder: Your password
              - text: [REDACTED LOCAL TEST CREDENTIAL]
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
  17 |   const stdout = execFileSync('docker', [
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
> 38 |   await page.getByLabel('login-password', { exact: true }).fill(account.password);
     |                                                               ^ Error: locator.waitFor: Test timeout of 180000ms exceeded.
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