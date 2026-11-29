// Read Git objects and copy reviewed local changes. Never changes Git state or deletes files.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const label = process.argv[2];
if (!label || !/^[\w-]+$/.test(label)) throw Error('Fresh handoff label required');
const destination = path.resolve(root, '..', 'submission-handoff', label);
if (!destination.startsWith(path.resolve(root, '..', 'submission-handoff') + path.sep)) throw Error('Unsafe output');
fs.mkdirSync(destination, { recursive: true });
const overlay = path.join(destination, 'overlay');
fs.mkdirSync(overlay); // Existing handoffs cannot be silently replaced.
const git = args => execFileSync('git', args, { cwd: root, maxBuffer: 64 * 1024 * 1024 });
const refs = ['HEAD', 'origin/member1/code-quality-unit-mutation-ci', 'origin/m2/sqe-workflow-tests'];
const baseline = new Map();
const trees = new Map();
const revisions = {};
for (const ref of refs) {
  const tree = new Map();
  revisions[ref] = git(['rev-parse', ref]).toString().trim();
  for (const record of git(['ls-tree', '-r', '-z', ref]).toString().split('\0').filter(Boolean)) {
    const [metadata, file] = record.split('\t');
    const [mode, kind, hash] = metadata.split(' ');
    if (kind === 'blob') tree.set(file, { hash, mode, ref });
  }
  trees.set(ref, tree);
}
for (const [file, entry] of trees.get('HEAD')) baseline.set(file, entry);
// Each partner tree contains the old common source too. Use only its changes relative
// to HEAD, so the last tree cannot erase the other partner's independent additions.
for (const ref of refs.slice(1)) {
  const changed = new Set(git(['diff', '--name-only', '-z', 'HEAD', ref]).toString().split('\0').filter(Boolean));
  for (const file of changed) {
    const entry = trees.get(ref).get(file);
    if (entry) baseline.set(file, entry);
  }
}
const files = [...new Set(git(['ls-files', '-z', '--cached', '--others', '--exclude-standard']).toString().split('\0').filter(Boolean))];
const accounts = JSON.parse(fs.readFileSync(path.join(root, 'sqe/.runtime/accounts.json')));
const secrets = Object.values(accounts).flatMap(account => account.password ? [account.password,
  encodeURIComponent(account.password), Buffer.from(`${account.username}:${account.password}`).toString('base64')] : []);
const zapKeyFile=path.join(root,'sqe/.runtime/zap/api-key.txt');
if(fs.existsSync(zapKeyFile))secrets.push(fs.readFileSync(zapKeyFile,'utf8').trim());
const manifest = [];
for (const file of files.sort()) {
  if (/^(?:output|node_modules|\.git)\//.test(file) || /(?:^|\/)\.runtime\//.test(file)) continue;
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute) || !fs.lstatSync(absolute).isFile()) continue;
  const data = fs.readFileSync(absolute);
  const blob = crypto.createHash('sha1').update(`blob ${data.length}\0`).update(data).digest('hex');
  if (baseline.get(file)?.hash === blob) continue;
  // Git's Windows checkout may use CRLF while its blob uses LF. Do not classify
  // every upstream text file as an integration edit merely for checkout line endings.
  if (!data.includes(0)) {
    const normalized = Buffer.from(data.toString('utf8').replace(/\r\n/g, '\n'));
    const normalizedBlob = crypto.createHash('sha1').update(`blob ${normalized.length}\0`).update(normalized).digest('hex');
    if (baseline.get(file)?.hash === normalizedBlob) continue;
  }
  if (secrets.some(secret => secret && data.includes(Buffer.from(secret)))) throw Error(`Known private value in ${file}; handoff rejected`);
  const target = path.join(overlay, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(absolute, target, fs.constants.COPYFILE_EXCL);
  manifest.push({ file, bytes: data.length, sha256: crypto.createHash('sha256').update(data).digest('hex'),
    baseline: baseline.get(file) ?? null });
}
fs.writeFileSync(path.join(destination, 'manifest.json'), JSON.stringify({ prepared: new Date().toISOString(),
  status: 'Reviewable additive integration overlay; no Git actions performed', revisions, files: manifest,
  warning: 'Apply only after reviewing and merging the exact partner revisions. Newer partner edits require comparison. No source deletions are represented.' }, null, 2));
fs.writeFileSync(path.join(destination,'stage-paths.nul'),manifest.map(item=>item.file).join('\0')+'\0');
fs.writeFileSync(path.join(destination, 'README.txt'), `Integration overlay prepared from local verified source.\nReview manifest.json. Preserve the current working tree before any Git switch/pull.\nOnly the user performs Git actions. Do not blindly pop an old stash over newly merged files.\nCopy overlay contents onto the reviewed merged checkout, inspect git diff, and commit as integration work.\nOriginal partner commits remain theirs; new fixes and execution belong to the actual integration author.\nThis handoff excludes private .runtime data, dependencies, Git internals and report drafts.\n`);
console.log(JSON.stringify({ destination, files: manifest.length, bytes: manifest.reduce((n, f) => n + f.bytes, 0), revisions }, null, 2));
