import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const label = process.argv[2];
if (!label || !/^[\w-]+$/.test(label)) throw Error('Run label required');
const directory = path.join(root, 'sqe/evidence/member2', label);
const raw = fs.readFileSync(path.join(directory, 'regression.json'));
const data = JSON.parse(raw);
const execution = JSON.parse(fs.readFileSync(path.join(directory, 'execution.json')));
const cleanups = data.tests.flatMap(test => test.events ?? []).filter(event => event.cleanup).map(event => event.cleanup);
const report = { checked: new Date().toISOString(), label,
  rawReportSha256: crypto.createHash('sha256').update(raw).digest('hex'),
  collected: data.collected, counts: data.counts, recordedTests: data.tests.length,
  cleanupReceipts: cleanups.length, allRecordedCleanupsZero: cleanups.every(item => item.remaining === 0),
  uniqueCaseIds: new Set(data.tests.map(test => test.test)).size,
  scope: 'Checks recorded outcomes/cleanup receipts; historical generator/contract and performance evidence remain separate.',
  passed: execution.exitCode === 0 && data.collected === 97 && data.tests.length === 97
    && data.counts.pass === 90 && data.counts.skip === 7 && !data.counts.fail && !data.counts.error
    && cleanups.length === 92 && cleanups.every(item => item.remaining === 0) };
fs.writeFileSync(path.join(directory, 'regression-audit.json'), JSON.stringify(report, null, 2), { flag: 'wx' });
console.log(JSON.stringify(report, null, 2));
process.exitCode = report.passed ? 0 : 1;
