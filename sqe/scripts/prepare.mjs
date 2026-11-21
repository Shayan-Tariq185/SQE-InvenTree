import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const runtime = new URL('../.runtime/', import.meta.url);
fs.mkdirSync(runtime, { recursive: true });
const file = new URL('accounts.json', runtime);
if (!fs.existsSync(file)) {
  const accounts = Object.fromEntries(['seed', 'operator', 'reviewer'].map(role => [role, {
    username: `sqe_${role}`,
    password: `Sqe!${crypto.randomBytes(24).toString('hex')}`
  }]));
  fs.writeFileSync(file, JSON.stringify(accounts, null, 2));
}
console.log(`Local synthetic account configuration ready: ${fileURLToPath(file)}`);
console.log('Credentials are private runtime data; do not include them in reports.');
