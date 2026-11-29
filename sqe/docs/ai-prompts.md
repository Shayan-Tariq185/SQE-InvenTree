# Retained user prompts

These are transcriptions of the substantive user requests with line breaks normalized for
readability. The original conversation is the authoritative exact transcript, including
tool calls, approvals and the supplied environment context.

## Team integration continuation, 29 November 2026

Additional retained user instructions:

> she is outside, so can i do all of her work? Like can you do all of this?

> okay, we'll draw that later, you continue

> okayy, continue

These authorize local completion/verification of missing Member 1 work and final
team report preparation. The user retained responsibility for the hand-drawn CFG
and all Git mutations. The assistant did not perform commits, merges, pushes,
external issue creation or publication. Actual outcomes, interrupted runs, raw
coverage gaps, residual mutation survivors and owner-dependent CI/Sonar evidence
must remain explicit. The AI-use record distinguishes original partner work from
new AI-assisted integration implementation and execution.

## Initial request

```text
I am Member 3 of our three-member SQE project.

Read these files first:
- project-brief/SQE_Assignment.pdf
- project-brief/Team_Work_Division.pdf

The original assignment is authoritative. The team guide explains
our proposed division of work.

We are using InvenTree's Sales Orders module to test:
1. Stock allocation to a pending shipment.
2. Completion of that same shipment.

The complete InvenTree repository is already cloned.
Our team repository is:
https://github.com/Shayan-Tariq185/SQE-InvenTree

My branch is:
member3/browser-accessibility-security

Help me implement and verify my entire Member 3 contribution.
Explain each stage in simple English so I understand it for the viva.

Begin by reading repository instructions and inspecting the existing
Docker configuration, frontend tooling, and test setup. Record the
baseline commit. Get the real application running locally and verify
both workflows before writing tests that depend on their behavior.

My responsibilities are:
- Shared Playwright setup with reusable login, role, seed, and cleanup
  fixtures that teammates can reuse.
- Two complete use-case specifications, one per selected workflow.
  Each must have a main flow, at least two alternative flows, at least
  two exception flows, preconditions, and postconditions.
- Automation of every specified flow, asserting visible outcomes and
  persisted postconditions.
- A business-rule rejection followed by correction and success.
- Keyboard focus-order assertions and keyboard submission.
- Lighthouse accessibility, best-practices, and SEO checks on both
  relevant screens, plus full @axe-core/playwright scans.
- One accessibility screen improvement, with both tools run before
  and after and overlapping findings counted once.
- Route/data inventory, two-role access matrix, and at least four
  automated access decisions, including allowed and denied actions.
- Passive OWASP ZAP observation while workflow tests execute.
  Review at least two relevant security controls and corroborate
  them using source or configuration where possible.
- An appropriate dependency audit recording checked package versions.
- Findings with evidence, root cause, severity, impact, recommended
  fixes, and links to requirements and risks.
- My report sections, run instructions, tool versions, evidence links,
  AI-use record, and contributions to shared documentation.

Keep our own tests separate from upstream tests. Reuse existing
tooling where appropriate. Keep test data repeatable and tests
independent. Use synthetic records and local test accounts.

Collect genuine execution evidence. Preserve before-and-after reports
and accurately record failures or unverified work.

Implement in stages, run and debug each stage, and maintain a checklist.
Proceed with local implementation and verification until my assigned
work is complete or a specific blocker requires my input.

I will run Git commands myself. Give me exact commands when needed.
```

## Progress and continuation request

```text
Give me a checklist of completed, pending, and blocked Member 3 requirements.
Identify the current running command and any remaining setup work.
Continue completing the pending tasks.
```

## Human review record to complete

Record the date, independently rerun commands, what you changed after reviewing AI output,
and how you checked the reports and understood the assertions. Leave this entry incomplete
until the human review actually takes place.

## Member 2 M2 Step 1

