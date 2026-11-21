import fs from 'node:fs';
import path from 'node:path';
import { sqeDir } from '../shared/environment.mjs';

const [label, ...runs] = process.argv.slice(2);
if (!label || !runs.length || [label, ...runs].some(value => !/^[a-zA-Z0-9_-]+$/.test(value))) {
  throw new Error('Usage: node scripts/summarize-browser.mjs <fresh-label> <run-oldest> ... <run-latest>');
}
const output = path.join(sqeDir, 'evidence/verification', label);
fs.mkdirSync(output, { recursive: false });
const latest = new Map();
const history = [];
function readAttachment(result, name) {
  const attachment = result.attachments?.find(item => item.name === name);
  if (!attachment) return null;
  if (attachment.body) return JSON.parse(Buffer.from(attachment.body, 'base64').toString('utf8'));
  if (attachment.path) return JSON.parse(fs.readFileSync(attachment.path, 'utf8'));
  return null;
}
for (const run of runs) {
  const directory = path.join(sqeDir, 'evidence/browser', run);
  const basis = JSON.parse(fs.readFileSync(path.join(directory, 'run-basis.json'), 'utf8'));
  const report = JSON.parse(fs.readFileSync(path.join(directory, 'results.json'), 'utf8'));
  const execution = JSON.parse(fs.readFileSync(path.join(directory, 'execution-status.json'), 'utf8'));
  const cases = [];
  function visit(suite) {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests) {
        const result = test.results.at(-1);
        const record = { title: spec.title, file: spec.file, line: spec.line, run,
          project: test.projectName, attempts: test.results.length, status: result.status,
          durationMs: result.duration, role: readAttachment(result, 'verified-test-role'),
          scenario: readAttachment(result, 'synthetic-record-ids'),
          cleanup: readAttachment(result, 'cleanup-result'),
          attachmentNames: (result.attachments || []).map(item => item.name),
          errors: (result.errors || []).map(error => error.message),
          report: `../../browser/${run}/html/index.html` };
        cases.push(record);
        latest.set(`${test.projectName}:${spec.title}`, record);
      }
    }
    for (const child of suite.suites || []) visit(child);
  }
  for (const suite of report.suites) visit(suite);
  history.push({ run, basisStarted: basis.started, execution, stats: report.stats,
    passed: cases.filter(item => item.status === 'passed').length, total: cases.length });
}
const cases = [...latest.values()];
const summary = { generated: new Date().toISOString(), method: 'Latest execution per unique project and test title, using runs in the explicit supplied order. This is a consolidated result across runs, not a claim that a failed full run passed.',
  runs: history, total: cases.length, passed: cases.filter(item => item.status === 'passed').length,
  failedOrUnverified: cases.filter(item => item.status !== 'passed').length,
  workflowCases: cases.filter(item => item.title.startsWith('UC-M3-')).length,
  reviewerCases: cases.filter(item => /^AC0[345]/.test(item.title)).length,
  allCleanupVerified: cases.every(item => item.cleanup?.remaining === 0),
  allActorsNonStaff: cases.every(item => item.role && item.role.is_staff === false && item.role.is_superuser === false),
  cases };
fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify(summary, null, 2));
const table = ['# Consolidated browser execution', '', summary.method, '',
  `Latest results: ${summary.passed}/${summary.total} passed; ${summary.workflowCases} workflow cases and ${summary.reviewerCases} reviewer cases.`,
  `Cleanup verified for every selected case: ${summary.allCleanupVerified}. Non-staff actors verified: ${summary.allActorsNonStaff}.`, '',
  '| Case | Latest run | Actual status | Cleanup remaining |', '| --- | --- | --- | --- |',
  ...cases.map(item => `| ${item.title} | [${item.run}](${item.report}) | ${item.status} | ${item.cleanup?.remaining ?? 'unverified'} |`), '',
  'Earlier failures remain in the referenced raw JSON/HTML reports. The summary does not discard them.', ''];
fs.writeFileSync(path.join(output, 'summary.md'), table.join('\n'));
console.log(JSON.stringify({ total: summary.total, passed: summary.passed, failedOrUnverified: summary.failedOrUnverified,
  allCleanupVerified: summary.allCleanupVerified, allActorsNonStaff: summary.allActorsNonStaff }, null, 2));
if (summary.total !== 13 || summary.workflowCases !== 10 || summary.reviewerCases !== 3
    || summary.failedOrUnverified || !summary.allCleanupVerified || !summary.allActorsNonStaff) process.exitCode = 1;
