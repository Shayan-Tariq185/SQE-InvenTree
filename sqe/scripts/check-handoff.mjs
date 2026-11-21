import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { sqeDir, baseURL, apiURL } from '../shared/environment.mjs';

const read = file => JSON.parse(fs.readFileSync(path.join(sqeDir, file), 'utf8'));
const result = { captured: new Date().toISOString(), checks: [] };
function check(name, condition) {
  result.checks.push({ name, passed: Boolean(condition) });
  assert.ok(condition, name);
}
const browser = read('evidence/verification/member3-final/summary.json');
check('All thirteen latest selected cases pass, with ten specified workflow flows',
  browser.total === 13 && browser.passed === 13 && browser.workflowCases === 10 && !browser.failedOrUnverified);
check('Every selected actor is non-staff and all owned test records were cleaned',
  browser.allActorsNonStaff && browser.allCleanupVerified);
check('The correction run is separately recorded as six passed and exit zero',
  browser.runs.at(-1).total === 6 && browser.runs.at(-1).passed === 6 && browser.runs.at(-1).execution.exitCode === 0);
const basis = read('evidence/browser/allocation-correction-01/run-basis.json');
const sourceChecks = Object.entries(basis.sha256).filter(([file]) => file.startsWith('shared/')
  || file.startsWith('tests/') || file.startsWith('../src/frontend/')).map(([file, expected]) => ({
    file, matches: crypto.createHash('sha256').update(fs.readFileSync(path.resolve(sqeDir, file))).digest('hex') === expected
  }));
check('Current tests, fixtures and three production source files match the correction-run hashes', sourceChecks.every(item => item.matches));
result.sourceChecks = sourceChecks;
const comparison = read('evidence/accessibility/comparison/findings.json');
check('No new accessibility rule groups on either screen', Object.values(comparison.screens).every(screen => !screen.new.length));
const image = comparison.screens.completion.beforeFindings.find(item => item.id === 'image-alt');
check('Both tools detect the baseline image issue and neither retains it after improvement',
  image.tools.includes('axe') && image.tools.includes('lighthouse')
  && !comparison.screens.completion.afterFindings.some(item => item.id === 'image-alt'));
const passive = read('evidence/security/passive-02-v3/summary.json');
check('Passive queue zero, safe mode, no active scan/spider, both workflow POSTs observed',
  passive.mode.mode === 'safe' && Number(passive.passiveQueue.recordsToScan) === 0
  && !passive.activeScans.scans.length && !passive.spiderScans.scans.length
  && passive.allocationPosts.length && passive.completionPosts.length);
const csrf = read('evidence/security/csrf-control.json');
check('Missing/invalid CSRF denied, state unchanged, scenario cleaned', csrf.checks.length === 2
  && csrf.checks.every(item => item.status === 403) && csrf.unchanged && csrf.cleanup.remaining === 0);
const packages = read('evidence/dependencies/checked-versus-running.json');
check('All 177 audited backend entries match the running packages', packages.auditedEntries === 177 && !packages.differences.length);
for (const label of ['frontend-typecheck-v2', 'frontend-biome-final', 'team-script-syntax', 'team-python-syntax']) {
  check(`${label} execution exited zero`, read(`evidence/checks/${label}.metadata.json`).exitCode === 0);
}
const inventoryText = fs.readFileSync(path.join(sqeDir, 'evidence/checks/scenario-inventory-final.stdout.txt'), 'utf8');
const inventory = JSON.parse(inventoryText.split(/\r?\n/).find(line => line.startsWith('SQE_JSON=')).slice(9));
check('Only three intended demonstration orders/parts remain', inventory.orders.length === 3
  && inventory.parts.length === 3 && inventory.orders.map(order => order.pk).sort().join(',') === '1,2,3');
for (const url of [`${baseURL}/web/login`, `${apiURL}/api/`]) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  check(`Local service responds HTTP 200: ${url}`, response.status === 200);
  await response.arrayBuffer();
}
console.log(JSON.stringify(result, null, 2));