```text
Implement M2 Step 1 for our SE3002 SQE InvenTree project. Work directly in this repository. Create the endpoint inventory and OpenAPI audit, execute the local evidence run, and verify the artifacts before reporting back.

Context
- Pinned upstream source: 7933454b8916574c4bda2c1323dfe0b8f6fccb5b.
- The team checkout contains the upstream source and the sqe/ tooling. Keep the team's current checkout and verify the relevant backend source against the pin with Git.
- Docker Compose uses sqe/compose.yml. The server previously returned HTTP 200 at http://localhost:8000/api/ with db and server healthy and the worker running. Check current status and start the existing stack if needed. Preserve its volumes.
- The running schema is at http://localhost:8000/api/schema/?format=json.
- The two workflow writes are POST /api/order/so/{id}/allocate/ (sales order ID) and POST /api/order/so/shipment/{id}/ship/ (shipment ID).
- Read AGENTS.md, sqe/README.md, sqe/docs/run-instructions.md, and sqe/docs/test-basis.md. Use the team's existing FR/BR IDs. Inspect sqe/scripts/scenario.py and sqe/shared/ for the existing synthetic fixture, local operator/reviewer accounts, snapshot and cleanup conventions. Keep credentials and tokens out of logs, documentation, Git and the final response.

Work to complete
1. Trace both writes at the pinned commit from URL registration through authentication and permissions, handler, serializers, model validation and stock updates. For completion, trace task creation, status serialization, worker execution and repeat handling. Cite file paths, line numbers and symbols. Inventory the supporting endpoints actually used for shipment, allocation, order line, stock and task read-back. Identify the IDs, filters and responses needed by the tests. Map operations to the team's FR and BR IDs.
2. Audit the live generated OpenAPI against the pinned source and observed HTTP behavior. Check request types, required and nullable fields, defaults, limits, role requirements, success/error status and response bodies. Verify the known discrepancies: missing minItems for allocation, decimal pattern permitting nonpositive quantities, line_item titled Stock Item, and undocumented rejection responses. Verify what omitted/null shipment means, what an empty completion body does, and which task-dependent HTTP statuses the code can produce. Mark each finding as runtime-observed, source-confirmed, or still unverified.
3. Run a fresh synthetic case with 10 non-serialized stock units, an order line for 4, and the same pending shipment throughout. Use the team's existing fixture and authorized local operator account. Snapshot before writes. Check empty allocation items, zero quantity and above-available quantity independently, with a persisted read-back after each rejection. Allocate 4 and verify the shipment linkage, physical stock of 10, and available stock of 6. Complete that same shipment with {}, capture the initial task response, wait with a bounded timeout, and verify the final shipment date, shipped quantity, and remaining stock across the relevant stock records. Repeat completion after the first task finishes and verify state does not change again. Where feasible using the existing fixtures, also observe empty and unchecked shipment rejection and the reviewer permission decision on both writes. Use distinct fixtures where scenarios need different starting states. Clean up only records this run created.
4. Save a readable endpoint inventory and audit plus sanitized, reproducible HTTP and persisted-state evidence under the repo's sqe/ conventions. Add a scoped OpenAPI overlay or companion contract for the two writes if the generated schema needs corrections for later test generation. Preserve the raw schema evidence separately. Explain how the companion contract expresses positive bounds for decimal strings and fixture-dependent limits. Keep changes in M2-owned paths. Leave the generator, k6, recovery implementation and browser infrastructure for later prompts.
5. Verify the final diff and all evidence. Update the team's AI-use record following its documented convention. Keep the prompt record if the project requires it. Leave changes local for review.

Return a compact review packet with:
- Exact changed paths and git status --short.
- The requirement-to-endpoint mapping.
- One row per live case with the HTTP status, task outcome if applicable, and the persisted result.
- Confirmed schema discrepancies and how the companion contract represents them.
- Commands run, including any that failed, and exactly what remains unverified.
- Paths to evidence and instructions for reproducing the run.

If something fails, diagnose and retry recoverable problems. Continue source and documentation work if the live run is blocked. Report the actual blocker and preserve genuine results.
```

## Member 2 M2 Steps 2 and 3

