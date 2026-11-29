# Explain the verified project in plain English

Use the final execution receipts for counts. Do not describe queued or interrupted
runs as passed, and do not claim that a local configuration audit proves GitHub enforcement.

## What did we test?

We selected two connected Sales Orders workflows in InvenTree: reserve stock for a
pending shipment, then complete that shipment. With ten units in stock and four
reserved, allocation leaves physical stock at ten and availability at six. Completion
assigns four units to the customer, leaves six in storage, updates the order's shipped
total and marks the shipment sent. A partial shipment can split the stock record, so
we verify totals and relationships rather than expecting every change on one row.

## Why was Docker needed?

Docker runs the real Django backend, PostgreSQL database and background worker in an
isolated local environment. Vite serves the actual React frontend. Shipment completion
can run in the worker after the HTTP request returns; the browser waits for the final
visible state and reads saved database state. Ending Docker/WSL during testing can
interrupt execution. A container image tag alone does not prove the tested source;
we retain the upstream baseline, source hashes and backend startup source receipt.

## How are the three contributions different?

M1 owns static analysis, CFG/manual complexity, unit/condition coverage, mutation and
CI. Her two integration browser goals create a shipment and check readiness. M2 owns
OpenAPI/generated inputs, API tests, performance/recovery, and browser editing of a
reservation and pending shipment details. M3 owns shared Playwright infrastructure,
allocation/completion browser goals, keyboard/accessibility, security and shared
report/risk work. Missing M1 verification was later completed by Shayan with disclosed
AI assistance; original implementation authorship remains with its real author.

## What is a fixture, and how do tests stay independent?

A fixture prepares and cleans up what a test needs. Shared fixtures log in using a
real session, verify a non-staff actor, seed uniquely named synthetic records, capture
visible/saved outcomes and remove only their own records. Successful teardown records
zero remaining owned records. Killing the process can prevent finally/cleanup from
running, so interrupted cases are not accepted and ambiguous old data is not deleted.

## What do main, alternative and exception flows mean?

The main flow is normal success. An alternative is another valid way to reach the
goal, such as reserving two instead of four units. An exception handles rejection,
such as requesting eleven when only ten are available. We observe the error, prove
the saved state did not change, then correct the request where specified. Each of
six use cases has one main, two alternatives and two exceptions: thirty flow IDs,
plus three additional access cases in the complete browser suite.

## Why check both the screen and persisted state?

A success toast alone can appear before a background operation finishes or while
the wrong values were saved. The screen proves the user-visible result. A database
snapshot independently proves quantity, shipment, allocation, customer and line
postconditions. Rejection tests compare complete snapshots to detect partial writes.

## What are CFG, cyclomatic complexity, MCC and MC/DC?

A CFG represents execution paths through real source. Cyclomatic complexity counts
independent paths; for one connected graph V(G)=E-N+2. The allocation validator's
documented decision convention gives 1+10 if/elif decisions+2 extra short-circuit
operands+2 exception handlers=15. Expand those conditions and exception paths in the
hand drawing before checking E/N; the simplified explanatory diagram collapses them.
Do not call an invented OR expression a decision in the actual source.

MCC tests every feasible truth combination of a compound decision. MC/DC shows each
condition can independently change the decision while other relevant inputs stay
fixed. We test actual serial-present AND quantity-not-one and check-required AND
not-checked decisions. An absent shipment masks its order comparison, so its undefined
RHS is not invented as a fourth independently evaluated state.

## Why is coverage below 100%?

Raw coverage across eight selected functions is 136/137 statements and 55/56 branches.
The remaining path expects a required Django StockItem relationship to be false;
the real descriptor returns a truthy model or raises DoesNotExist. We document that
single unreachable path and bind the defense to the source hash. We do not alter raw
percentages, exclude unrelated branches, or claim coverage of all InvenTree.

## What did mutation testing prove?

Mutation changes code deliberately to see whether assertions detect the fault. The
complete custom inventory has 62 mutations: the initial suite detects 37 and the
stronger full suite 55 (88.71%). Three remaining survivors are killed in a later
targeted run; that is not a fresh complete 62-mutant execution. Cosmic Ray separately
kills 13 preselected comparison mutants in its declared scope. Do not add overlapping
denominators. Expected fault-induced program exceptions are reviewed separately;
import/database/infrastructure failures cannot be counted as test-strength kills.

## What did accessibility and security checks establish?

Keyboard tests assert Tab destinations and Enter submission. Full axe scans and
Lighthouse cover both screens; forwarding alternative text fixes one image finding.
Completion Lighthouse accessibility changes from 78 to 84; combined rule/screen
groups change from 21 to 20. The overlapping image finding counts once. Remaining
barriers are reported; the site is not declared universally accessible.

The operator can write; the reviewer can read but receives 403 for valid attempted
writes, with unchanged state. Valid CSRF in role tests isolates permission denial.
Separate missing/invalid CSRF tests establish that control. Passive ZAP observes real
workflow traffic without attacking the application. Alerts are investigated, not
automatically declared exploitable vulnerabilities. Checked package versions and
development/deployment limitations remain explicit.

## Why do some targets fail even though tests were completed?

Testing can correctly discover unacceptable product/environment behavior. All four
recorded load runs miss the original p95 latency target; one also misses the failure
target. A transport timeout can occur after a write committed, so it is not proof of
rollback. A separate controlled second-lock failure proves atomic rollback and a
successful nonduplicating retry. We retain failed targets and recommend HOLD rather
than changing the threshold after observing results.

## What still needs human or account evidence?

The hand CFG must be reviewed/drawn by the team. Sonar screenshots prove a historical
automatic scan, not imported coverage or required GitHub merge checks. Real Sonar
configuration, CI runs, enforced branch rules and blocked/fix PR evidence need account
access. Actual human hours, human-written defect ticket lifecycle, examiner access
and final source review cannot be invented. Students perform and review Git actions.
