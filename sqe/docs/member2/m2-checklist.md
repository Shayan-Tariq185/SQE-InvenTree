# M2 submission checklist

Baseline `7933454b8916574c4bda2c1323dfe0b8f6fccb5b`. The application backend
and task entry point match the pin. The browser build retains the three
existing M3 accessibility edits. The application and fixture data remain in
the local Compose environment.

The official `ProjectStatement.pdf` was found in local Downloads and read
through page 7. Page 5 says: “Before testing, set a response-time limit”, “Use p95 as the response-time measure”, and “Compare the results with your limits.” It presents p95 of at most 500 ms and fewer than one unexpected failure per 100 requests as possible criteria, not mandatory limits. The rubric requires justified limits and comparison/reporting; it does not explicitly require every run to pass. Its SHA-256 is
`540710da9da238d661b7e2d777233dd2e4cbf02855b94c0702bdfdcf8467142a`.
Page 2 specifies API/integration coverage, generated EP and three-point BVA,
two changed constraints, and two browser use cases per member with at least
two alternative and two exception flows each. Pages 5–6 specify preset
criteria, four same-build k6 runs for at least 60 seconds at target load,
controlled recovery and the corresponding marking evidence. Page 7 requires
retained prompts, disclosure and individual review. Shared assignment sections
are tracked separately in the [team traceability](../traceability.md).

