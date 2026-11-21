import fs from 'node:fs';
import crypto from 'node:crypto';
import os from 'node:os';

const packages = Object.fromEntries(['@playwright/test', '@axe-core/playwright', 'axe-core', 'lighthouse', 'yarn'].map(name => {
  const pkg = JSON.parse(fs.readFileSync(new URL(`../node_modules/${name}/package.json`, import.meta.url), 'utf8'));
  return [name, pkg.version];
}));
const hashes = Object.fromEntries([
  '../../src/frontend/yarn.lock', '../../src/frontend/package.json',
  '../../src/backend/requirements.txt', '../../contrib/container/requirements.txt',
  '../package-lock.json'
].map(file => [file, crypto.createHash('sha256').update(fs.readFileSync(new URL(file, import.meta.url))).digest('hex')]));
console.log(JSON.stringify({ captured: new Date().toISOString(), platform: os.platform(),
  architecture: os.arch(), node: process.version, packages, sha256: hashes }, null, 2));
