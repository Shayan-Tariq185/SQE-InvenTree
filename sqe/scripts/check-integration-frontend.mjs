// Read-only checks. Windows CRLF is normalized only in formatter comparison input.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const label = process.argv[2];
if (!label || !/^[\w-]+$/.test(label)) throw Error('Fresh label required');
const output = path.join(root, 'sqe/evidence/checks', label + '.json');
if (fs.existsSync(output)) throw Error('Never overwrite evidence');
const file = process.argv[3] ?? 'src/frontend/src/pages/sales/SalesOrderShipmentDetail.tsx';
if(!path.resolve(root,file).startsWith(path.resolve(root,'src/frontend')+path.sep))throw Error('Frontend path required');
const raw = fs.readFileSync(path.join(root, file));
const input = raw.toString().replace(/\r\n/g, '\n');
const biome = 'sqe/.runtime/format-tools/node_modules/@biomejs/biome/bin/biome';
const started = new Date().toISOString();
function run(args, options = {}) {
  const result = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', ...options });
  return { args, exitCode: result.status, stdout: result.stdout, stderr: result.stderr };
}
const format = run([biome, 'format', '--stdin-file-path=' + file], { input });
const lint = run([biome, 'check', '--formatter-enabled=false', file]);
const types = run(['node_modules/typescript/bin/tsc', '--noEmit'], { cwd: path.join(root, 'src/frontend') });
const report = { started, finished: new Date().toISOString(), file,
  sourceSha256: crypto.createHash('sha256').update(raw).digest('hex'),
  tool: 'Biome 1.9.4; frontend locked TypeScript',
  normalization: 'CRLF to LF in formatter comparison input only; source bytes untouched',
  format: { ...format, stdout: undefined, matchesNormalizedInput: format.stdout === input }, lint, types,
  passed: format.exitCode === 0 && format.stdout === input && lint.exitCode === 0 && types.exitCode === 0 };
fs.writeFileSync(output, JSON.stringify(report, null, 2), { flag: 'wx' });
console.log(JSON.stringify(report, null, 2));
process.exitCode = report.passed ? 0 : 1;
