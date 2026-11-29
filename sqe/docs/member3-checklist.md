# Member 3 progress checklist

Team integration update, 29 November: historical Member 3 results below remain
valid for their recorded sources. Fresh `team-final-02` passed 32/33, exposing an
intermittent partial-quantity overwrite. Atomic input replacement alone still saved
four instead of two. The actual stock-notification defaulting guard is now corrected;
targeted `quantity-fix-02` passes with two saved. Fresh full `team-final-03` passes
33/33 with no retries, all 30 flow IDs, non-staff roles, zero owned scenario records
and unchanged source/runtime proof. See `integration-allocation-finding.md` and the
actual `team-final-03/team-audit.json`; older failed results remain unchanged.

The latest checklist is maintained here. A written test and a passing execution are different
states. Reports from failed development runs remain in `sqe/evidence/`.

| Requirement | Status at the current verification stage | Evidence or remaining work |
| --- | --- | --- |
| Assignment, team guide and repository instructions | Completed | Both PDFs read in full; AGENTS, CONTRIBUTING, security policy and threat model inspected |
| Baseline and environment inspection | Completed | Baseline commit in README; source Docker build and tool/package inventories under `evidence/setup/` |
| Real application and both linked workflows | Completed | `evidence/discovery/allocation-success/` and `completion-success/`; same allocation and shipment, stock 10 -> 6 in storage plus 4 shipped |
| Shared login, role, seed and cleanup fixtures | Completed | Real CSRF-protected session setup; role identity checked; unique scenarios; all 13 selected results have zero remaining owned data |
| Two complete use cases | Completed | `docs/use-cases.md`: one main, two alternatives and two exceptions each, with pre/postconditions |
| Every specified flow automated | Completed | Ten specified flows pass in the consolidated result; passive-02 11/13, corrected affected six-case rerun 6/6; earlier failures preserved |
| Rejection, correction and success | Completed | Overstock 11 rejected, unchanged state, corrected 4 succeeds; unchecked shipment rejected then checked and sent |
| Focus assertions and keyboard submission | Completed | Both workflow main cases assert Tab destinations and submit with Enter, then verify visible and stored success |
| Lighthouse and full axe on both screens | Completed | Baseline `before`, `before-steady`; improved `after` reports and screenshots |
| One screen improvement and duplicate counting | Completed | Image alternative text fixed; shipment accessibility 78 -> 84; comparison counts image-alt once |
| Route/data inventory and two-role matrix | Completed | `docs/security.md`, actual routes/data and observed AC01-AC06 |
| At least four access decisions | Completed | Six decisions: two operator writes allowed, two reviewer writes denied/unchanged, two reviewer reads allowed |
| Passive ZAP during both workflows | Completed | `evidence/security/passive-02-v3/`: safe mode, queue zero, no active scan/spider, 226 distinct workflow messages; 11 alert groups triaged |
| Two security controls reviewed | Completed | Runtime/source corroboration for role enforcement and CSRF; missing/invalid token tests 403/unchanged; session HttpOnly and actual configuration recorded |
| Dependency audit with checked versions | Completed | Yarn application audit; pip-audit 177 entries; all match the running container |
| Findings with root cause/severity/impact/fix/traceability | Completed | `findings.md`, `security.md`, `dependency-audit.md`, `traceability.md`; open issues remain explicitly open |
| Report, instructions, versions, AI record, shared documentation | Completed for local contribution | Report sections, instructions, tool/image versions, prompt/AI record, risks/PERT/matrix/criteria/monitoring and root-cause contributions |
| Combined six-use-case team report | Blocked by external contributions | Members 1 and 2's four use cases/tests are not yet present |
| Commits, pushes, PR review and individual viva understanding | User actions | No Git mutations by the assistant; review and commit personally |

## Current commands and setup

No browser test or dependency installation is running. The last behavior-verification command
completed with exit 0:

```powershell
node scripts/capture.mjs browser/allocation-correction-01 node scripts/run-browser.mjs allocation-correction-01 --grep 'UC-M3-01|UC-M3-02-M'
```

The [consolidated result](../evidence/verification/member3-final/summary.md) records 13/13
latest cases passing across the explicitly named runs, rather than claiming a single clean
thirteen-case run. TypeScript, Biome and team script syntax checks pass. Passive observation
and its export are complete. No setup installation remains.
The [final handoff check](../evidence/checks/final-handoff.stdout.txt) passes all sixteen
evidence/service gates and confirms current test/fixture/production hashes match the
correction run. Final privacy/link validation is recorded under `evidence/checks/`.

There are 13 executable cases: ten workflow-flow cases and three reviewer security cases.
The latter verify four reviewer access decisions; operator decisions are exercised by the
workflow main flows. Do not double-count these shared cases as additional browser tests.

Long-running development services remain available: Vite at http://localhost:5173, Django at
http://localhost:8000, the worker/database, ZAP on localhost:8080 and the host relay on 8091.
Vite's command is `node ../../sqe/node_modules/yarn/bin/yarn.js run dev --host 127.0.0.1 --port 5173 --strictPort`
from `src/frontend/`; the relay command is `node scripts/local-relay.mjs` from `sqe/`.
These are serving processes, not a running test. Shutdown/restart commands are in
[run-instructions.md](run-instructions.md).

## Pending and externally blocked work

- Human review, actual human effort entry, independent viva practice and Git actions remain
  Member 3's actions. Exact Git commands are provided in the run instructions.
- Members 1 and 2's distinct use cases/results, combined CI/PR evidence, human-authored issue
  lifecycle and final team PDF/ZIP cannot be completed from absent contributions.
- Remaining accessibility barriers and contextual security/dependency findings require triage
  and remediation/acceptance; the single required screen improvement is already verified.
  Completion of the assigned assessment does not mean all product defects are fixed.

Three intentional discovery/accessibility scenarios remain for demonstration. One orphan
from the interrupted run was removed by exact name; its cleanup evidence is retained. The
privacy preflight found credentials in three old failure snapshots: unedited originals are
private, public derivatives are redacted with a hash/provenance manifest, and results are
unchanged. Passive-01 and failed export attempts remain explicitly unsuccessful.


## Final evidence reconciliation — 29 November 2026

The actual CI artifact from PR #15 records a complete reviewed mutation result of
58/62 (93.55%; 34 assertion kills, 24 reviewed fault-induced exceptions, four
survivors), a 33-case browser pass and actual Sonar PR metrics/gate responses.
The official LGPL SonarPython 4.20.0.16410 function analyzer was executed on
check_can_complete(): complexity 6, agreeing with the 15-node/19-edge hand CFG.
See `evidence/member1/sonar-function-lgpl-01/README.md` for exact reproduction.
These supplement earlier local results rather than rewriting them.

Shayan supplied retrospective hands-on estimates 25/15/15 hours (55 total) and
confirmed class registration. Per-area actuals and original registration timing
remain unverified. Three human-created GitHub issues #16-18 now have authorized,
AI-disclosed reproduction/evidence/risk/triage updates. #16/#17 remain open; #18
is fixed and verified on the branch, open pending actual merge. Two source-based
fishbone figures complement the two major findings' five-Whys analyses.

The new PR run 46281149573 at head 06a087aec is distinct from the completed
passing run 46273425914; never substitute its pending state with an old pass.
