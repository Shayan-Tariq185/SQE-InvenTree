import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const sqe = fileURLToPath(new URL('../', import.meta.url));
const root = path.resolve(sqe, '..');
const latest = JSON.parse(fs.readFileSync(path.join(sqe, '.runtime/latest-team-report.json'), 'utf8'));
const html = fs.readFileSync(latest.html, 'utf8');
const links = [...html.matchAll(/href="(https:\/\/github\.com\/Shayan-Tariq185\/SQE-InvenTree\/blob\/([^/]+)\/([^"]+))"/g)];
const missing = [];
const localLinks = [...html.matchAll(/href="(\.\.\/\.\.\/[^"#]+)"/g)];
for (const match of localLinks) {
  if (!fs.existsSync(path.resolve(path.dirname(latest.html), match[1]))) missing.push(match[1]);
}
for (const match of links) {
  try { execFileSync('git', ['cat-file', '-e', `${match[2]}:${match[3]}`], { cwd: root, stdio: 'pipe' }); }
  catch { missing.push(match[3]); }
}
const accounts = JSON.parse(fs.readFileSync(path.join(sqe, '.runtime/accounts.json'), 'utf8'));
const secrets = Object.values(accounts).flatMap(account => [account.password,
  encodeURIComponent(account.password), Buffer.from(`${account.username}:${account.password}`).toString('base64')]);
const keyFile = path.join(sqe, '.runtime/zap/api-key.txt');
if (fs.existsSync(keyFile)) secrets.push(fs.readFileSync(keyFile, 'utf8').trim());
const result = { checked: new Date().toISOString(), evidenceLinks: links.length, localEvidenceLinks: localLinks.length,
  missingEvidencePaths: missing,
  allNamesPresent: ['Muhammad Shayan Tariq','Mahrukh Masroor','Ahmad Jamal'].every(name => html.includes(name)),
  draftLabelPresent: html.includes('Integration draft requiring final evidence and review'),
  submissionLabelPresent: html.includes('Test completion report with disclosed limitations'),
  knownPrivateValueFound: secrets.some(secret => secret && html.includes(secret)),
  pdfExists: fs.existsSync(latest.pdf), pdfBytes: fs.statSync(latest.pdf).size,
  limits: 'Git object paths and known private values checked locally; this does not prove external examiner access or replace visual review.' };
fs.writeFileSync(latest.receipt.replace(/\.json$/, '.qa.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
if (missing.length || !result.allNamesPresent || !(result.draftLabelPresent || result.submissionLabelPresent) || result.knownPrivateValueFound || !result.pdfExists) process.exitCode = 1;
