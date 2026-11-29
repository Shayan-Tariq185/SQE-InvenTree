import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const sqeDir = fileURLToPath(new URL('../', import.meta.url));
export const accounts = JSON.parse(fs.readFileSync(new URL('../.runtime/accounts.json', import.meta.url), 'utf8'));
export const baseURL = process.env.SQE_BASE_URL || 'http://localhost:5173';
export const apiURL = process.env.SQE_API_URL || 'http://localhost:8000';
for (const url of [baseURL, apiURL]) {
  if (!['localhost', '127.0.0.1', 'host.docker.internal'].includes(new URL(url).hostname)) {
    throw new Error('SQE automation is restricted to the local synthetic application');
  }
}

export function scenario(action, name, options = []) {
  const stdout = execFileSync('docker', [
    'compose', '-f', 'compose.yml', 'exec', '-T', 'server',
    'python', 'sqe/scripts/scenario.py', action, name, ...options
  ], {
    cwd: sqeDir,
    encoding: 'utf8',
    timeout: Number(process.env.SQE_SCENARIO_TIMEOUT_MS ?? 60000),
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const line = stdout.split(/\r?\n/).find(line => line.startsWith('SQE_JSON='));
  if (!line) throw new Error(`Scenario command produced no result: ${stdout}`);
  return JSON.parse(line.slice('SQE_JSON='.length));
}

export function seed(options = []) {
  const name = `SQE-${crypto.randomBytes(12).toString('hex')}`;
  return scenario('seed', name, options);
}

export async function login(page, role = 'operator') {
  if (!['operator', 'reviewer'].includes(role)) throw new Error('Choose a non-staff test role');
  const account = accounts[role];
  await page.goto(`${baseURL}/web/login`);
  // Finish initial server/authentication discovery before the form can be reset by it.
  await page.waitForLoadState('networkidle');
  await page.getByLabel('login-username', { exact: true }).fill(account.username);
  await page.getByLabel('login-password', { exact: true }).fill(account.password);
  if ((await page.getByLabel('login-username', { exact: true }).inputValue()) !== account.username
      || (await page.getByLabel('login-password', { exact: true }).inputValue()) !== account.password) {
    throw new Error('Local login form reset before submission; credential values are not logged');
  }
  const responsePromise = page.waitForResponse(response => response.url().endsWith('/api/auth/v1/auth/login')
    && response.request().method() === 'POST', { timeout: 15000 });
  await page.getByRole('button', { name: /^log in$/i }).click();
  const response = await responsePromise;
  if (response.status() !== 200) throw new Error(`Local login returned HTTP ${response.status()}`);
  await page.getByRole('button', { name: 'navigation-menu' }).waitFor({ timeout: 30000 });
}
