import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { accounts, sqeDir } from '../shared/environment.mjs';

const label = process.argv[2];
if (!label || !/^[a-z0-9_-]+$/.test(label)) throw new Error('Supply a fresh check label');
const destination = path.join(sqeDir, 'evidence/checks', `${label}.json`);
if (fs.existsSync(destination)) throw new Error('Do not overwrite a prior check');
function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const item = path.join(directory, entry.name);
    return entry.isDirectory() ? files(item) : [item];
  });
}
const secrets = new Set(Object.values(accounts).flatMap(account => [account.password,
  encodeURIComponent(account.password), Buffer.from(`${account.username}:${account.password}`).toString('base64')]));
const keyFile = path.join(sqeDir, '.runtime/zap/api-key.txt');
if (fs.existsSync(keyFile)) secrets.add(fs.readFileSync(keyFile, 'utf8').trim());
const privateHistory = path.join(sqeDir, '.runtime/zap-observations');
if (fs.existsSync(privateHistory)) {
  for (const file of files(privateHistory).filter(file => file.endsWith('workflow-messages.raw.json'))) {
    for (const message of JSON.parse(fs.readFileSync(file, 'utf8'))) {
      const header = message.requestHeader.match(/^cookie:\s*(.*)$/im)?.[1] || '';
      for (const cookie of header.split(';')) {
        const value = cookie.trim().split('=').slice(1).join('=').trim();
        if (value.length >= 16) secrets.add(value);
      }
    }
  }
}
const evidence = files(path.join(sqeDir, 'evidence'));
const privacyFindings = [];
for (const file of evidence.filter(file => /\.(json|html|txt|md|xml|csv|log)$/i.test(file))) {
  const body = fs.readFileSync(file, 'utf8');
  if ([...secrets].some(secret => secret && body.includes(secret))) {
    privacyFindings.push({ file: path.relative(sqeDir, file).replaceAll('\\', '/'),
      issue: 'A known private credential or observed cookie value appears; value intentionally omitted' });
  }
}
const docs = [path.join(sqeDir, 'README.md'), path.join(sqeDir, 'ai-use.md'), ...files(path.join(sqeDir, 'docs')).filter(file => file.endsWith('.md'))];
const missingLinks = [];
for (const file of docs) {
  const body = fs.readFileSync(file, 'utf8');
  for (const match of body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const target = match[1].replace(/^<|>$/g, '').split('#')[0];
    if (!target || /^[a-z]+:/i.test(target)) continue;
    if (!fs.existsSync(path.resolve(path.dirname(file), decodeURIComponent(target)))) {
      missingLinks.push({ file: path.relative(sqeDir, file).replaceAll('\\', '/'), target });
    }
  }
}
const report = { generated: new Date().toISOString(), publicEvidenceFiles: evidence.length,
  textFilesChecked: evidence.filter(file => /\.(json|html|txt|md|xml|csv|log)$/i.test(file)).length,
  check: 'Search public text artifacts for known generated passwords, Basic credential encodings, API key and session/CSRF cookie values from private workflow history. Does not replace human review of screenshots, binary content or unobserved secrets.',
  privacyFindings, localMarkdownFilesChecked: docs.length, missingLinks,
  sha256: Object.fromEntries(evidence.map(file => [path.relative(sqeDir, file).replaceAll('\\', '/'),
    crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')])) };
fs.writeFileSync(destination, JSON.stringify(report, null, 2), { flag: 'wx' });
console.log(JSON.stringify({ publicEvidenceFiles: report.publicEvidenceFiles, privacyFindings, missingLinks }, null, 2));
if (privacyFindings.length || missingLinks.length) process.exitCode = 1;