| Requirement | Implementation and rerun | Evidence and outcome |
| --- | --- | --- |
| Endpoint discovery and weaknesses | [Endpoint inventory](endpoint-inventory.md), [contract audit](openapi-audit.md), [Step 1 commands](run-m2-step1.md) | [Live schema and workflow](../../evidence/member2/m2-step1-01), [repeat workflow](../../evidence/member2/m2-step1-02). Records synchronous allocation and asynchronous completion, routes and methods, permissions, status and known gaps. |
| Spec-driven EP and three-point BVA | [Companion spec](workflow.openapi.json), [generator](../../tests/member2/generate.py), [generation commands](run-m2-steps23.md#generate-collect-and-run) | [Generated cases](../../evidence/member2/m2-steps23/generated.json), [coverage by field](m2-coverage.md), [schema reverification](../../evidence/member2/m2-browser-final-01/contracts-reverification.json). |
| Regenerate after two constraint edits | [Demo script](../../tests/member2/demo_spec.py), [demo command](run-m2-steps23.md#generate-collect-and-run) | [Both spec edits](../../evidence/member2/m2-steps23/simulated/spec.diff), [ten affected vectors](../../evidence/member2/m2-steps23/simulated/boundary-diff.json). Quantity fractional scale 5→4 and tracking length 100→12 are simulated offline. |
| API regression and state transitions | [Test suite](../../tests/member2/test_m2_api.py), [final command](run-m2-steps45.md#run-from-the-repository-root) | [One invocation](../../evidence/member2/m2-final-01/regression.json), [current audit](../../evidence/member2/m2-browser-final-01/api-regression-reverification.json), [each offline-only case](run-m2-steps45.md#generator-only-skips). 97 IDs, 90 passed, seven offline-only, 92 fixture cleanups. |
| Comparable k6 loads, duration and thresholds | [k6 script](../../tests/member2/allocation.k6.js), [runner](../../tests/member2/run_m2_performance.py), [load commands](run-m2-steps45.md#run-from-the-repository-root), [raw audit command](k6-evidence-audit.md) | [Preset criteria](../../evidence/member2/m2-final-01/criteria.md), [four run receipts](../../evidence/member2/m2-final-01/performance-03), [raw audit](../../evidence/member2/m2-browser-final-01/k6-audit.json). All four durations verified. All p95 thresholds missed. One failure-rate threshold missed. |
| Controlled failure and duplicate-free retry | [Recovery implementation](../../tests/member2/recovery_allocation.py), [transaction and command](run-m2-steps45.md) | [400 rollback, 201 retry, cleanup](../../evidence/member2/m2-final-01/recovery-02.json). The second stock lock fails after the first reservation write inside the transaction. Both intended reservations persist once on retry. |
| M2 reservation-edit browser case | [Five flows and requirements](browser-use-cases.md#uc-m2-01--revise-a-reservation-before-dispatch), [Playwright test](../../tests/member2/reservation-edit.spec.ts), [browser rerun](#browser-rerun) | Browser report and cleanup audit below. |
| M2 dispatch-details supporting scenario | [Five flows and requirement mapping](browser-use-cases.md#uc-m2-02--maintain-dispatch-details-on-a-pending-shipment-supporting-scenario), [Playwright test](../../tests/member2/shipment-details.spec.ts), [browser rerun](#browser-rerun) | Browser report and cleanup audit below. |
| Role, fixture ownership and evidence privacy | [Shared fixtures](../../shared/fixtures.ts), [team privacy verifier](../../scripts/validate-evidence.mjs), [fixture inventory](../../scripts/inventory-scenarios.py) | [Historic M2 evidence recheck](../../evidence/member2/m2-browser-final-01/prior-evidence-privacy.json) includes compressed raw metrics. Browser checks below. |
| Disclosure and review | [AI-use record](../../ai-use.md), [retained prompts](../ai-prompts.md) | Local changes prepared for human review. Individual review, viva and team package sign-off are pending. |

## Browser rerun

Start the pinned local [Compose and frontend](../run-instructions.md#install-and-start-the-source-application)
using the existing accounts and volumes. From the repository root, use fresh labels.

```bash
node sqe/scripts/run-browser.mjs m2-combined-FRESH --list
M2_FORM_OPTIONS_TIMEOUT_MS=90000 SQE_SCENARIO_TIMEOUT_MS=180000 node sqe/scripts/run-browser.mjs m2-ui-FRESH 'member2/(reservation-edit|shipment-details).spec.ts'
node sqe/scripts/validate-evidence.mjs m2-review-FRESH
docker compose -f sqe/compose.yml exec -T server python sqe/scripts/inventory-scenarios.py
git diff --check
```

The same shared fixture was checked with the M3 main allocation test:
`M2_FORM_OPTIONS_TIMEOUT_MS=90000 SQE_SCENARIO_TIMEOUT_MS=180000 node sqe/scripts/run-browser.mjs m2-shared-fixture-m3-01 member3 --grep 'UC-M3-01-M main'` → 1 passed.

The completed fresh execution is [m2-ui-final-01](../../evidence/browser/m2-ui-final-01/results.json):
10 collected, 10 passed, no failures or skips. [browser-audit.json](../../evidence/browser/m2-ui-final-01/browser-audit.json)
confirms the ten distinct flow IDs, operator identity and cleanup result for every scenario.
The combined [23-test listing](../../evidence/browser/m2-combined-final-01/combined-list.txt)
includes 10 M2 plus 13 M3 tests; only the separate `UC-M3-01-M` regression was executed.
The [fixture ownership audit](../../evidence/browser/m2-ui-final-01/fixture-ownership-audit.json)
compares the new run's ten scenario names against the post-run inventory.
Exact final-run command:
`M2_FORM_OPTIONS_TIMEOUT_MS=90000 SQE_SCENARIO_TIMEOUT_MS=180000 node sqe/scripts/run-browser.mjs m2-ui-final-01 'member2/(reservation-edit|shipment-details).spec.ts'`.

Fresh [combined discovery](../../evidence/browser/m2-combined-final-01/combined-list.txt)
lists 23 tests: all ten M2 flows and thirteen M3 tests. Discovery did not execute the M3 tests.
The [single M2 run](../../evidence/browser/m2-ui-final-01/results.json) collected 10 and passed
10, with 0 failures and 0 skips; its exit receipt is 0. The independent
[browser audit](../../evidence/browser/m2-ui-final-01/browser-audit.json) verifies each operator
role and cleanup attachment, and the [post-run ownership audit](../../evidence/browser/m2-ui-final-01/fixture-ownership-audit.json)
shows no final-run fixture left in the database inventory.

Setup diagnosis is retained at [targeted setup 01](../../evidence/browser/m2-targeted-setup-01/results.json),
[seeded table 03](../../evidence/browser/m2-targeted-setup-03/results.json) and the
[targeted reservation regression](../../evidence/browser/m2-targeted-reservation-01/results.json).
Both origins use `localhost` on ports 5173 and 8000. The browser retained the session cookie,
the current-user API returned 200, the shared helper navigated to `/web/home`, and the nav
appeared. The historical login failure did not reproduce; no login helper change was made.
The Compose snapshot helper's previous 60-second default caused `spawnSync docker ETIMEDOUT`;
the documented bounded `SQE_SCENARIO_TIMEOUT_MS=180000` override allowed seed, snapshot and
cleanup to complete. The allocation helper now waits for the order-filtered allocation GET,
checks the returned line ID, then waits for the rendered row. Shipment snapshots now include
reference and link as well as tracking and shipment state.

Earlier [m2-ui-09](../../evidence/browser/m2-ui-09/results.json) eventually produced a report:
6 passed and 4 failed. Its first scenario seed timed out without returning a name; its A1 login
failed; A2/E1, E2 and all five shipment cases have cleanup receipts. The earlier
[m2-ui-10](../../evidence/browser/m2-ui-10/results.json) remains an interrupted failure. Both
are preserved and are superseded by the clean fresh run, not overwritten.

The M2-only form fixture sets an extended OPTIONS metadata deadline for dynamic form metadata;
the shared scenario utility accepts a bounded `SQE_SCENARIO_TIMEOUT_MS` override for slow DB
snapshots. Defaults remain unchanged. The exact command and
[run-inputs.json](../../evidence/browser/m2-ui-final-01/run-inputs.json) record
the selected overrides, origins, Compose context, worker count and retry setting.

The two edit paths are synchronous. Completion waiting and shipped-stock
verification remain in the existing API and M3 suites. Shared Playwright
configuration already discovers all `*.spec.ts` tests, so M2 adds no shared
registration changes. The M3 consolidation command intentionally retains
its M3 coverage check. The M2 auditor separately verifies the M2 flow IDs
in combined discovery and the M2 executions and cleanup receipts.

## Submission limits

- PDF page 2 asks for API coverage on all inputs. The scoped contract and
  runtime suite document input profile and state exclusions. Seven lexical
  probes ran offline only, so full runtime all-input coverage remains unproven.
- The local performance disposition is hold against the preset latency and
  failure criteria. Risk [P08](../risks-and-plan.md) includes delayed processing
  and inconsistent observations. The measured latency is concentrated in k6's
  HTTP waiting phase. The five timed-out writes remained durable, creating a
  retry ambiguity. Severity is high for the tested access path. Application,
  database and host contributions to the waiting time were not separately
  profiled, so root cause and a verified corrective change remain open.
  See the [raw audit](k6-evidence-audit.md) and [recorded findings](../../evidence/member2/m2-final-01/run.md).
- M1's browser scope was absent from the local team documents. Compare the
  proposed M2 goals with M1 before claiming complete team non-overlap.
- Team release sign-off, packaged report and repository, team-only rubric
  components, screenshot review and individual viva are outside this local
  evidence audit.