```text
Implement M2 Steps 2 and 3 for our SE3002 InvenTree SQE project: the OpenAPI-driven data generator, changed-spec demonstration, and automated API/integration tests. Work directly in the repo, run the tests against our local stack, and finish with a compact review packet.

Baseline and scope
- Pinned upstream source: 7933454b8916574c4bda2c1323dfe0b8f6fccb5b.
- Read the official assignment rubric if available, the team test basis, the Step 1 inventory and audit, sqe/docs/member2/workflow.openapi.json, and the raw schema and transcripts under sqe/evidence/member2/. Inspect sqe/tests/member2/m2_step1.py and reuse the existing fixture, auth, task wait, snapshot and cleanup logic where practical.
- Audit the Step 1 artifacts before building on them. Check that the corrected contract matches the collected request and response evidence, especially indexed item errors, optional completion input, and decimal-string validation. Preserve the raw upstream schema and initial and retry evidence. If the official rubric is unavailable, use the known handoff requirements and list any coverage criteria you could not verify.
- Keep changes in M2-owned paths except team-standard documentation and AI disclosure updates. Keep credentials out of all saved artifacts. Preserve Compose volumes. Leave k6, failure injection and Playwright work for later. Keep changes local for review.

Generator
1. Build a deterministic generator driven by the companion OpenAPI contract. Resolve component references and use required, nullable, type, pattern, length, array and numeric constraints. Use exact decimal arithmetic for quantity cases. Resolve supported fixture-dependent constraints explicitly from scenario data and record how each bound was obtained.
2. Produce a coverage table for both writes. For each path parameter and body field, record valid and invalid equivalence classes, applicable boundaries, generated case IDs and the consuming tests. For each applicable limit, generate below/at/above cases using the appropriate unit or decimal step. Document why any input has no meaningful ordered boundary. Keep each invalid equivalence case to one invalid value or condition. Use valid surrounding fields and suitable fixtures to isolate it.
3. Demonstrate two changed constraints using a separate copy of the spec, the same generator and the same fixture inputs. Save before/after spec and generated-data evidence plus a focused diff. Verify that the intended cases change. Label these as simulated spec changes. Keep the runtime suite grounded in the original contract.

API and integration suite
4. Make the tests parametrized consumers of the generated output. Demonstrate the connection in the code and test collection. Keep business-rule and state-transition scenarios traceable alongside generated field cases. Reuse the repo's test tooling if established.
5. Cover both happy paths, generated input classes and boundaries, business-rule decision tables, allowed transitions and a disallowed transition from each applicable state. Use the team's existing FR and BR IDs. Distinguish repeated shipment completion after success from simultaneous duplicate requests. Assert the pinned behavior for any repeated allocation case you include. Do not assume that a repeated allocation POST is idempotent.
6. Read back persisted state after each successful write and each rejection. Confirm the 10→4 reserved / 6 available allocation and then completion of the same shipment. For completion, assert the initial response, terminal successful task using bounded polling, shipped quantity, shipment date, and original and split/customer stock rows. Verify rejected operations and repeated completion leave the relevant persisted state unchanged.
7. Run against fresh synthetic fixtures and verify owned-record cleanup. Record real pass/fail/skip counts and reasons. Distinguish contractual coverage exercised live from generator-only demonstrations. If any test fails, investigate whether it is a test, fixture, contract, or application issue and preserve the evidence.

Return
- Changed paths and git status.
- Exact generation, collection, test-run and cleanup commands with outcomes.
- Coverage summary with generated case count, collected and executed test counts, case-to-requirement mapping, and any gaps.
- The two simulated constraint edits and the exact generated boundary cases that changed.
- Evidence paths for rejected writes, task completion, stock split and repeat completion.
- Remaining blockers or unverified criteria.
```

## Member 2 browser cases and final evidence audit

