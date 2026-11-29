# M2 final review packet

Team integration update, 29 November: M1's distinct shipment-creation/readiness goals
are now documented, resolving the provisional goal-inventory comparison below.
Fresh `team-api-final-01` records 90 passes, seven disclosed offline-only skips and
zero failures/errors with 92 zero-remaining cleanup receipts. The complete
`team-final-03` browser run passes all 33 team cases, including all ten M2 cases,
with verified roles, cleanup and source identity. Original M2 raw results and missed
performance targets remain unchanged; these later runs do not overwrite them.

Baseline: `7933454b8916574c4bda2c1323dfe0b8f6fccb5b`. The official
`ProjectStatement.pdf` was available in local Downloads (SHA-256
`540710da9da238d661b7e2d777233dd2e4cbf02855b94c0702bdfdcf8467142a`).
Page 2 requests two browser use cases per member, each with a main flow, two
alternatives and two exceptions. Pages 5–6 describe the four k6 runs and
recovery work. The [submission checklist](m2-checklist.md) maps every M2
requirement to code, rerun commands and evidence.

## Browser goals and flows

The two goals are (1) revise an existing stock reservation before
dispatch and (2) maintain details on a pending shipment before dispatch. The
second is explicitly a **supporting scenario**, because the team basis has no
direct FR requiring pending-shipment metadata edits; it supports FR06's checked-
pending preconditions and QR05–QR06, with FR09 covering permitted operator writes.
They
are distinct from M3's allocation creation, shipment completion and reviewer
access cases documented locally. M1's case inventory was not available, so
non-overlap with M1 remains provisional. All ten flow IDs and FR/BR/QR links
are in the [flow map](browser-use-cases.md).

| User goal | Flow IDs | Implemented at | Execution status |
| --- | --- | --- | --- |
| Revise a reservation before dispatch | `UC-M2-01-M`, `A1`, `A2`, `E1`, `E2` | [reservation-edit.spec.ts](../../tests/member2/reservation-edit.spec.ts) | Passed in the fresh ten-flow run. |
| Maintain dispatch details on a pending shipment (supporting scenario) | `UC-M2-02-M`, `A1`, `A2`, `E1`, `E2` | [shipment-details.spec.ts](../../tests/member2/shipment-details.spec.ts) | Passed in the fresh ten-flow run; persisted reference, tracking and link verified. |

The fresh [combined discovery list](../../evidence/browser/m2-combined-final-01/combined-list.txt)
has 23 tests (10 M2, 13 M3); it verifies discovery only. The M3 tests in that
list were not run. One separate M3 regression, `UC-M3-01-M`, passed after the
shared snapshot enhancement; report: [m2-shared-fixture-m3-01/results.json](../../evidence/browser/m2-shared-fixture-m3-01/results.json).
The fresh [M2 report](../../evidence/browser/m2-ui-final-01/results.json) has
10 collected, 10 passed, 0 failed, 0 skipped/interrupted; runner exit 0. The
[browser audit](../../evidence/browser/m2-ui-final-01/browser-audit.json)
independently verifies operator role and all ten cleanup receipts.

The targeted [session diagnostic](../../evidence/browser/m2-targeted-setup-01/results.json)
found cookie retention and authenticated current-user requests (HTTP 200); both
shared session login and UI login navigated to `/web/home`. The earlier login
failure could not be reproduced, so the shared login helper was not changed.
The [fixture diagnostic](../../evidence/browser/m2-targeted-setup-03/results.json)
shows the exact filtered allocation GET returning the seeded line/item and the
rendered row. M2 now waits for that response and row. The snapshot command timed
out at its previous 60-second default in an earlier run; the bounded 180-second
override completed seed, snapshot and cleanup.

