import { execFileSync } from 'node:child_process';
import { chromium } from '@playwright/test';
import { sqeDir } from '../shared/environment.mjs';
import { zap } from './zap-api.mjs';

function docker(...args) {
  return execFileSync('docker', args, { cwd: sqeDir, encoding: 'utf8', timeout: 60000,
    stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}
const browser = await chromium.launch({ channel: 'chromium' });
const browserVersion = browser.version();
await browser.close();
const result = { captured: new Date().toISOString(), node: process.version, browser: browserVersion,
  docker: JSON.parse(docker('version', '--format', '{{json .}}')),
  compose: docker('compose', 'version', '--short'),
  postgres: docker('compose', '-f', 'compose.yml', 'exec', '-T', 'db', 'psql', '-U', 'sqe', '-d', 'sqe', '-Atc', 'select version();'),
  python: docker('compose', '-f', 'compose.yml', 'exec', '-T', 'server', 'python', '--version'),
  django: docker('compose', '-f', 'compose.yml', 'exec', '-T', 'server', 'python', '-c', 'import django; print(django.get_version())'),
  actualServerImage: docker('inspect', '--format', '{{.Image}}', 'sqe-member3-server-1'),
  currentBackendTag: docker('image', 'inspect', '--format', '{{.Id}}', 'sqe-inventree:baseline'),
  postgresImage: JSON.parse(docker('image', 'inspect', '--format', '{{json .RepoDigests}}', 'postgres:17')),
  zapImage: JSON.parse(docker('image', 'inspect', '--format', '{{json .RepoDigests}}', 'ghcr.io/zaproxy/zaproxy:bare')),
  zapVersion: await zap('core', 'view', 'version'),
  zapAddons: await zap('autoupdate', 'view', 'installedAddons') };
console.log(JSON.stringify(result, null, 2));