> Finish the two M2 Playwright use cases for SQE-InvenTree and audit the complete M2 evidence. Work directly in the repository against the local Compose environment. Preserve the upstream pin 7933454b8916574c4bda2c1323dfe0b8f6fccb5b, existing volumes, prior evidence, and teammates' work. Keep changes local for review.
>
> 1. Read the team test basis, all existing browser use cases (including teammates' cases), shared Playwright fixtures and runner, and M2 evidence. Check the official ProjectStatement.pdf if available. Identify two distinct M2 user goals that do not duplicate teammates' cases. Use the M2 handoff requirement of a main flow, at least two alternative flows and at least two exception flows per use case. Explicitly map all ten flows to test IDs and team requirements. If teammate scope is unclear, choose cases provisionally based on documented evidence and flag the overlap check.
>
> 2. Implement and run both use cases through the actual browser UI. Reuse M3's shared login, role, scenario seed, snapshot, and cleanup fixtures. Use the existing runner and evidence conventions. Keep changes in M2-owned paths and make only the minimal shared registration changes needed for discovery and combined reporting. Use appropriate UI assertions and persisted snapshots to verify stock, allocation, or shipment effects. For rejection flows, verify the expected feedback and unchanged relevant state. Where completion is asynchronous, wait for the verified final state with a bounded timeout. Use isolated synthetic fixtures and check cleanup.
>
> 3. Verify that the team's combined Playwright configuration actually discovers the M2 tests. Run the M2 suite with a fresh evidence label and save the report and flow-to-test mapping. Preserve unsuccessful attempts. Report combined-suite execution separately from discovery, and do not claim that other members' tests passed unless they were actually run.
>
> 4. Audit the existing four valid k6 runs against the raw metrics and preset criteria. Verify at least 60 seconds at the target VU count for each run, explain the exact duration calculation and how clock anomalies were handled, and verify the failure-rate denominator. Keep the thresholds and all outcomes as recorded. Distinguish client timeouts from committed reservations. If a run's duration or comparability cannot be verified, flag it with the evidence.
>
> 5. Produce a final M2 checklist linking each requirement to the implementation, rerun command, and evidence. Include the endpoint audit, schema-driven generation and two changed-constraint demos, the 97-case API regression and its seven offline-only cases, k6, failure/retry, and both browser use cases. Update the traceability and AI-use records using team conventions. Check the official PDF if you can access it and flag any criteria still unverified. Run git diff --check and the existing privacy and cleanup verifiers.
>
> Return the two user goals and all ten flow-to-test mappings, actual browser results, evidence paths, the k6 duration audit, exact changed paths, and any remaining submission blockers.

## Member 2 resume after interrupted browser run

```text
Resume Prompt 4 from where the usage limit interrupted you. Inspect git status, the M2 files and evidence already written, and whether the previous Playwright run or frontend is still running. Preserve partial evidence. Check for leftover fixtures owned by the interrupted run and clean up only those you can identify. Start the frontend using the team runbook if needed, then complete the remaining checks. Use a fresh evidence label for any rerun and return the final review packet.
```

## Member 2 targeted setup diagnosis and final browser run

```text
Continue M2 in SQE-InvenTree. The goal is one fresh browser run with all ten M2 flows passing and independently verified fixture cleanup. Diagnose the shared setup first, then complete the browser run and final audit. Preserve the existing evidence, upstream pin, and Compose volumes. Keep changes local.

1. Diagnose the shared login failure with one targeted browser run. Reproduce the case where session login returns HTTP 200 but the browser remains on the login page. Check the actual frontend and API origins, whether the browser receives and keeps the session cookie, whether the next authenticated current-user request sees that session, and what navigation the shared helper expects. Compare with a known working M3 login path. Record sanitized status, URL and identity evidence without printing cookies, tokens, passwords or auth storage. If a shared helper needs a fix, keep it minimal and verify it through at least one existing M3 test that uses the same helper. Keep using M3's shared fixtures.

2. In the same targeted workflow, verify seed → snapshot → teardown. Diagnose the Docker snapshot timeout separately from login. Verify the exact Compose context, container readiness and the snapshot command used by the runner. Use bounded waits with useful error output. After login and snapshot work, diagnose any remaining row-lookup failures using the seeded record IDs and actual rendered rows. Do not hide intermittent failures with global retries or arbitrary sleeps.

3. Reconcile fixture ownership using recorded scenario names, seed receipts, and persistent IDs. Clean up only records attributable to an interrupted M2 run. Leave ambiguous records untouched and report them separately. For the new run, verify cleanup for every fixture it creates.

4. Run the ten M2 flows together under a fresh evidence label. Keep the frontend available throughout. Verify 10 collected, 10 passed, 0 failed, and 0 skipped or interrupted in the same run. Check that each test asserts the actual UI outcome and persisted result, including unchanged state on rejection. Preserve prior failed runs. If the new run fails, diagnose and rerun under a new label after the fix. Report which M3 tests actually ran separately from combined-suite discovery.

5. Review the use-case mappings. Cite the actual requirement for maintaining pending-shipment details, or label it as a supporting scenario if no direct requirement exists. Compare both goals with M1's documented goals if available. Keep the overlap check provisional if that inventory is still missing.

6. Cite the exact ProjectStatement.pdf wording on k6 thresholds and state whether the rubric requires passing the thresholds or documenting results against them. Keep the original thresholds and four raw outcomes. Update the M2 checklist, traceability and AI-use record, then run the privacy, cleanup, and diff checks.

Return the confirmed root causes, exact fixes and changed paths, the one-run result for all ten IDs, the M3 regression result if shared code changed, cleanup receipts, and any remaining blockers with evidence paths.
```