The post-run inventory still has 12 synthetic order records, none matching the
ten final run scenario names. Nine were in the earlier recorded inventory; three
more appeared while the interrupted-run audit was in progress. Their exact run
owners are not recoverable from the missing seed receipts, so they were not
deleted. `m2-ui-09` has 6 passes/4 failures: its initial seed timed out before
returning its scenario name, its A1 login failed, and the other eight cases have
zero-remaining receipts. `m2-ui-10` remains an interrupted attempt. See the
[fixture ownership audit](../../evidence/browser/m2-ui-final-01/fixture-ownership-audit.json)
and [browser rerun details](m2-checklist.md#browser-rerun).

## k6 duration and failure audit

The raw audit is [k6-audit-resume.json](../../evidence/member2/m2-browser-final-01/k6-audit-resume.json);
source raw data is [performance-03](../../evidence/member2/m2-final-01/performance-03),
with criteria in [criteria.md](../../evidence/member2/m2-final-01/criteria.md).
The audited failure denominator is all measured HTTP attempts, including transport
timeouts: 22, 20, 17 and 27. Thus the unexpected-failure rates are 0/22, 5/20,
0/17 and 0/27. The five run-2 timeouts each persisted exactly one correct
reservation; these are client transport failures with committed writes, not
server-side rollback evidence.

The official ProjectStatement.pdf (page 5, SHA-256
`540710da9da238d661b7e2d777233dd2e4cbf02855b94c0702bdfdcf8467142a`) says:
“Use p95 as the response-time measure.” The exact guidance also says,
“Before testing, set a response-time limit” and
“Compare the results with your limits.” It describes p95 ≤500 ms and fewer than
1% unexpected failures as an example only. The rubric requires justified limits
and comparison/reporting; it does not explicitly require every run to pass.
The four original team thresholds and outcomes below remain unchanged.

| Run | Target VUs | Conservatively verified target interval | Requests/s | p95 ms | Unexpected failures | Recorded thresholds |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| run-01-1vu | 1 | 71.747853 s | 0.298566 | 2152.75 | 0/22 = 0% | p95 fail (500 ms); failure rate pass (1%) |
| run-02-5vu | 5 | 70.960278 s | 0.265572 | 28516.08 | 5/20 = 25% | p95 fail (500 ms); failure rate fail (1%) |
| run-03-1vu | 1 | 72.038388 s | 0.228659 | 4572.37 | 0/17 = 0% | p95 fail (500 ms); failure rate pass (1%) |
| run-04-5vu | 5 | 69.016087 s | 0.352945 | 18440.28 | 0/27 = 0% | p95 fail (500 ms); failure rate pass (1%) |

Duration calculation uses the first and last raw VU-state observations at the
target count, based on monotonic sample time; only intervals with target count
held across their endpoints are counted. Wall-clock sample timestamps jumped
backwards in some raw records, so they were not used to inflate duration.
Where a gap or clock anomaly could make an interval ambiguous, the calculation
uses the shorter contiguous/monotonic interpretation. All four exceed 60 seconds.
The preserved [raw audit](k6-evidence-audit.md) documents this rule and the
equivalent app build, host, initial state and script.

## Other M2 deliverables and verification

| Deliverable | Implementation and rerun | Evidence |
| --- | --- | --- |
| Endpoint audit | [Inventory](endpoint-inventory.md), [contract audit](openapi-audit.md); `python3 sqe/tests/member2/m2_step1.py` | `evidence/member2/m2-step1-01`, `m2-step1-02` |
| Schema generation and two constraint demonstrations | [Generator and companion spec](../../tests/member2/generate.py), [demo](../../tests/member2/demo_spec.py); commands in [Steps 2–3](run-m2-steps23.md) | `evidence/member2/m2-steps23/generated.json`, `simulated/spec.diff`, `simulated/boundary-diff.json` |
| Final API regression | [Suite](../../tests/member2/test_m2_api.py); command in [Steps 4–5](run-m2-steps45.md) | `evidence/member2/m2-final-01/regression.json`: one invocation, 97 IDs, 90 pass, 7 offline-only skips, 0 failures/errors, 92 cleanup receipts |
| k6 | [Script](../../tests/member2/allocation.k6.js), [runner](../../tests/member2/run_m2_performance.py) | `evidence/member2/m2-final-01/performance-03`, criteria and audit linked above |
| Controlled failure and retry | [Recovery script](../../tests/member2/recovery_allocation.py) | `evidence/member2/m2-final-01/recovery-02.json`; dependency failure on second stock lock rolls back both writes; retry creates each intended reservation once |
| Browser cases | [Rerun command](m2-checklist.md#browser-rerun), flow map and specs linked above | [One run](../../evidence/browser/m2-ui-final-01/results.json): 10/10 passed; [role and cleanup audit](../../evidence/browser/m2-ui-final-01/browser-audit.json) |

The seven offline-only regression cases each retain their generator-only reason
and corresponding offline check in the [rerun record](run-m2-steps45.md#generator-only-skips).
The M2 privacy/link check passed with 0 credential matches and 0 broken local
links; latest receipt: `evidence/checks/m2-resume-final-06.json`. The M2 performance
auditor passed and reports no count or persisted-state discrepancies beyond the
five correctly committed transport-error requests. The full Compose scenario
inventory listed twelve order records with `SQE-` references. Their owners
were not proven from evidence during this pass, so they were left intact.

## Blockers and handoff

- Reconcile the twelve remaining synthetic order records to their owner labels
  if team records become available. They were left intact because ownership is
  unproven; all ten final-run scenarios have exact cleanup receipts and none
  remains in inventory.
- Compare M2 goals with M1's use-case list when available.
- Four k6 runs meet duration and run-count requirements, but all four miss the
  recorded p95 threshold and run 2 also misses the failure-rate threshold.
- The seven generator-only cases, app/host performance root cause, individual
  review/viva and team packaging remain the documented limits.

`git diff --check` and the privacy/link verifier are the final repository checks
for this review. No pull request or external publication was created.
