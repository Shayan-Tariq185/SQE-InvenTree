// Build an explicitly labelled integration draft from recorded evidence on the fetched branches.
// This reads Git objects and creates report files; it does not merge, commit, fetch or push.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const sqe = fileURLToPath(new URL('../', import.meta.url));
const root = path.resolve(sqe, '..');
const submission = process.argv.includes('--submission');
const details = JSON.parse(fs.readFileSync(path.join(sqe, 'docs/submission-details.json'), 'utf8'));
const refs = { main: 'origin/main', m1: '8d1718ae71c4d3e8999513bb1458065db74342f7', m2: '41b0c4e66d5c32510cb1e48869d81b206f1f4b6e' };
const heads = Object.fromEntries(Object.entries(refs).map(([key, ref]) => [key,
  execFileSync('git', ['rev-parse', ref], { cwd: root, encoding: 'utf8' }).trim()]));
const sourceHashes = {};
function source(member, file) {
  const text = ['m3', 'integration'].includes(member) ? fs.readFileSync(path.join(root, file), 'utf8')
    : execFileSync('git', ['show', `${heads[member]}:${file}`], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  sourceHashes[`${member}:${file}`] = crypto.createHash('sha256').update(text).digest('hex');
  return text;
}
const json = (member, file) => JSON.parse(source(member, file).replace(/^\uFEFF/,''));
const historicalSonar = json('integration','sqe/evidence/member1/sonar-public-01/summary.json');
const successfulCi = json('integration','sqe/evidence/ci/pr15-success-attempt-02/run.json');
const successfulJobs = json('integration','sqe/evidence/ci/pr15-success-attempt-02/jobs.json');
if(successfulCi.conclusion!=='success'||['Real team verification','Sonar analysis and enforced quality gate','Required SQE gate'].some(name=>!successfulJobs.jobs.some(job=>job.name===name&&job.conclusion==='success')))throw Error('Actual successful PR CI evidence is required for the completion report');
const currentRevision = execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const m3 = json('m3', 'sqe/evidence/verification/member3-final/summary.json');
const accessibility = json('m3', 'sqe/evidence/accessibility/comparison/findings.json');
const zap = json('m3', 'sqe/evidence/security/passive-02-v3/summary.json');
const csrf = json('m3', 'sqe/evidence/security/csrf-control.json');
const dependencyVersions = json('m3', 'sqe/evidence/dependencies/checked-versus-running.json');
const m1UnitExecution = json('integration', 'sqe/evidence/member1/m1-final-07/execution.json');
const m1UnitLog = source('integration', 'sqe/evidence/member1/m1-final-07/execution.log');
const m1UnitCount = Number(m1UnitLog.match(/(\d+) passed,/)?.[1]);
const m1Coverage = json('integration', 'sqe/evidence/member1/m1-final-07/scoped-coverage.json');
const cosmic = json('integration', 'sqe/evidence/member1/m1-cosmic-01/execute/summary.json');
const survivorRetest = json('integration', 'sqe/evidence/member1/m1-survivors-retest-01/summary.json');
const fullMutationResults = json('integration', 'sqe/evidence/member1/m1-mutation-final-01/reviewed-results.json');
const survivorReviewText = source('integration', 'sqe/docs/member1-mutation-review.md');
const findingRegister = json('integration', 'sqe/docs/observed-findings-register.json');
const density = json('integration', 'sqe/evidence/checks/scoped-density-01.stdout.txt');
const teamRun = 'team-final-03';
const teamAuditFile = `sqe/evidence/browser/${teamRun}/team-audit.json`;
const teamAudit = fs.existsSync(path.join(root, teamAuditFile)) ? json('integration', teamAuditFile) : null;
const priorTeamAudit = json('integration', 'sqe/evidence/browser/team-final-02/team-audit.json');
const m1InitialMutation = json('integration', 'sqe/evidence/member1/m1-mutation-initial-01/reviewed-summary.json');
const m1FinalMutation = fs.existsSync(path.join(root, 'sqe/evidence/member1/m1-mutation-final-01/reviewed-summary.json'))
  ? json('integration', 'sqe/evidence/member1/m1-mutation-final-01/reviewed-summary.json') : null;
const m1BrowserDevelopment = json('integration', 'sqe/evidence/browser/m1-preparation-01/results.json');
const m1Latest = json('integration', 'sqe/evidence/verification/member1-latest-01/summary.json');
source('integration', 'sqe/evidence/member1/sonar-screenshots-20261129/README.md');
const api = json('integration', 'sqe/evidence/member2/team-api-final-01/regression.json');
const apiAudit = json('m2', 'sqe/evidence/member2/m2-final-01/regression-audit.json');
const m2Browser = json('m2', 'sqe/evidence/browser/m2-ui-final-01/results.json');
const m2BrowserAudit = json('m2', 'sqe/evidence/browser/m2-ui-final-01/browser-audit.json');
const recovery = json('m2', 'sqe/evidence/member2/m2-final-01/recovery-02.json');
const performanceAudit = json('m2', 'sqe/evidence/member2/m2-final-01/performance-audit.json');
const m2Review = source('m2', 'sqe/docs/member2/m2-final-review.md');
const m1Workflow = source('m1', '.github/workflows/quality-gate.yml');
const m1Specifications = source('m1', 'docs/m1/06_browser_use_cases.md');
source('m1', 'docs/m1/02_sonar_and_complexity.md');
source('m1', 'docs/m1/03_unit_tests_mcc_mcdc.md');
source('m1', 'docs/m1/04_mutation.md');
source('m1', 'docs/m1/05_ci_quality_gates.md');
const output = path.join(root, 'output', 'report-final-evidence');
fs.mkdirSync(output, { recursive: true });
const label = new Date().toISOString().replace(/[:.]/g, '-');
const stem = submission ? details.submissionStem : `${details.submissionStem}_DRAFT_${label}`;
const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const p = text => `<p>${escape(text)}</p>`;
const ul = items => `<ul>${items.map(item => `<li>${escape(item)}</li>`).join('')}</ul>`;
const table = (headers, rows) => {
  const first = headers[0];
  let widths = headers.length === 2 ? [30,70] : headers.length === 3 ? [25,35,40] : headers.map(() => 100/headers.length);
  if (first === 'Member') widths = headers[1] === 'Use case' ? [14,32,54] : [16,34,50];
  if (first === 'Student') widths = [49,26,25];
  if (first === 'Role') widths = [16,38,46];
  if (first === 'Area') widths = [18,39,43];
  if (first === 'Activity') widths = [23,33,44];
  if (first === 'Execution') widths = [34,20,46];
  if (first === 'Requirement / area') widths = [26,38,36];
  if (first === 'Observed configuration') widths = [36,27,37];
  if (first === 'Reference') widths = [20,80];
  if (first === 'ID' || first === 'Rule') widths = [14,86];
  if (first === 'Tool') widths = [50,50];
  if (first === 'Function') widths = [58,21,21];
  if (first === 'Mutant') widths = [10,29,40,21];
  if (first === 'Analytical category') widths = [62,16,22];
  if (first === 'Recorded final regression') widths = [65,35];
  if (first === 'Risk') widths = headers.length === 2 ? [12,88] : [8,32,5,5,10,40];
  if (first === 'M3 area') widths = [36,7,10,7,18,22];
  if (first === 'Impact / likelihood') widths = [30,14,14,14,14,14];
  if (first === 'Run') widths = [6,6,18,17,16,20,17];
  if (first === 'Finding') widths = [24,25,39,12];
  if (first.startsWith('Originally')) widths = [23,35,27,15];
  const keep = first === 'Impact / likelihood' || first.startsWith('Originally') ? ' style="break-inside:avoid"' : '';
  return `<table${keep}><colgroup>${widths.map(width => `<col style="width:${width}%">`).join('')}</colgroup><thead><tr>${headers.map(h => `<th>${escape(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
};
const code = text => `<pre>${escape(text)}</pre>`;
const evidence = (member, file, description) => {
  if (member === 'integration') {
    try {
      const committed = execFileSync('git',['show',`HEAD:${file}`],{cwd:root,maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']});
      const local = fs.readFileSync(path.join(root,file));
      const same = committed.equals(local) || (!local.includes(0) && committed.toString('utf8').replace(/\r\n/g,'\n') === local.toString('utf8').replace(/\r\n/g,'\n'));
      if(same){const revision=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();return `<p class="evidence">${escape(description)}: <a href="${details.repository}/blob/${revision}/${escape(file)}">${escape(file)}</a></p>`;}
    } catch { /* Newly authored evidence has no committed permalink yet. */ }
    return `<p class="evidence">${escape(description)} (local uncommitted integration evidence): <a href="../../${escape(file)}">${escape(file)}</a></p>`;
  }
  const revision = member === 'm3' ? '61832b2f0' : heads[member];
  const url = `${details.repository}/blob/${revision}/${file}`;
  return `<p class="evidence">${escape(description)}: <a href="${escape(url)}">${escape(file)}</a></p>`;
};
const sections = [];
function section(id, title, body) { sections.push({ id, title, body }); }
// Include complete specifications in the PDF; repository links alone are insufficient.
function specification(file) {
  const lines = source('integration', file).split(/\r?\n/);
  const blocks = [];
  let paragraph = [];
  const flush = () => { if (paragraph.length) blocks.push(p(paragraph.join(' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '').replace(/`/g, ''))); paragraph = []; };
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index].trim();
    if (!line) { flush(); continue; }
    if (line.startsWith('|')) {
      flush();
      const rows = [];
      while (index < lines.length && lines[index].trim().startsWith('|')) {
        const cells = lines[index].trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim());
        if (!cells.every(cell => /^:?-+:?$/.test(cell))) rows.push(cells);
        index++;
      }
      index--;
      blocks.push(table(rows.shift(), rows));
    } else if (/^#{1,6}\s/.test(line)) {
      flush(); blocks.push(`<h3>${escape(line.replace(/^#{1,6}\s/, ''))}</h3>`);
    } else paragraph.push(line);
  }
  flush();
  return blocks.join('');
}

section('decision', 'Evidence status and completion decision',
  p('HOLD for production release because measured performance limits and significant accessibility barriers remain. Partner PRs 10 and 11 are merged in main revision 41baed1e2. Integration PR 15 published baseline-defect commit 0e8457a63; real GitHub run 46268597231 caught the null-part regression (50 passed, one failed, 12 subtests passed). User-supplied screenshots show the required SQE gate blocking merge after Ahmad approved. The user made the repository public to enable enforcement. Fix commit 3ba34ef0c restores the verified guard without changing tests. Run 46273425914 now passes real verification, Sonar analysis and Required SQE gate after a failed-job retry; API snapshots retain both attempts. Its duplicate feature-push export failed because the branch parameter was omitted; the exporter was corrected and duplicate feature-push execution removed. A new PR run on 06a087aec remains separately observable. Human estimates (25/15/15 hours), three real issue records and an executed official SonarPython function comparison are now retained. New AI-assisted integration execution is attributed to Shayan rather than relabelled as Mahrukh\'s personal execution.') +
  p(`Package source revision at report generation: ${currentRevision}. Verified fix CI: ${successfulCi.html_url}, attempt ${successfulCi.run_attempt}, conclusion ${successfulCi.conclusion}. The final report describes observed results and limitations; a release HOLD is not a claim that all assignment evidence is complete.`) +
  p(`The report distinguishes implementation, execution, passed checks and missed targets. M3 has thirteen historical latest passing case results across two runs. M2 has ninety fresh API passes, seven explained offline-only skips and ten historical browser passes. ${teamAudit ? `The current-source combined run ${teamRun} records ${teamAudit.passedCases}/${teamAudit.total} passing cases; its acceptance audit ${teamAudit.passed ? 'passes' : 'fails'}. This is a tested working source identified by hashes, not a final merged commit.` : 'The combined current-source browser run is still pending; no complete passing result is claimed.'}`) +
  table(['Area', 'Evidence reviewed', 'Current conclusion'], [
    ['Member 1 integration', `${m1UnitCount} passing pytest tests; measured scoped coverage; complete custom mutation and scoped Cosmic Ray; supplied Sonar screenshots; browser execution`, 'Local results verified; final browser regression and external gate enforcement assessed separately'],
    ['Member 2', 'Raw API JSON/audit, browser JSON/audit, recovery records and four k6 runs', 'Recorded functional results available; performance limits missed'],
    ['Member 3', 'Browser reports, accessibility comparisons, role/CSRF/cookie/ZAP evidence and audits', 'Assigned checks completed within stated scope; remaining findings retained'],
    ['Team integration', 'Fetched branch heads; source/configuration review', 'Local combined run passed; passing PR gate and authentic protection evidence recorded; final publication and packaging assessed separately']
  ]));

section('scope', 'System scope and source provenance',
  p('The system under test is InvenTree, an open-source web-based inventory management information system. The chosen module is Sales Orders. The connected workflows are allocating stock to a pending shipment and completing that same shipment. Shipment completion consumes the allocation established by the first workflow.') +
  p('The original assignment is authoritative; the team guide proposes ownership. Upstream: https://github.com/inventree/InvenTree. Licence: MIT. Baseline: 7933454b8916574c4bda2c1323dfe0b8f6fccb5b. The original source history and attribution are retained. Student contributions are identified by subsequent commits and PRs.') +
  table(['Reference', 'Inspected revision'], Object.entries(heads).map(([name, sha]) => [name, sha])) +
  p('These are inspected branch revisions, not a final combined tested commit. The M3 historical browser runs record source hashes because the local improvement was uncommitted when originally executed. Its later contribution commit was 61832b2f0 and PR #5 was merged into main. Registration in the section sheet and final examiner access still need human confirmation.') +
  evidence('m3', 'sqe/README.md', 'Baseline and environment record'));

section('ownership', 'Team ownership and environment',
  table(['Member', 'Student', 'Owned area'], details.members.map(m => [m.role, `${m.name} ${m.rollNumber}`, m.role === 'Member 1' ? 'Static analysis, unit coverage, MCC/MC/DC, mutation, CI and two use cases' : m.role === 'Member 2' ? 'OpenAPI, generated data, API/integration, performance, recovery and two use cases' : 'Shared browser setup, two use cases, keyboard/accessibility, security, audits and report integration'])) +
  p('Test management is shared. Member 3 leads risk/monitoring and report completion, Member 1 leads repository/ZIP and quality-gate work, and Member 2 leads API basis/data. Every member must commit and understand their own work and be prepared to explain the complete submission.') +
  p('The local environment uses the real Django application, PostgreSQL and a background worker in a dedicated Docker Compose project. Vite serves React on localhost:5173; the API is localhost:8000. Source is read-only in the app container; writable data uses dedicated volumes. Synthetic records and local accounts are used throughout.') +
  table(['Tool', 'Recorded version'], [['Node / Yarn', '26.13.1 / 1.22.22'], ['Playwright / Chromium', '1.62.1 / 151.0.7922.34'], ['Lighthouse / axe-core', '13.0.1 / 4.11.4'], ['Python / Django / PostgreSQL', '3.14.10 / 5.2.19 / 17.12'], ['ZAP / pip-audit', '2.17.0 / 2.10.1']]) +
  p('These versions describe the recorded M3 environment. M1 and M2 execution versions and host details must remain associated with their own source reports; results are not silently presented as one identical runtime.') +
  evidence('m3', 'sqe/docs/run-instructions.md', 'Reproduction commands') + evidence('m3', 'sqe/docs/tool-versions.md', 'Versions and image identities'));

section('basis', 'Requirements business rules and shared records',
  table(['ID', 'Expected behaviour'], [
    ['FR01', 'Display selected order line and available stock'], ['FR02', 'Create a valid allocation associated with the pending shipment'],
    ['FR03', 'Reject zero quantity without saved changes'], ['FR04', 'Reject excess available stock and permit correction'],
    ['FR05', 'Reserve stock without reducing physical quantity'], ['FR06', 'Complete a checked nonempty shipment and persist correct date/stock/line state'],
    ['FR07', 'Reject an empty shipment'], ['FR08', 'With checking required, reject unchecked shipment and permit correction'],
    ['FR09', 'Allow operator writes; allow reviewer reads and deny writes'], ['FR10', 'Support keyboard focus and submission'],
    ['FR11', 'Create a pending shipment with an order-unique required reference and optional metadata'], ['FR12', 'Record, reverse and repeat authorized pending-shipment checking without moving stock']]) +
  table(['Rule', 'Business constraint'], [['BR01', 'Allocation quantity > 0 and <= unallocated stock'], ['BR02', 'Supplied shipment belongs to the order and remains pending'], ['BR03', 'Shipment contains allocations and satisfies configured check-required condition'], ['BR04', 'Completion moves a pending shipment to sent; already-sent completion is rejected']]) +
  p('The ten-unit example reserves four without reducing physical stock. Completion leaves six in storage and assigns four to the customer. The partial shipment may create a separate shipped stock row; the original allocation ID can then refer to that shipped row. Assertions check totals and relationships rather than assuming every change remains in the original row.') +
  p('Shipment checking is explicitly required in the SQE environment, and automatic default-shipment creation is disabled. Completion is asynchronous; accepting its HTTP request is not proof that the background task finished. The browser tests wait for completed UI state and read the saved postconditions.') +
  p('M1 uses BR/RSK identifiers with different meanings from the shared M3 register. The explicit crosswalk maps their meanings to the canonical integration register; numerical IDs are not treated as identical definitions.') +
  evidence('integration', 'sqe/docs/team-traceability-crosswalk.md', 'Semantic crosswalk and actual eight-function source mapping') +
  evidence('m3', 'sqe/docs/test-basis.md', 'Requirements and justified assumptions'));

const risks = [
  ['P01','Incorrect invalid/excess allocation',4,5,'20','Zero/excess/boundary tests; deeper unit/API coverage'],
  ['P02','Wrong or repeated shipped quantity',4,5,'20','Stock/line/allocation conservation; repeated requests'],
  ['P03','Empty or unchecked shipment sent',3,4,'12','Exceptions and checking correction'],
  ['P04','Read-only reviewer writes data',4,5,'20','Two-role allowed/denied state checks'],
  ['P05','Keyboard/accessibility barrier',4,4,'16','Focus assertions; full axe/Lighthouse; verified fix'],
  ['P06','Session or transport exposure',3,5,'15','Passive proxy; cookies; source/configuration controls'],
  ['P07','Applicable vulnerable dependency',3,4,'12','Exact-version audits and applicability triage'],
  ['P08','Background processing/load/failure inconsistency',3,4,'12','Bounded completion; k6 and recovery'],
  ['J01','Shared data makes tests unreliable',4,4,'16','Unique scenarios and scoped cleanup'],
  ['J02','Incomplete evidence or individual understanding',3,5,'15','Raw reports; honest limits; AI record and viva']
];
section('plan', 'Test plan risk register and estimates',
  p('The approach prioritises inventory integrity, unauthorized writes and accessibility barriers. Entry requires a runnable pinned environment, verified workflow behaviour and isolated seed/reset. Suspend affected checks if the app is unavailable, data cannot be isolated or credentials appear in public artifacts. Resume after the condition is corrected and the relevant baseline succeeds.') +
  table(['Risk','Description','L','I','Score','Test depth'], risks) +
  p('Likelihood and impact each range from one to five. Score = likelihood x impact; 15-25 high, 8-14 medium, 1-7 low. Scores are planning judgements, not observed defect probabilities.') +
  table(['Impact / likelihood','1','2','3','4','5'], [5,4,3,2,1].map(i => [i,...[1,2,3,4,5].map(l => `${i*l}${risks.filter(r=>r[2]===l&&r[3]===i).map(r=>' '+r[0]).join('')}`)])) +
  p('PERT = (optimistic + 4 x likely + pessimistic) / 6. M3 estimates are retained below. Shayan supplied retrospective hands-on estimates: Shayan 25 hours, Mahrukh 15 hours and Ahmad 15 hours, total 55. These are not measured timesheets. Assistant runtime and test duration are separate. Per-area actual hours were not supplied; Shayan also performed integration, so direct variance against only M3 PERT would mix scopes. The unverified original M1 actual-hours column is withdrawn.') +
  table(['M3 area','O','Likely','P','PERT hours','Actual'], [['Setup and fixtures',2,4,8,'4.33','Not supplied'],['Use cases and automation',3,6,12,'6.50','Not supplied'],['Accessibility and fix',2,4,8,'4.33','Not supplied'],['Roles ZAP and audit',2,5,10,'5.33','Not supplied'],['Report integration viva',2,4,7,'4.17','Not supplied']]) +
  p('Observed schedule: M3 execution on 21 November; M2 final browser evidence dated 28 November; integration review on 29 November. Earlier weekly histories are not invented. Control actions and the remaining deadline risks are recorded in the completion section.') +
  evidence('m3', 'sqe/docs/risks-and-plan.md', 'Initial plan and residual risks'));

section('m1', 'Static analysis unit coverage and mutation review',
  p(`Original M1 implementation was inspected, then independently executed during integration. The submitted 30-test run had one failure; expanded testing exposed a genuine null-part AttributeError. The small validator fix and stronger persisted-state assertions now pass ${m1UnitCount}/${m1UnitCount} tests (exit ${m1UnitExecution.exitCode}). These integration runs are attributed to Shayan with AI assistance, not to Mahrukh's personal execution.`) +
  p('Owner-supplied Sonar screenshots show automatic analysis of main revision 7f6680ca: Sonar way Passed, two unexplained warnings, 246k lines of code, 58 security issues (E), 196 reliability issues (E), 167 maintainability issues (A), 6.0% duplication and 26 dependency risks (C). Categories may overlap. Coverage explicitly says unavailable. The scan includes repository files outside the selected deep-testing scope; it is not the supplied scoped scanner configuration or proof of CI enforcement.') +
  table(['Static metric','Observed evidence','Meaning and limitation'], [
    ['Complexity','Selected shipment-readiness hand CFG: 15 nodes, 19 edges, V(G)=6; official SonarPython 4.20.0.16410 ComplexityVisitor = 6','Exact extracted source measured by the official analyzer; hand and tool agree; offline component version differs from unverified Cloud engine version'],
    ['Duplication','Dashboard 6.0% on 355k lines','Repeated code can increase maintenance effort; this is not a bug percentage'],
    ['Maintainability / smells','167 maintainability issues, rating A','Potential maintenance problems; screenshot does not establish a separate classic code-smell count'],
    ['Reliability / bugs','196 reliability issues, rating E','Static candidates needing review, not 196 reproduced workflow bugs'],
    ['Security / vulnerabilities','58 security issues, rating E','Static candidates needing applicability review, not 58 confirmed exploitable vulnerabilities'],
    ['Coverage','Unavailable in automatic dashboard; separately measured eight-function unit scope','Coverage.py measurements are not silently labelled imported Sonar coverage'],
    ['Technical debt','Historical main API sqale_index: 2,150 minutes (35 h 50 min)','Sonar estimated remediation effort, not measured team labour; analysis revision 7f6680ca'],
    ['Dependency risk','26 risks, rating C','Dashboard scope differs from the version-bound runtime/development dependency audits']
  ]) +
  p('The public API export identifies the historical automatic scan precisely: 27 November 2026, revision 7f6680caf787f1e1a0e65a9a5b4497aec132ab62. Its classic metrics are complexity 27,450; cognitive complexity 18,527; 196 code smells; 154 bugs; 58 vulnerabilities; 246,274 noncomment source lines; debt 2,150 minutes; maintainability A, reliability E and security E. These classic categories differ from the dashboard\'s software-quality categories and are not added together. They cover the older whole-repository analysis, not the new scoped PR scan. Coverage was absent, not zero.') +
  evidence('integration','sqe/evidence/member1/sonar-public-01/summary.json','Actual historical Sonar metrics from the public API') +
  p('The retained historical gate API result is OK and lists new-code conditions: reliability/security/maintainability A, coverage at least 80%, duplication at most 3%, and all new security hotspots reviewed. A passed new-code gate does not certify overall defect absence or whole-project coverage. The successful new PR CI gate is recorded independently. Anonymous PR-metric requests were unavailable and remain preserved as failed reads; the genuine authenticated CI artifact subsequently supplied the current PR measures in the final-evidence section.') +
  `<p class="evidence">Source for gate interpretation: <a href="https://docs.sonarsource.com/sonarqube-cloud/standards/managing-quality-gates/introduction-to-quality-gates">Sonar documentation: understanding quality gates</a>.</p>` +
  table(['Function','Statements','Branches'], m1Coverage.functions.map(f => [f.name,`${f.covered_lines}/${f.num_statements}`,`${f.covered_branches}/${f.num_branches}`])) +
  p(`Raw scoped totals: ${m1Coverage.totals.coveredLines}/${m1Coverage.totals.lines} statements (${m1Coverage.totals.statementsPercent.toFixed(2)}%) and ${m1Coverage.totals.coveredBranches}/${m1Coverage.totals.branches} branches (${m1Coverage.totals.branchesPercent.toFixed(2)}%). The sole remaining defense tests false truthiness of a required StockItem relationship: normal Django returns a truthy model or raises DoesNotExist. Its exact statement/arc is documented and bound to the reviewed source hash; no pragma or broad exclusion changes these raw measurements.`) +
  p('The full instrumented order/stock package XML has a different denominator: 3,557/14,689 statements (24.22%) and 151/2,406 branches (6.28%). The eight-function result is not whole-file coverage. The original M1 narrative proposed an additional 85% file floor; it was not substantiated and is not claimed as passed by the revised scoped gate. This plan deviation is explicit. Sonar coverage after import must be read from the actual scan and its source/exclusion scope.') +
  p('The selected hand CFG is now the smaller business-rule function SalesOrderShipment.check_can_complete(). Shayan supplied a drawing and corrected three labels after review. Nodes A-O number 15 and the 19 logical edges form one connected component: V(G)=19-15+2=6. Five binary decisions give an independent cross-check, 5+1=6. The graph splits the required-check AND not-checked expression and explicitly routes the three raises into their handler; it does not add a speculative try-entry exception edge or count the catch again. Implicit library exceptions are not expanded. The prior allocation-validator structured count of 15 belongs to a different function and convention. The official LGPL SonarPython 4.20.0.16410 ComplexityVisitor was executed against the exact extracted function and returned 6. Calibration returned straight-line 1, if-and 3 and catch-only 1. Thus the tool and hand counts agree. The retained Java harness, exact source, hashes, license manifest and stdout make this reproducible; it is an offline official-analyzer measurement, not a function metric exposed by the Cloud dashboard.') +
  `<figure style="break-before:page;break-after:page;text-align:center;margin:0"><h3>Human hand-drawn shipment-readiness CFG</h3><img alt="Shayan's corrected hand-drawn CFG for shipment readiness, nodes A to O, complexity six" style="display:block;max-width:100%;max-height:800px;margin:auto" src="data:image/jpeg;base64,${fs.readFileSync(path.join(root,'sqe/evidence/cfg/hand-drawn-02/original.jpeg')).toString('base64')}"><figcaption>Original photograph preserved unchanged. Human copy of disclosed AI-assisted reference, corrected and reviewed; official SonarPython comparison returns six.</figcaption></figure>` +
  evidence('integration','sqe/docs/member1-selected-cfg.md','Selected hand CFG method and calculation') + evidence('integration','sqe/evidence/cfg/hand-drawn-02/review.md','Corrected human photograph provenance and review') +
  p('Executed MCC and MC/DC use actual source decisions: serial present AND quantity differs from one, and requires checking AND shipment not checked. Both have all four feasible input rows and identified independence pairs. Shipment-presence/order mismatch has three feasible source-evaluation states because an absent shipment masks an undefined RHS. The original conceptual OR of three error categories is retained only as input-combination testing, not source-level MC/DC proof.') +
  table(['Mutation phase','Actual detected / valid','Result'], [
    ['Initial corrected submitted suite',`${m1InitialMutation.kills}/${m1InitialMutation.valid} = ${m1InitialMutation.score.toFixed(2)}%`,`${m1InitialMutation.counts.survived} survivors; original 80% target missed`],
    ['Final stronger suite',m1FinalMutation ? `${m1FinalMutation.kills}/${m1FinalMutation.valid} = ${m1FinalMutation.score.toFixed(2)}%` : 'Still executing',m1FinalMutation ? (m1FinalMutation.passed ? 'Reviewed gate passed' : 'Gate failed; retain findings') : 'No final score claimed']
  ]) +
  p('Four custom AST fault models change comparisons, Boolean guards, state writes and side-effect calls across eight actual functions. Each mutant runs real ORM tests in an isolated database; source files are never overwritten. Passing pre/post baselines, full stacks and distinct assertion/exception statuses are retained. Fault-induced program exceptions are classified separately from infrastructure failures; unknown failures block the gate. No equivalent-mutant exclusions are automatic. The execution-derived survivor review covers more than fifteen real initial survivors and links stronger tests or residual limitations.') +
  p(`Named-tool verification used Cosmic Ray ${cosmic.versions['cosmic-ray']} with pytest ${cosmic.versions.pytest}: ${cosmic.counts.killed}/${cosmic.selected} selected comparison mutants killed (${cosmic.score}%). Selection covered all boundary/equality/identity comparison mutants inside the eight declared functions and was fixed before execution. Independent baseline and restored-source tests passed; source bytes were restored. This is a scoped tool result, not a full-module mutation score, and its denominator is separate from the custom operators.`) +
  p(`A subsequent targeted retest killed ${survivorRetest.counts.killed}/3 previously surviving custom mutants: low-stock notification scheduling, locked stock refresh and locked line shipped-total refresh. Both surrounding baselines passed 51 tests. This does not replace the complete 62-mutant run with an invented fresh full-run score. Four custom survivors remain for explicit contextual review; none is removed from the denominator.`) +
  evidence('integration', 'sqe/evidence/member1/m1-cosmic-01/execute/summary.json', 'Cosmic Ray executed scope and result') + evidence('integration', 'sqe/evidence/member1/m1-survivors-retest-01/summary.json', 'Targeted survivor execution') +
  evidence('integration', 'sqe/docs/member1-coverage-review.md', 'Raw coverage and narrow defense') + evidence('integration', 'sqe/evidence/member1/m1-final-07/scoped-coverage.json', 'Actual scoped measurement') + evidence('integration', 'sqe/docs/member1-source-decisions.md', 'Actual CFG and condition mapping') + evidence('integration', 'sqe/docs/member1-mutation-review.md', 'Execution-derived survivor analysis') + evidence('integration', 'sqe/evidence/member1/m1-mutation-initial-01/reviewed-summary.json', 'Actual initial mutation result') + evidence('integration', 'sqe/evidence/member1/sonar-screenshots-20261129/README.md', 'Dashboard evidence and limitations'));

section('final-evidence', 'Verified final evidence and human records',
  p('Actual downloaded PR #15 artifacts preserve the passing fix-run evidence, independently of screenshots. PR run 46273425914 attempt 2 passed Sonar and Required SQE gate after the full real verification in attempt 1. Its GitHub test-merge revision is dc9d079be1df2809d35965a5c39b4ff14dc22d87, incorporating head 3ba34ef0c; these are different identifiers. The later head 06a087aec changes documentation and CI export handling, with no application or test changes relative to that verified source.') +
  table(['PR15 returned Sonar metric','Actual value','Interpretation'],[
    ['Cyclomatic / cognitive complexity','494 / 416','Returned PR/source-exclusion scope'],
    ['Duplicated lines / ncloc','2.2% / 2826','Returned scope, not all upstream code'],
    ['Classic smells / bugs / vulnerabilities','0 / 0 / 0','Returned scoped measures; no universal absence claim'],
    ['Coverage','33.5%','Returned overall scope; not the selected unit denominator'],
    ['Debt / ratings','0 minutes / A-A-A','Returned maintainability, reliability and security measures'],
    ['Gate / new-code coverage','OK / 100.0%','Actual new-code coverage condition >=80%; distinct from 33.5% overall']]) +
  evidence('integration','sqe/evidence/ci/actual-sonar-pr15-attempt2/ci-46273425914-2-sonar/summary.json','Actual downloaded Sonar artifact and metric scope') +
  evidence('integration','sqe/evidence/ci/actual-sonar-pr15-attempt2/ci-46273425914-2-sonar/quality-gate.json','Actual quality-gate response with all conditions') +
  p('The subsequent complete CI custom-mutation run independently executed all 62 mutants: 34 assertion kills plus 24 reviewed fault-induced program exceptions = 58/62 (93.55%), with four survivors and zero unresolved/invalid cases. This supersedes neither the retained local 55/62 result nor its raw status classification. The raw assertion-only summary remains intact; reviewed exceptions are separate and source-corroborated. Cosmic Ray remains a separate 13/13 comparison-mutant denominator. The genuine CI browser artifact independently records 33/33 passing cases.') +
  evidence('integration','sqe/evidence/ci-verification-pr15/member1/ci-46273425914-1-mutation/reviewed-summary.json','Fresh complete CI mutation result') +
  evidence('integration','sqe/evidence/ci-verification-pr15/browser/ci-46273425914-1-browser/team-audit.json','Actual CI browser inventory audit') +
  evidence('integration','sqe/evidence/member1/sonar-function-lgpl-01/README.md','Exact official analyzer reproduction commands and license') +
  evidence('integration','sqe/evidence/member1/sonar-function-lgpl-01/measurement.stdout.txt','Executed function complexity and calibration output') +
  p('Authenticated GitHub configuration confirms Required SQE gate is required, one approving review is required, administrators are included, and force pushes/deletions are disabled. The baseline failed run, approval and disabled merge state are retained separately from the passing-after run. The duplicate feature-push exporter failure was a context lookup defect, not a failed application test; the exporter now uses explicit PR/branch context and rejects unavailable metrics.') +
  evidence('integration','sqe/evidence/ci/authenticated-controls-01/branch-protection.json','Actual authenticated branch-protection response') +
  table(['Human record','Confirmed value','Qualification'],[
    ['Shayan / Mahrukh / Ahmad hands-on hours','25 / 15 / 15; total 55','Retrospective estimates supplied by Shayan; not timesheets'],
    ['Class Google Sheet registration','Confirmed registered by Shayan','Original row and registration timestamp not independently inspected'],
    ['Weekly review periods','Weeks ending 22 and 29 November','Written retrospectively on 29 November from dated evidence'],
    ['Issue lifecycle','#16 and #17 open; #18 fixed on branch, open until merge','Major/P1; risks P05, P05 and P01/J01 respectively'],
    ['Reopened / closed','0 observed / 0 closed','Conventional rate undefined; no fabricated closure history']]) +
  p('The three human-created issues have reproducible steps, affected screens, expected/observed outcomes and exact evidence links. At the owner’s explicit request, AI-assisted technical details were appended while preserving the original reports and disclosing assistance. No new AI-generated issue was opened. Issue URLs: https://github.com/Shayan-Tariq185/SQE-InvenTree/issues/16 ; /issues/17 ; /issues/18.') +
  evidence('integration','sqe/evidence/defects/authorized-issue-updates-01/summary.json','Actual issue update receipts') +
  evidence('integration','sqe/docs/team-human-confirmations.json','Human estimates and registration attestation') +
  evidence('integration','sqe/docs/weekly-progress-reviews.md','Retrospective plan/progress/control and GQM reviews') +
  p('Two major accessibility defects have separate five-Whys chains in findings.md and the following fishbones. These are source-based analysis figures, not execution screenshots; unobserved historical review practices are not asserted.') +
  '<figure style="break-inside:avoid"><h3>M3-A02: accessible-name root causes</h3><img alt="Fishbone for unnamed controls" style="width:100%" src="data:image/png;base64,'+fs.readFileSync(path.join(root,'sqe/evidence/defects/fishbones-01/M3-A02.png')).toString('base64')+'"></figure>' +
  '<figure style="break-inside:avoid"><h3>M3-A03: tablist root causes</h3><img alt="Fishbone for invalid tablist children" style="width:100%" src="data:image/png;base64,'+fs.readFileSync(path.join(root,'sqe/evidence/defects/fishbones-01/M3-A03.png')).toString('base64')+'"></figure>');

section('api', 'API integration and generated test data',
  p('M2 inventories the selected allocation, reservation, shipment and related read/check operations and audits a workflow OpenAPI contract. A generator produces equivalence partitions and three-point boundary inputs. Companion demonstrations change two contract constraints and regenerate the inputs. The demonstration is labelled simulated contract evolution; it is not described as a changed live server contract.') +
  table(['Recorded final regression','Count'], [['Collected IDs', api.collected?.length ?? api.collected], ['Pass',api.counts.pass], ['Fail',api.counts.fail], ['Error',api.counts.error], ['Offline-only skips',api.counts.skip]]) +
  p('The seven skipped cases retain generator-only reasons and companion offline checks. They are not counted as live API passes. The regression audit records case ordering, cleanup receipts and remaining-state inspection. Full API-coverage criteria and requirement coverage must be evaluated from the endpoint/coverage mappings, not inferred from a pass count alone.') +
  p('Tests cover valid and invalid inputs, quantity limits, saved relationships, shipment checks, invalid transitions and repeated-operation behaviour. Responses and saved state are checked after success and rejection. Generated invalid partitions are exercised without disguising multiple unrelated invalid inputs as independent EP evidence.') +
  evidence('m2', 'sqe/docs/member2/endpoint-inventory.md', 'Endpoint inventory') + evidence('m2', 'sqe/docs/member2/openapi-audit.md', 'Contract audit') + evidence('integration', 'sqe/evidence/member2/team-api-final-01/regression.json', 'Fresh current-source API regression') + evidence('m2', 'sqe/evidence/member2/m2-final-01/regression-audit.json', 'Earlier regression audit') + evidence('m2', 'sqe/evidence/member2/m2-steps23/simulated/boundary-diff.json', 'Two-constraint regeneration demonstration'));

section('browser', 'Use cases shared fixtures and browser execution',
  p('A use case defines an actor, trigger, preconditions, main success flow, alternative success flows, exceptions and saved postconditions. The requirement is two per member, with at least two alternatives and two exceptions each. The integration replaces M1 duplicate goals with shipment creation and readiness checking, producing six distinct supporting goals across the two selected workflows. Every flow owns independent synthetic records and is counted once.') +
  table(['Member','Use case','Flows / evidence'], [['M3','Create stock reservation for a pending shipment','Main 4; alternatives 2 and all 10; exceptions 0 and 11 corrected to 4'],['M3','Complete the same shipment','Main keyboard; alternatives metadata/all stock; exceptions empty and unchecked corrected'],['M2','Revise a reservation before dispatch','Main 4 to 3; alternatives 6 and 2.5; exceptions 0 and 11'],['M2','Maintain pending shipment details','Main reference; alternatives tracking/link; exceptions empty reference/malformed link'],['M1 integration','Create a pending shipment','Main unique reference; alternatives carrier metadata/keyboard HTTPS link; exceptions duplicate/blank reference'],['M1 integration','Record readiness verification','Main check; alternatives after allocation/uncheck and recheck; exceptions reviewer denied/completed UI guard']]) +
  p('The shared Playwright fixtures prepare a real allauth session, verify the actor is not staff or superuser, create a cryptographically named synthetic scenario, attach UI and saved-state evidence and remove only that scenario in finally. A separate seed identity establishes data; it is excluded from role decisions. Tests use the real application and no mocked business responses.') +
  table(['Execution','Passed / collected','Interpretation'], m3.runs.map(run => [run.run,`${run.passed}/${run.total}`,run.execution.exitCode === 0 ? 'Affected correction run; exit zero' : 'Earlier failures retained']).concat([['M3 latest consolidated',`${m3.passed}/${m3.total}`,'Latest unique-case results across the two explicit runs'],['M2 m2-ui-final-01',`${m2Browser.stats.expected}/10`,'One fresh M2 run; no failures or skips'],['M1 m1-preparation-01',`${m1BrowserDevelopment.stats.expected}/10`,'Reviewer exception timed out on an unusable form; original failure retained'],['M1 latest consolidated',`${m1Latest.passed}/${m1Latest.total}`,'Nine original passes plus targeted correction after the permission UI fix; not a clean ten-test run'],[`Integrated ${teamRun}`,teamAudit ? `${teamAudit.passedCases}/${teamAudit.total}` : 'Pending',teamAudit ? `Acceptance audit ${teamAudit.passed ? 'passed' : 'failed'}; current source hashes retained; not a merged-revision claim` : 'No complete result claimed']])) +
  p('M2 adds saved reference/link fields and a bounded scenario-timeout override; these were integrated without changing defaults. The new M1 acceptance suite lives under sqe/tests/member1 and uses the same shared fixtures. Its reviewer case exposed Check/Uncheck actions without edit permission; those actions now apply the existing canEdit guard. The corrected case verifies unavailable actions, actual valid-session PATCH rejection with 403 and unchanged saved state. All ten selected M1 cases have non-staff actors and zero-owned-record cleanup. Legacy M1 browser files remain historical, outside the acceptance runner.') +
  evidence('m3', 'sqe/shared/fixtures.ts', 'Shared fixture implementation') + evidence('m3', 'sqe/evidence/verification/member3-final/summary.json', 'M3 execution selection') + evidence('m2', 'sqe/evidence/browser/m2-ui-final-01/results.json', 'M2 browser execution') + evidence('integration', 'sqe/docs/member1-use-cases.md', 'Complete integration M1 specifications') + evidence('integration', 'sqe/evidence/verification/member1-latest-01/summary.json', 'M1 selected execution and preserved failure history'));

if (teamAudit) sections.find(section => section.id === 'browser').body += evidence('integration', teamAuditFile, 'Final combined acceptance and per-case role/cleanup results');
sections.find(section => section.id === 'browser').body +=
  table(['Execution','Passed / collected','Interpretation'], [
    ['Prior combined team-final-02',`${priorTeamAudit.passedCases}/${priorTeamAudit.total}`,'Failed partial-quantity input; all actors non-staff and all owned data cleaned; preserved as a failure'],
    ['quantity-replacement-01','0/1','Atomic fill alone still saved four after entering two; persisted-state assertion caught it'],
    ['quantity-fix-02','1/1','Same partial case passes after the stock-notification source guard; not substituted for a full-suite pass']
  ]) + evidence('integration', 'sqe/evidence/browser/team-final-02/team-audit.json', 'Preserved failed full run') +
  evidence('integration', 'sqe/evidence/browser/quantity-replacement-01/results.json', 'Saved-state reproduction') +
  evidence('integration', 'sqe/evidence/browser/quantity-fix-02/results.json', 'Targeted corrected outcome');

section('accessibility', 'Task keyboard and accessibility evaluation',
  p('The overstock test submits eleven against ten available, confirms HTTP 400 and an explanatory error, compares complete saved snapshots, corrects to four and verifies success. It asserts the submitted quantity to avoid falsely claiming rejection when the numeric control silently retains another value. The unchecked-shipment flow also verifies rejection, correction and completion.') +
  p('Both M3 main flows assert the observed Tab destinations and submit with Enter on Submit. Allocation covers location, stock, quantity, row removal, shipment, keep-open, Cancel and Submit. Completion covers date, clear-date, tracking, invoice, link, Cancel and Submit. These are real focus assertions, not a direct form-submission call.') +
  p('Authenticated Lighthouse runs cover accessibility, best practices and SEO on each task screen. Full axe scans use default enabled rules without exclusions or WCAG-tag restriction; additional full scans cover open dialogs. Incomplete/manual checks remain unverified. Some transient login notices alter node counts, which is disclosed rather than edited away.') +
  table(['Screen','Accessibility','Best practices','SEO','Full-page axe groups'], [['Allocation','78 to 78','100 to 100','83 to 83','9 to 9'],['Completion','78 to 84','100 to 100','75 to 83','7 to 6']]) +
  p('The improvement forwards an alt contract through ApiImage and DetailsImage to the shipment customer image. Actual images use customer identity; decorative fallbacks use empty alt. Both tools remove image-alt in the scanned fallback case. The real-image forwarding is source/type checked; no separate image-bearing scenario is claimed.') +
  p('Overlap is counted once per rule per screen: twenty-one combined groups before, twenty after, one resolved and none new. These are tool groups, not a count of confirmed issues or individual DOM nodes. Serious/critical axe-impact barriers remain, including unnamed controls and invalid tablist ownership. SEO checks do not justify exposing authenticated inventory data to indexing.') +
  evidence('m3', 'sqe/evidence/accessibility/comparison/findings.json', 'Paired deduplicated comparison') + evidence('m3', 'sqe/docs/findings.md', 'Element inventory and corrective actions'));

section('security', 'Defensive security controls and dependency audit',
  p('The attack surface includes the Sales Order line-items and shipment-detail pages, session endpoints, allocation creation/edit, shipment check/completion and related stock/order reads. The operator has Sales Orders write permissions and supporting read permissions. The reviewer has read access only. Both actors are non-staff/non-superuser.') +
  table(['Role','Action','Observed result'], [['Operator','Allocate stock','Allowed; visible and saved reservation'],['Operator','Complete checked nonempty shipment','Allowed; visible and saved shipment/stock state'],['Reviewer','Allocate stock','403 permission error; state unchanged'],['Reviewer','Complete valid checked nonempty shipment','403 permission error; state unchanged'],['Reviewer','Read order','Allowed; synthetic record visible'],['Reviewer','Read shipment','Allowed; synthetic record visible']]) +
  p('Reviewer denied writes use the browser authenticated session with a genuine CSRF header. Valid business preconditions isolate authorization from rule rejection. Separate operator checks with missing and invalid CSRF tokens both return 403 and leave state unchanged. Runtime/source corroboration covers DRF role/model permissions and session/CSRF middleware.') +
  p('Cookie observation confirms session HttpOnly. Secure is false in this local HTTP/debug deployment, and the server omits an explicit SameSite attribute while Chromium applies default Lax treatment. The JavaScript-readable CSRF cookie is expected by the client design; it is not the same as a non-HttpOnly session cookie. Django responses carry DENY/nosniff, while Vite frontend header gaps remain contextual hardening findings.') +
  p(`ZAP ${zap.version.version} records safe mode, queue ${zap.passiveQueue.recordsToScan}, no active/spider scans, ${zap.workflowMessages} distinct workflow messages and ${zap.relevantAlertInstances} relevant alert instances in ${zap.alertGroups.length} groups. Ordinary successful writes, rule rejections/corrections and reviewer denials were genuinely observed. Static development assets are outside the selected passive context. Alerts are triaged rather than equated with confirmed vulnerabilities.`) +
  p(`Frontend Yarn audit reported nine occurrences representing five unique advisories across four package/version pairs. pip-audit checked ${dependencyVersions.auditedEntries} locked backend entries, with zero running-version mismatches. Dependency paths, runtime/development scope and applicability are documented. The MariaDB match is not a demonstrated vulnerable PostgreSQL workflow; missing primary confirmation and unproven reachability remain open.`) +
  p('Relevant recommendations are deployment TLS, explicitly compatible cookie policy, frontend CSP/frame/nosniff hardening, permission-consistent UI actions and reviewed compatible dependency updates. No exploit or production security certification is claimed.') +
  evidence('m3', 'sqe/docs/security.md', 'Routes matrix controls source and alert triage') + evidence('m3', 'sqe/evidence/security/passive-02-v3/summary.json', 'Completed passive export') + evidence('m3', 'sqe/evidence/security/csrf-control.json', 'CSRF rejection and saved-state proof') + evidence('m3', 'sqe/docs/dependency-audit.md', 'Checked versions and advisory review'));

section('performance', 'Performance and controlled recovery',
  p('M2 records allocation workloads with one and five concurrent virtual users, two runs per workload, and more than sixty conservatively verified seconds at target load in each run. The original limits are p95 <= 500 ms and unexpected failures < 1%. Thresholds are preserved rather than relaxed after observing results.') +
  table(['Run','VUs','Measured target seconds','Requests per second','p95 ms','Unexpected failures','Against limits'], [['1',1,'71.747853','0.298566','2152.75','0/22 = 0%','p95 missed'],['2',5,'70.960278','0.265572','28516.08','5/20 = 25%','Both missed'],['3',1,'72.038388','0.228659','4572.37','0/17 = 0%','p95 missed'],['4',5,'69.016087','0.352945','18440.28','0/27 = 0%','p95 missed']]) +
  p('M2 audits target duration using monotonic VU-state observations because some wall-clock timestamps jump backwards. The shorter contiguous interpretation is retained. The failure denominator includes transport timeouts. The five run-2 transport failures each committed one correct reservation; they are not evidence of rollback. Raw metrics and saved-state audits preserve that distinction.') +
  p('The separate recovery artifact injects a dependency failure on the second stock lock while writes are in progress, captures the rejected response and unchanged persisted state, restores the dependency and retries. The recorded retry returns 201 and creates each intended reservation once. This controlled fault is distinct from a client timeout after a committed server write. Root cause of the observed slow environment/operation remains open; ordinary browser duration is not a load metric.') +
  evidence('m2', 'sqe/docs/member2/k6-evidence-audit.md', 'Duration/failure audit method') + evidence('m2', 'sqe/evidence/member2/m2-final-01/performance-03/results.json', 'Four-run results') + evidence('m2', 'sqe/evidence/member2/m2-final-01/performance-audit.json', 'Saved-state/performance audit') + evidence('m2', 'sqe/evidence/member2/m2-final-01/recovery-02.json', 'Controlled failure and retry'));

section('ci', 'Quality gates pull requests and integration gaps',
  p('The assignment requires Sonar, all team tests and mutation on every PR, with justified thresholds that block merge/deployment on failure. The table records defects in the submitted M1 branch. A replacement local workflow now invokes real unit/coverage/mutation/API/browser checks, validates all thirty flow IDs plus three access cases, waits for Sonar quality-gate status and requires both outcomes in an always-running aggregate gate. Its YAML/configuration audit is distinct from actual GitHub enforcement.') +
  table(['Observed configuration','Why it matters','Required correction'], [
    ['Coverage and mutation commands end with || true','Failures can be ignored','Propagate failure and assert justified thresholds'],
    ['API job prints or skips a pending path','No actual M2 suite invocation','Start the isolated stack and run the real suite at its actual sqe path'],
    ['Browser job only echoes a verification message','No browser tests execute','Install browser/tooling, run all members cases and upload genuine artifacts'],
    ['Sonar scan is conditional on token; aggregate gate omits sonar','Missing analysis can still permit later gate/deploy','Configure analysis and make its real quality-gate outcome required'],
    ['Deploy step is an echo','Does not establish a deployment blocked by gate','Implement or accurately label the demonstration and enforce dependencies'],
    ['Narrative fix/blocked-PR claims lack inspected run URLs/artifacts','A document cannot prove actual blocked merge','Provide PR/run/commit links and failing-before/passing-after evidence']
  ]) +
  p('The replacement removes failure bypasses and echo-only tests. The original 80% mutation threshold is retained, and the coverage defense is explicit and source-bound. PR 15 supplies actual failing-before evidence in run 46268597231. After public visibility enabled branch protection and Ahmad approved, the supplied screenshot shows failed required SQE gates still blocking merge. Fix commit 3ba34ef0c passes all real verification steps. Sonar initially failed configuration validation before scanning; after the owner configured it and retried only failed jobs, PR run 46273425914 attempt 2 passes verification, Sonar and the aggregate gate. Successful prior jobs and their artifacts were reused, not relabelled as rerun. The separate push run is being retried. The main-only ephemeral deployment remains unexecuted until a permitted main merge/run; it is not represented as a public deployment.') +
  evidence('integration','sqe/evidence/ci/pr15-success-attempt-02/jobs.json','Actual successful verification and Sonar job results') +
  evidence('integration','sqe/docs/ci-failure-observation-pr15.md','Actual failing-before and screenshot-observed merge block') +
  evidence('m1', '.github/workflows/quality-gate.yml', 'Submitted workflow retained for audit') + evidence('integration', '.github/workflows/quality-gate.yml', 'Prepared replacement workflow') + evidence('integration', 'sqe/docs/team-ci-integration.md', 'Exact required account-owner setup'));

section('findings', 'Findings root causes and defect management',
  table(['Finding','Severity / impact','Root cause and recommendation','Risk'], [['Partial quantity overwritten','Major/P1; two requested units can become four reserved','Repeated same-stock notifications reapply the required-quantity default; guard actual selection changes. Targeted regression passed; full regression separately recorded','P01'],['Image alternative text','Moderate; unnamed/decorative image noise','Alt contract missing in wrappers; fixed and verified by both tools','P05'],['Unnamed icon controls','Major; action purpose unclear','Tooltip does not supply an accessible name; add translated programmatic names','P05'],['Invalid tablist children','Major; ambiguous navigation structure','Divider/auxiliary button placed inside tablist; move auxiliary controls outside','P05'],['Performance target misses','High operational concern under recorded limits','Slow operation/environment not yet localized; profile and retest without changing historic targets','P08'],['CI suppression/stubs','High assurance gap','Failure propagation and real execution absent; implement and enforce actual checks','J02'],['Local transport/header observations','Contextual security hardening','HTTP/debug and separate Vite response boundary; verify hardened deployment','P06']]) +
  p('Partial-allocation reproduction distinguishes test interaction from product behavior: the first combined run retained four in the input; atomic fill then briefly established two but the saved result was four. Source review found the stock callback unconditionally reapplied a default on repeated same-item notifications. A stable selected-ID ref prevents that reapplication; the same targeted case then saved two. Exact callback/request event timing was not captured, so those low-level events are not invented. The complete new regression remains a separate result.') +
  evidence('integration', 'sqe/docs/integration-allocation-finding.md', 'Major quantity discrepancy: failing input, failing saved-state reproduction, source correction and targeted pass') +
  p('Five Whys for unnamed controls: the action has no announced purpose; it is icon-only; a visual tooltip supplies the description; the component contract permits no accessible name; compilation does not check the rendered accessibility tree. Human historical review decisions are unknown. Corrective action: label affected controls. Preventive action: shared component review and accessibility regression checks.') +
  p('Five Whys for invalid tablist children: required tab ownership fails; axe identifies the separator/auxiliary button; PanelGroup places them inside Tabs.List; visual grouping mixes actions with tabs; static typing does not validate the semantic tree. Corrective action: separate the structures. Preventive action: document tab ownership and retain keyboard/automated checks.') +
  table(['Fishbone contributor','Connection to observed barriers'], [['Component API','Permits icon actions without names'],['Presentation','Visual tooltip substituted for programmatic label'],['DOM structure','Auxiliary controls mixed with tab navigation'],['Verification','Compilation misses rendered semantic defects']]) +
  p(`Tool severity, project severity and priority are separate judgements. The following current-period Pareto view classifies ${findingRegister.findings.length} already documented local finding themes, once per finding ID across screens. It is not a count of confirmed GitHub tickets or raw tool alert instances. Three real GitHub issues (#16-18) are now triaged with evidence; the 17-theme analytical inventory is a separate denominator. Earlier weekly observations are reconstructed retrospectively from dated evidence.`) +
  (() => {
    const counts = new Map();
    for (const finding of findingRegister.findings) counts.set(finding.category, (counts.get(finding.category) ?? 0) + 1);
    let cumulative = 0;
    const rows = [...counts].sort((a, b) => b[1] - a[1]).map(([category, count]) => {
      cumulative += count;
      return [category, count, `${(100 * cumulative / findingRegister.findings.length).toFixed(2)}%`];
    });
    const chart = `<figure aria-label="Pareto bar chart of ${findingRegister.findings.length} documented local finding themes"><figcaption>Observed finding categories, 29 November 2026</figcaption>${rows.map(([category, count]) => `<div style="display:flex;align-items:center;gap:8pt;margin:5pt 0;font-size:9pt"><span style="width:43%">${escape(category)}</span><span style="width:${Number(count) * 4}%;height:10pt;background:#315b7e"></span><span>${count}</span></div>`).join('')}</figure>`;
    return chart + table(['Analytical category','Finding themes','Cumulative share'], rows);
  })() +
  p(`Component semantics dominate this deliberately scoped inventory (10/${findingRegister.findings.length} themes). This supports reviewing reusable accessible-name, landmark and table/tab contracts. The selection emphasizes browser accessibility, so it cannot establish the same proportion among all InvenTree defects. No reopen rate or unobserved weekly history is invented.`) +
  evidence('integration', 'sqe/docs/observed-findings-register.json', 'Explicit denominator, categories and source finding IDs') +
  evidence('m3', 'sqe/docs/findings.md', 'Element-level findings and two root-cause analyses') + evidence('integration', 'docs/defects/defects_and_root_causes.md', 'Corrected evidence status; unsupported issue IDs withdrawn') + evidence('integration', 'sqe/docs/member1-integration-findings.md', 'Actually reproduced integration findings'));

section('completion', 'Traceability monitoring and residual risks',
  table(['Requirement / area','Tests or assessment','Current status'], [['FR01-FR05 allocation','M3 five flows; M2 API/edit; M1 actual rule tests','Recorded browser results and fresh API/unit passes'],['FR06-FR08 completion','M3 five flows; M2 API/recovery; M1 exact-state tests','Recorded completion/recovery, fresh unit passes and complete 33-case browser pass'],['FR09 roles','AC01-AC06 across two non-staff roles','Six recorded decisions passed'],['FR10 / accessibility','Both keyboard main cases and paired scans','Keyboard and chosen fix verified; barriers remain'],['Generated data','M2 generator, consumed API data and two constraints','Artifacts available; seven offline-only skips disclosed'],['Performance','Four k6 runs vs original limits','Duration/count met; all p95 targets missed'],['Static/unit/mutation/CI','51 pytest tests, scoped raw coverage, custom mutation and Cosmic Ray','Local execution, blocked-before CI and passing-after PR verification/Sonar gate verified'],['Six use cases / team report','Six distinct goals with five flows each, shared runner','All 33 cases passed together; final publication/account evidence and packaging pending']]) +
  p(`GQM example: goal prevent inventory corruption; question whether requirements and rejection states are checked; metrics linked passing requirements and unchanged-state assertions. The observed backend discovered-defect density is ${density.numerator}/${density.denominator} declared physical source lines, or ${density.defects_per_kloc.toFixed(2)} defects/KLOC: one reproduced null-part model defect within the same eight-function scope. Definitions/decorators are included; blank/comment-only lines and function docstrings are excluded. This small selected-scope metric includes the locally fixed defect and is not residual or project-wide density. Raw counted lines and source hashes are retained. GitHub issues 16-18 are genuinely open at observation; no reopen events are recorded. Reopened/closed rate is undefined with zero closed issues, rather than an invented zero percent.`) +
  evidence('integration', 'sqe/evidence/checks/scoped-density-01.stdout.txt', 'Explicit observed numerator and measured source denominator') +
  evidence('integration', 'sqe/docs/team-monitoring-and-effort.md', 'Observed dated GQM checkpoints and explicit effort limitations') +
  table(['Originally proposed M3 criterion','Target','Recorded actual','Status'], [['Functional inventory outcomes','Every specified M3 flow passes with saved postconditions','10/10 latest flow results; correction history explicit','Met in recorded scope'],['Role protection','At least four allowed/denied decisions; unchanged denied state','Six decisions across two verified non-staff roles','Met in recorded scope'],['Chosen accessibility improvement','Both tools before/after; keyboard passes; no new serious/critical groups','Image-alt removed by both; keyboard passes; no new rule groups','Met for required improvement']]) +
  p('These are the preserved M3 criteria; the final team must reconcile its release criteria with the earlier M1 plan. They are not replacements for the separately recorded CI evidence or remaining operational findings or missed performance limits. The overall recommendation remains HOLD.') +
  table(['Risk','Residual condition'], risks.map(r => [r[0], ({P01:'Scoped unit/API checks and all 33 browser cases pass; partial-quantity fix verified',P02:'Exact saved totals and deterministic lock-boundary tests pass; real stress/concurrency assurance remains limited',P03:'Specified rejection/correction checks recorded',P04:'Covered role decisions pass; no universal object-authorization claim',P05:'Chosen fix verified; major/serious remaining barriers',P06:'Verified covered controls; local transport/header limits',P07:'Advisory applicability and compatible remediation remain open',P08:'All measured p95 limits missed; one load failure limit missed; recovery separately recorded',J01:'Selected cases have cleanup evidence; M2 reports twelve unproven-owner retained scenarios',J02:'Passing-after PR CI/Sonar and human records verified; final merge/current rerun and packaging separately observed'})[r[0]]])) +
  p('Actual control actions include establishing a pinned baseline, isolating data, correcting selectors/input handling, preparing real sessions, narrowing passive scope after interruption, reducing export pagination, redacting private values with provenance and escalating CI/source-evidence gaps to the owner. Weekly reports for unobserved weeks are not invented.') +
  evidence('m3', 'sqe/docs/traceability.md', 'M3 requirement/evidence mappings') + evidence('m2', 'sqe/docs/member2/m2-coverage.md', 'M2 coverage mappings'));

section('submission', 'AI disclosure reproduction and final submission actions',
  p('AI assistance substantially supported M3 implementation, debugging and documentation. The record identifies purposes, generated outputs, verification and corrections, with retained prompts. Each student remains responsible for personal review, actual effort and explaining the complete work. M1 and M2 records must be reconciled with their own verification and committed authorship; assistant execution is not relabelled as student manual work.') +
  p('Three old interrupted-run error contexts exposed generated local credentials. Unedited originals remain private; public derivatives are explicitly redacted with before/after hashes. Measured outcomes and test statuses were not changed. Installed dependencies, accounts, sessions, raw private ZAP history and .runtime must stay out of the public package.') +
  p('The following are repeat-run commands after completing the full setup/build/account instructions in sqe/docs/run-instructions.md. Keep the frontend terminal/process running while tests execute. Use a new run label each time; existing evidence directories cannot be overwritten.') +
  code(`From repository root:
docker compose -f sqe/compose.yml up -d

From src/frontend, keep running:
node ../../sqe/node_modules/yarn/bin/yarn.js run dev --host 127.0.0.1 --port 5173 --strictPort

From sqe, PowerShell:
$env:SQE_SCENARIO_TIMEOUT_MS='180000'
$env:M2_FORM_OPTIONS_TIMEOUT_MS='90000'
$runLabel='team-'+(Get-Date -Format 'yyyyMMdd-HHmmss')
node scripts/run-browser.mjs $runLabel --require-runtime-source
node scripts/verify-team-browser.mjs $runLabel
node node_modules/@playwright/test/cli.js show-report "evidence/browser/$runLabel/html"`) +
  p('The historical M3 summary validates thirteen M3 cases only. The new verify-team-browser.mjs gate requires all thirty flow IDs plus three access cases, verified non-staff roles, zero owned records after cleanup and no retry-masked failures. The shared runner now discovers all three members under sqe/tests. Other tool reports require their own documented commands.') +
  ul(['Names, section, retrospective effort estimates and owner-confirmed course registration are recorded; per-area actual hours were not supplied.', 'Preserve the successful PR CI/Sonar run and retain the separate failed push exporter outcome and corrected PR-only feature workflow; hand CFG and blocked-before evidence are recorded.', 'User reviews and performs Git merges/commits/pushes; retain exact final revision.', 'Retain the accepted 33-case run and verify final committed source identity; publish genuine CI/report evidence.', 'Recheck examiner access to the now-public repository and final evidence permalinks.', `Final filenames: ${details.submissionStem}.pdf and ${details.submissionStem}.zip.`, 'Include .git history in the ZIP; exclude private/generated runtime data and dependencies.', 'Validate links, inspect every PDF page and inspect the ZIP before submission.']) +
  evidence('m3', 'sqe/ai-use.md', 'M3 AI record') + evidence('m1', 'docs/m1/ai_use.md', 'M1 AI record') + evidence('m2', 'sqe/ai-use.md', 'M2 additions to the AI record') +
  p('Final conclusion: HOLD for production release because performance targets and significant accessibility barriers remain. Real application verification and the PR Sonar gate passed; the separate push retry and any main deployment are reported separately. The official function comparison, human estimates and actual issue lifecycle records are retained. Significant residual accessibility and performance findings remain open; the current PR rerun and any main deployment are reported only to their observed state. No test result, elapsed effort, CI run or historical progress is invented to fill missing material.'));

section('complete-specifications', 'Appendix: six complete use-case specifications',
  p('Specifications are reproduced from the reviewed repository documents. Each flow is independent; execution status comes from the run evidence, not from a written expected outcome.') +
  specification('sqe/docs/member1-use-cases.md') + specification('sqe/docs/member2/browser-use-cases.md') + specification('sqe/docs/use-cases.md'));

section('survivor-appendix', 'Appendix: initially surviving mutants and executed outcomes',
  p('The initial full inventory has twenty-five survivors. The following nineteen execution-derived examples exceed the required fifteen. Outcomes come from the complete reviewed final JSON and the explicitly separate three-mutant retest. A planned stronger test is not itself proof of a kill. All sixty-two remain in the full-run denominator.') +
  table(['Mutant','Initial survival reason','Stronger test / contextual review','Recorded outcome'],
    survivorReviewText.split(/\r?\n/).filter(line => /^\| MI-\d+ \|/.test(line)).map(line => {
      const cells = line.split('|').slice(1,-1).map(cell => cell.trim());
      const final = fullMutationResults.find(record => record.id === cells[0]);
      const outcome = survivorRetest.requestedIds.includes(cells[0])
        ? `Full run: ${final.classification}; later targeted assertion kill`
        : `Full run: ${final?.classification ?? 'unverified'}`;
      return [...cells, outcome];
    })) +
  p('The four residual custom survivors are MI-002, MI-045, MI-046 and MI-054. Redundant error diagnostics, PostgreSQL-populated bulk-create IDs and model-copy state can mask covered effects. These are contextual explanations requiring review, not formal universal equivalence proofs; no survivor is subtracted from the denominator. Full stacks, source snapshots and passing pre/post baselines remain in the ZIP.') +
  evidence('integration', 'sqe/evidence/member1/m1-mutation-final-01/reviewed-results.json', 'Per-mutant final classifications with unchanged raw statuses') + evidence('integration', 'sqe/docs/member1-mutation-review.md', 'Full survivor discussion and named-tool scope'));

function reportImage(file,caption,height=620){
 const bytes=fs.readFileSync(path.join(root,file));
 sourceHashes[`figure:${file}`]=crypto.createHash('sha256').update(bytes).digest('hex');
 const mime=/\.png$/i.test(file)?'image/png':'image/jpeg';
 return `<figure style="break-inside:avoid;margin:12pt 0"><img alt="${escape(caption)}" src="data:${mime};base64,${bytes.toString('base64')}" style="display:block;max-width:100%;max-height:${height}px;margin:auto"><figcaption class="small">${escape(caption)}</figcaption></figure>`;
}
const figurePage=body=>`<div style="break-before:page">${body}</div>`;
section('screenshots','Appendix: selected original screenshots and report captures',
 p('These figures are genuine retained outputs. Workflow images are decoded from the accepted team-final-03 Playwright attachments without pixel editing. Lighthouse figures are new viewport captures of the unchanged retained before-steady/after HTML reports, not new scans. The Sonar screenshots were supplied by Mahrukh. The original reports and image hashes remain in the repository. CI screenshots supplied in chat are described in the CI observation record; original local image files still need to be retained before they can be embedded.') +
 figurePage('<h3>Allocation workflow: visible success</h3>'+reportImage('sqe/evidence/report-figures/allocation-screen.png','UC-M3-01-M, team-final-03: Stock items allocated confirmation. Saved reservation quantity four and unchanged physical stock are independently asserted in the JSON attachments.')+evidence('integration','sqe/evidence/browser/team-final-03/results.json','Original workflow attachments and assertions')) +
 figurePage('<h3>Completion workflow: visible success</h3>'+reportImage('sqe/evidence/report-figures/completion-screen.png','UC-M3-02-M, team-final-03: completion of the same browser-created allocation. The test also verifies saved shipment, stock, line and allocation relationships.')+evidence('integration','sqe/evidence/report-figures/manifest.json','Screenshot extraction provenance')) +
 figurePage('<h3>Allocation Lighthouse: before and after</h3>'+reportImage('sqe/evidence/report-figures/before-steady-allocation-lighthouse.png','Before: accessibility 78, best practices 100, SEO 83.',285)+reportImage('sqe/evidence/report-figures/after-allocation-lighthouse.png','After: accessibility 78, best practices 100, SEO 83. The targeted image-alt improvement was on the completion screen; no allocation score increase is claimed.',285)) +
 figurePage('<h3>Completion Lighthouse: before and after</h3>'+reportImage('sqe/evidence/report-figures/before-steady-completion-lighthouse.png','Before: accessibility 78, best practices 100, SEO 75.',285)+reportImage('sqe/evidence/report-figures/after-completion-lighthouse.png','After: accessibility 84, best practices 100, SEO 83. Full axe groups reduced from seven to six; overlapping image-alt findings are counted once.',285)+evidence('integration','sqe/evidence/report-figures/lighthouse-figure-manifest.json','Retained report capture hashes and method')) +
 figurePage('<h3>Supplied Sonar dashboard: historical automatic analysis</h3>'+reportImage('sqe/evidence/member1/sonar-screenshots-20261129/WhatsApp Image 2026-11-29 at 10.43.04 AM.jpeg','Historical main 7f6680ca automatic scan: Sonar way Passed, coverage explicitly unavailable and two warnings. This is historical; the actual later PR CI artifact is reported in the final-evidence section.',520)+reportImage('sqe/evidence/member1/sonar-screenshots-20261129/WhatsApp Image 2026-11-29 at 10.43.14 AM.jpeg','Additional supplied dependency-risk panel: 26 risks, rating C; scope differs from our version-bound dependency audit.',140)) +
 figurePage('<h3>Supplied Sonar issue examples</h3>'+reportImage('sqe/evidence/member1/sonar-screenshots-20261129/WhatsApp Image 2026-11-29 at 10.43.44 AM (1).jpeg','Static security candidates flagged by Sonar; review applicability before treating them as exploitable workflow defects.',320)+reportImage('sqe/evidence/member1/sonar-screenshots-20261129/WhatsApp Image 2026-11-29 at 10.43.59 AM.jpeg','Static reliability/maintainability candidates in management commands, outside the selected deep business-rule test scope.',320)+evidence('integration','sqe/evidence/member1/sonar-screenshots-20261129/README.md','Screenshot scope and limitations')));

const css = `@page{size:Letter;margin:18mm 16mm 19mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#17202a;font-size:10.8pt;line-height:1.4}h1{font-size:23pt;color:#000;margin:0 0 16pt}h2{font-size:15pt;color:#000;margin:22pt 0 8pt;break-after:avoid}h3{font-size:12pt;color:#000;break-after:avoid}p{margin:0 0 9pt;orphans:3;widows:3}table{width:100%;border-collapse:collapse;font-size:9.4pt;margin:11pt 0 14pt;table-layout:auto}th,td{border-bottom:1px solid #cbd2d9;padding:6pt 6pt;vertical-align:top;overflow-wrap:anywhere}th{font-weight:700;background:#eef1f4;text-align:left}thead{display:table-header-group}tr{break-inside:avoid}ul{margin:6pt 0 12pt;padding-left:19pt}li{margin-bottom:5pt}a{color:#174f80;overflow-wrap:anywhere}.evidence{font-size:8.3pt;margin-bottom:6pt}.cover{break-after:page;padding-top:35pt}.cover p{font-size:12pt;margin-bottom:15pt}.draft{font-weight:700;color:#753126}.toc{break-after:page}.toc p{margin:6pt 0}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f3f4f5;padding:10pt;font-size:8.7pt;line-height:1.4}footer{font-size:8pt}.small{font-size:9pt}`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>InvenTree Sales Orders quality engineering assessment</title><style>${css}</style></head><body><div class="cover"><p>SE3002 Software Quality Engineering</p><h1>InvenTree Sales Orders quality engineering assessment</h1><p class="draft">${submission ? 'Test completion report with disclosed limitations' : 'Integration draft requiring final evidence and review'}</p><p>${escape(details.section)}<br>Submission deadline 29 November 2026 at 10 pm Pakistan time</p>${table(['Student','Roll number','Role'], details.members.map(m=>[m.name,m.rollNumber,m.role]))}<p>${escape(details.repository)}</p><p class="small">Prepared ${escape(new Date().toISOString())}. Baseline 7933454b8916574c4bda2c1323dfe0b8f6fccb5b. Inspected partner revisions are listed inside. No final merged execution is claimed.</p></div><div class="toc"><h2>Contents</h2>${sections.map((s,i)=>`<p><a href="#${s.id}">${i+1} ${escape(s.title)}</a></p>`).join('')}</div>${sections.map((s,i)=>`<section id="${s.id}"><h2>${i+1} ${escape(s.title)}</h2>${s.body}</section>`).join('')}</body></html>`;
const htmlFile = path.join(output, stem + '.html');
const pdfFile = path.join(output, stem + '.pdf');
fs.writeFileSync(htmlFile, html);
const browser = await chromium.launch({ channel: 'chromium' });
try {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: pdfFile, preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, tagged: true, outline: true,
    headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;margin:0 16mm;color:#555">InvenTree quality engineering assessment <span style="float:right">Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>' });
} finally { await browser.close(); }
const receipt = { generated: new Date().toISOString(), status: submission ? 'FINAL ASSESSMENT WITH DISCLOSED LIMITATIONS' : 'INTEGRATION DRAFT NOT FINAL', details,
  refs: heads, apiCounts: api.counts, apiCleanups: apiAudit.fixture_cleanups, m2BrowserStats: m2Browser.stats,
  m3Latest: {total:m3.total,passed:m3.passed}, m1BypassCount:(m1Workflow.match(/\|\| true/g)||[]).length,
  m1FlowMapCount:(m1Specifications.match(/\*\*UC-M1-[12]\.(?:main|alt\d|exc\d)\*\*/g)||[]).length,
  sourceHashes, output: { html: htmlFile, pdf: pdfFile }, renderQa: 'Pending page image inspection' };
fs.writeFileSync(path.join(output, stem + '.json'), JSON.stringify(receipt, null, 2));
fs.writeFileSync(path.join(sqe, '.runtime', 'latest-team-report.json'), JSON.stringify({stem,html:htmlFile,pdf:pdfFile,receipt:path.join(output,stem+'.json')},null,2));
console.log(JSON.stringify({status:receipt.status,output:receipt.output,m1BypassCount:receipt.m1BypassCount,apiCounts:api.counts,m2Browser:m2Browser.stats.expected,m3Latest:receipt.m3Latest},null,2));
