import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { sqeDir } from '../shared/environment.mjs';

const [label, ...options] = process.argv.slice(2);
if (!label || !/^[a-zA-Z0-9_-]+$/.test(label)) throw new Error('Supply a fresh run label');
const output = path.join(sqeDir, 'evidence', 'browser', label);
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.mkdirSync(output); // Never overwrite a previous execution.
function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? files(file) : [file];
  });
}
const inputFiles = ['shared', 'tests', 'scripts'].flatMap(dir => files(path.join(sqeDir, dir))).concat([
  'package.json', 'package-lock.json', 'playwright.config.ts', 'compose.yml',
  '../src/frontend/src/components/images/ApiImage.tsx',
  '../src/frontend/src/components/details/DetailsImage.tsx',
  '../src/frontend/src/pages/sales/SalesOrderShipmentDetailsPanel.tsx'
].map(file => path.resolve(sqeDir, file)));
const proxy = options.includes('--zap') ? 'http://127.0.0.1:8080' : undefined;
if (proxy) {
  const { zap, configurePassive } = await import('./zap-api.mjs');
  await zap('core', 'action', 'newSession', { name: `/zap/wrk/browser-${label}`, overwrite: false });
  fs.writeFileSync(path.join(output, 'zap-configuration.json'), JSON.stringify(await configurePassive(), null, 2));
}
fs.writeFileSync(path.join(output, 'run-basis.json'), JSON.stringify({
  started: new Date().toISOString(), baselineCommit: '7933454b8916574c4bda2c1323dfe0b8f6fccb5b',
  source: 'Local baseline with the shipment image accessibility improvement; changes are uncommitted',
  proxy, retries: 0, workers: 1,
  sha256: Object.fromEntries(inputFiles.map(file => [path.relative(sqeDir, file).replaceAll('\\', '/'),
    crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')]))
}, null, 2));
const child = spawn(process.execPath, [path.join(sqeDir, 'node_modules/@playwright/test/cli.js'),
  'test', '--config', 'playwright.config.ts', ...options.filter(option => option !== '--zap')], {
  cwd: sqeDir, stdio: 'inherit', windowsHide: true,
  env: { ...process.env, SQE_RUN_ID: label, ...(proxy ? { SQE_ZAP_PROXY: proxy } : {}) }
});
process.on('SIGINT', () => child.kill('SIGINT'));
process.on('SIGTERM', () => child.kill('SIGTERM'));
child.on('close', (code, signal) => {
  fs.writeFileSync(path.join(output, 'execution-status.json'), JSON.stringify({ finished: new Date().toISOString(), exitCode: code, signal }, null, 2));
  process.exitCode = code ?? 1;
});
