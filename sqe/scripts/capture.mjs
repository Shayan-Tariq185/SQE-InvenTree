import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [label, command, ...args] = process.argv.slice(2);
if (!label || !command) throw new Error('Usage: node scripts/capture.mjs <evidence-label> <command> [args...]');
const sqe = fileURLToPath(new URL('../', import.meta.url));
const root = path.resolve(sqe, 'evidence');
const prefix = path.resolve(root, label);
if (!prefix.startsWith(root + path.sep)) throw new Error('Evidence path must remain under sqe/evidence');
fs.mkdirSync(path.dirname(prefix), { recursive: true });
for (const suffix of ['.stdout.txt', '.stderr.txt', '.metadata.json']) {
  if (fs.existsSync(prefix + suffix)) throw new Error('Choose a new label; existing evidence is immutable');
}
const out = fs.createWriteStream(prefix + '.stdout.txt', { flags: 'wx' });
const err = fs.createWriteStream(prefix + '.stderr.txt', { flags: 'wx' });
const started = new Date().toISOString();
const child = spawn(command, args, { cwd: sqe, shell: false, windowsHide: true });
child.stdout.pipe(out);
child.stderr.pipe(err);
child.stdout.on('data', data => process.stdout.write(data));
child.stderr.on('data', data => process.stderr.write(data));
process.on('SIGINT', () => child.kill('SIGINT'));
process.on('SIGTERM', () => child.kill('SIGTERM'));
child.on('error', error => { console.error(error); process.exitCode = 1; });
child.on('close', (code, signal) => {
  fs.writeFileSync(prefix + '.metadata.json', JSON.stringify({
    command, args, cwd: sqe, started, finished: new Date().toISOString(), exitCode: code, signal
  }, null, 2), { flag: 'wx' });
  process.exitCode = code ?? 1;
});
