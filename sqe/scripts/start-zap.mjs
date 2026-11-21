import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { sqeDir } from '../shared/environment.mjs';

const directory = path.join(sqeDir, '.runtime', 'zap');
fs.mkdirSync(directory, { recursive: true });
const keyFile = path.join(directory, 'api-key.txt');
if (!fs.existsSync(keyFile)) fs.writeFileSync(keyFile, crypto.randomBytes(32).toString('hex'));
const key = fs.readFileSync(keyFile, 'utf8').trim();
const id = execFileSync('docker', ['run', '-d', '--name', 'sqe-member3-zap',
  '-p', '127.0.0.1:8080:8080', '-v', `${directory}:/zap/wrk`,
  'ghcr.io/zaproxy/zaproxy:bare', 'zap.sh', '-daemon', '-host', '0.0.0.0', '-port', '8080',
  '-config', `api.key=${key}`, '-config', 'api.addrs.addr.name=.*',
  '-config', 'api.addrs.addr.regex=true', '-config', 'mode=safe',
  '-config', 'autoupdate.checkOnStart=false'], { encoding: 'utf8' }).trim();
console.log(`Started local passive ZAP container ${id}; API key retained only in ignored runtime storage.`);
