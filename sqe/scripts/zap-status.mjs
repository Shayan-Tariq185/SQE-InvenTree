import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const key = fs.readFileSync(new URL('../.runtime/zap/api-key.txt', import.meta.url), 'utf8').trim();
const result = execFileSync('docker', ['logs', '--tail', '45', 'sqe-member3-zap'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
console.log(result.replaceAll(key, '[REDACTED PRIVATE API KEY]'));
