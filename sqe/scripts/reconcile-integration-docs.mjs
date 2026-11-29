// Reconcile authored documentation only. Execution evidence and Git history stay untouched.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const defect = path.join(root, 'docs/defects/defects_and_root_causes.md');
fs.writeFileSync(defect, `# Defect management and evidence status

The originally submitted version is preserved in Member 1 commit
8d1718ae71c4d3e8999513bb1458065db74342f7. Its example issue numbers #101–#108,
fix identifiers and closed statuses have not been corroborated. They must not be
presented as real GitHub defect tickets or used to calculate closure/reopen rates.

Verified local findings, severity, impact, root cause, recommended changes and test
links are recorded in:

- [Integration findings](../../sqe/docs/member1-integration-findings.md)
- [Member 3 findings](../../sqe/docs/findings.md)
- [Member 2 final review](../../sqe/docs/member2/m2-final-review.md)

Confirmed integration findings include a nullable-part validator crash (medium),
insufficient asynchronous completion assertions (medium test-quality issue), and
read-only users seeing unusable checking actions (low). Local fixes and regression
evidence are documented separately from GitHub issue lifecycle and merged commits.

Human-written GitHub issue URLs, triage history and actual closure/reopen statistics
have not been supplied. Those assignment requirements remain unverified. No synthetic
issue identifiers or retrospective weekly progress are substituted for real history.
The repository's AGENTS.md prohibits filing AI-generated issues.

Team report assembly and verification were completed by Shayan with disclosed AI
assistance. Original Member 1 implementation provenance is retained in branch history.
`);
const notices = {
  'docs/m1/02_sonar_and_complexity.md': 'Actual-source decisions and manual calculation: ../../sqe/docs/member1-source-decisions.md. Dashboard screenshots are separately scoped; a function-level Sonar comparison is unavailable.',
  'docs/m1/03_unit_tests_mcc_mcdc.md': 'Accepted execution: ../../sqe/evidence/member1/m1-final-07/ (51 pytest tests plus 12 subtests). Coverage and actual-source decision mappings are in ../../sqe/docs/member1-coverage-review.md and ../../sqe/docs/member1-source-decisions.md.',
  'docs/m1/04_mutation.md': 'The original 84-mutant/92.3% narrative is unsupported. Use ../../sqe/docs/member1-mutation-review.md: complete custom inventory 55/62 detected, separate targeted retest, and scoped Cosmic Ray 13/13.',
  'docs/m1/05_ci_quality_gates.md': 'The original workflow contained bypasses and stubs. Its replacement is prepared locally; real GitHub execution, Sonar configuration and required-check enforcement remain unverified. See ../../sqe/docs/team-ci-integration.md.',
  'docs/m1/06_browser_use_cases.md': 'Historical duplicate goals are superseded by ../../sqe/docs/member1-use-cases.md and sqe/tests/member1. Use execution evidence rather than this document to determine passing status.'
};
for (const [file, notice] of Object.entries(notices)) {
  const target = path.join(root, file);
  const original = fs.readFileSync(target, 'utf8');
  const marker = '> INTEGRATION REVIEW: historical submitted narrative';
  if (!original.startsWith(marker)) fs.writeFileSync(target, `${marker}; numerical results and example IDs below are not accepted execution evidence.\n> ${notice}\n\n${original}`);
}
console.log('Reconciled defect narrative and five legacy document notices; raw reports untouched.');
