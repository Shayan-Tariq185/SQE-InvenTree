import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { accounts, sqeDir } from '../shared/environment.mjs';

const [checkLabel, label] = process.argv.slice(2);
if (!checkLabel || !label || [checkLabel, label].some(value => !/^[a-z0-9_-]+$/.test(value))) {
  throw new Error('Supply the failed privacy-check label and a fresh redaction label');
}
const check = JSON.parse(fs.readFileSync(path.join(sqeDir, 'evidence/checks', `${checkLabel}.json`), 'utf8'));
const manifestFile = path.join(sqeDir, 'evidence/checks', `${label}.json`);
if (fs.existsSync(manifestFile)) throw new Error('Existing provenance cannot be overwritten');
const secrets = Object.values(accounts).flatMap(account => [account.password,
  encodeURIComponent(account.password), Buffer.from(`${account.username}:${account.password}`).toString('base64')]);
const evidenceRoot = path.resolve(sqeDir, 'evidence');
const records = [];
const hash = text => crypto.createHash('sha256').update(text).digest('hex');
for (const finding of check.privacyFindings) {
  const file = path.resolve(sqeDir, finding.file);
  if (!file.startsWith(evidenceRoot + path.sep) || !file.endsWith('error-context.md')) {
    throw new Error('This narrow redactor only handles known Playwright Markdown error contexts inside evidence');
  }
  const original = fs.readFileSync(file, 'utf8');
  let redacted = original;
  let replacements = 0;
  for (const secret of secrets) {
    if (!secret) continue;
    replacements += redacted.split(secret).length - 1;
    redacted = redacted.replaceAll(secret, '[REDACTED LOCAL TEST CREDENTIAL]');
  }
  if (!replacements) throw new Error('No known account value matched; manual investigation is needed');
  const privateFile = path.join(sqeDir, '.runtime/evidence-originals', finding.file);
  fs.mkdirSync(path.dirname(privateFile), { recursive: true });
  fs.writeFileSync(privateFile, original, { flag: 'wx' });
  redacted = '> Privacy-redacted derivative: local test credentials omitted. Unedited original is private; hashes and changes are recorded in the evidence/checks redaction manifest. Test status and errors are unchanged.\n\n' + redacted;
  fs.writeFileSync(file, redacted);
  records.push({ publicFile: finding.file, privateOriginal: path.relative(sqeDir, privateFile).replaceAll('\\', '/'),
    replacements, originalSha256: hash(original), redactedSha256: hash(redacted) });
}
fs.writeFileSync(manifestFile, JSON.stringify({ generated: new Date().toISOString(),
  reason: 'Playwright failure accessibility snapshots exposed synthetic form credentials. Only known private account values are replaced; original evidence is preserved privately. No assertions, statuses or measured outcomes are edited.', records }, null, 2), { flag: 'wx' });
console.log(JSON.stringify({ redactedFiles: records.length, manifest: path.relative(sqeDir, manifestFile) }));
