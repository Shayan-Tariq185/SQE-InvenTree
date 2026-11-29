# M2 Steps 2 and 3

The official PDF was absent from the checkout but was found in local Downloads
and read through page 7. Page 2 requires generated EP and three-point BVA for
every input, both valid and invalid classes, decision/state testing, persisted
reads after success and rejection, and endpoint weaknesses. It also requires
two Playwright use cases per member with two alternatives and two exceptions
each. The API suite and browser completion claims are tracked in the
[final checklist](m2-checklist.md); the seven documented generator-only inputs
remain outside live API execution.

## Generate, collect and run

From the repository root, use the existing [Step 1 stack instructions](run-m2-step1.md).
The suite uses Python unittest and the existing fixture script and accounts.
Collection and generation require no application connection. Live execution
requires the running server, database and worker. Output paths under the
recorded evidence directory are historical. Use a fresh directory or filename
when repeating a command.

```bash
pin=7933454b8916574c4bda2c1323dfe0b8f6fccb5b
spec=sqe/docs/member2/workflow.openapi.json
evidence=sqe/evidence/member2/m2-steps23
suite=sqe/tests/member2
git diff --exit-code "$pin" -- src/backend tasks.py
docker compose -f sqe/compose.yml ps
python3 "$suite/generate.py" "$spec" "$evidence/fixture.json" > /tmp/m2-generated.json
cmp /tmp/m2-generated.json "$evidence/generated.json"
python3 "$suite/test_m2_api.py" --collect
python3 "$suite/demo_spec.py" "$spec" "$evidence/fixture.json" /tmp/m2-simulated-new
diff -u --label before.openapi.json --label after.simulated.openapi.json \
  /tmp/m2-simulated-new/before.openapi.json /tmp/m2-simulated-new/after.simulated.openapi.json
docker compose -f sqe/compose.yml exec -T server python "$suite/test_m2_api.py" > /tmp/m2-live-new.json
docker compose -f sqe/compose.yml exec -T server python "$suite/verify_m2.py"
```

The diff command returns 1 for the intended spec edits. The verifier uses the
backend's installed jsonschema dependency. A local Python with jsonschema can
also run it. Saved run files can be supplied chronologically to the verifier
to select the latest observation per test ID. The live runner checks the
original contract hash before collecting the generated IDs. The simulated spec
never enters the runtime suite.

The suite calls the existing `scenario.py` entry point in-process with seed,
snapshot and cleanup. This avoids a separate Django startup on every call.
Live execution reads the private local account file in the server container.
Evidence includes request and response bodies, never authorization headers.
A completion request with unresolved task outcome defers cleanup for its
named fixture. Once its task is terminal and settled, remove only that fixture
with the team command below, after setting `scenario_name` to the exact name from the transcript. Successful and rejected cases automatically clean
up their own fixtures and record the returned remaining count.

```bash
docker compose -f sqe/compose.yml exec -T server python sqe/scripts/scenario.py cleanup "$scenario_name"
```

## Coverage and limits

The [coverage matrix](m2-coverage.md) identifies every field, generated test and
business transition. The generator supports local component references and
the two operations' JSON schema profile. It calculates numeric quantity bounds
using Decimal from the contract's pattern and the fixture's physical stock
minus reserved stock. The fixture seed supports unreserved, non-serialized
stock. The runtime suite confirms the starting quantities. It uses the direct
database snapshot from the team script plus extra persisted shipment metadata,
and uses API read-back for the workflow and role checks. Wrong-type URL IDs
are routed to a Django 404 before the operation handler.

The [simulated spec diff](../../evidence/member2/m2-steps23/simulated/spec.diff)
changes quantity fractional precision from five to four places and tracking-number
length from 100 to 12 characters. The [focused generated diff](../../evidence/member2/m2-steps23/simulated/boundary-diff.json)
records ten changes. Before and after have the same fixture input and the
same generator. The quantity ceiling of 10 and zero rejection are unchanged.
These are simulated rules, exercised offline only.

Deferred scope includes concurrency and simultaneous duplicates, recovery and
task failures, alternate authentication, form and multipart inputs, serialized
stock and stock-test settings, browser FR10, and performance. The lexical
quantity and short URI probes marked as skips are checked offline. Existing
metadata preservation against pre-populated shipment metadata was not
exercised; the blank and omitted cases use the normal fixture.

## Recorded execution

| Artifact | Command or scope |
| --- | --- |
| [Collection](../../evidence/member2/m2-steps23/collection.json) | `python3 sqe/tests/member2/test_m2_api.py --collect` |
| [Initial live attempt](../../evidence/member2/m2-steps23/live-01.json) | `docker compose -f sqe/compose.yml exec -T server python sqe/tests/member2/test_m2_api.py`. 91 collected, 84 harness errors, seven skips. An ORM snapshot requested a nonexistent `shipped_by_id` field before any HTTP writes. All 85 fixtures cleaned up. |
| [Full live retry](../../evidence/member2/m2-steps23/live-02.json) | Same live command after correcting the snapshot query. 96 collected, 87 passed, two HTTP timeouts and seven generator-only skips. All 91 fixtures cleaned up. |
| [Focused live supplement](../../evidence/member2/m2-steps23/live-03.json) | Same live command with `--match '^test_B0[18]_'`. Two passes on fresh fixtures for the explicit six-unit remainder and fully reserved transition. |
| [Timeout retry](../../evidence/member2/m2-steps23/live-04.json) | Same live command with `--match 'quantity-null\|S-body-empty-object'` and the longer write timeout. Two passes and zero errors. |

The first generator execution exposed a missing fixture binding for nested
PKs and the next found duplicate IDs across the URI and blank schema branches.
Both were corrected. Offline verification then caught the host's optional URI
format checker missing and an early simulated array-minimum draft with invalid
surrounding inputs. The delivered simulation uses a decimal precision edit and
a string length edit, which pass independent offline instance validation.
The pinned backend, Step 1 request constraints and all Step 1 evidence bytes were
preserved. The companion response schema now also accepts array-level
`items.non_field_errors` alongside indexed item errors, based on the live
wrong-type allocation case. The initial response verification caught the omission. The Step 1 raw schema and both workflow digests match their
[recorded hashes](../../evidence/member2/m2-step1-01/run.md#artifact-integrity).

The latest observation for each of 97 collected tests is **90 passed, seven
generator-only skips, zero failures or errors**. This consists of 82 generated
live tests and eight business-rule tests. The four attempts returned 180
successful fixture cleanup records in total. A final read-only count returned
`0|0` synthetic orders and synthetic orders with dated shipments.

```bash
python3 sqe/tests/member2/verify_m2.py sqe/evidence/member2/m2-steps23/live-0{2,3,4}.json
docker compose -f sqe/compose.yml exec -T db psql -U sqe -d sqe -Atc "SELECT count(*) AS synthetic_orders, count(*) FILTER (WHERE EXISTS (SELECT 1 FROM order_salesordershipment s WHERE s.order_id=o.id AND s.shipment_date IS NOT NULL)) AS with_completed_shipment FROM order_salesorder o WHERE o.reference ~ '^SQE-[0-9a-f]{24}$'"
git diff --check
```

Use `test_B01_allocate_ship_repeat` in `live-03.json` for the 10/4/6
availability evidence, initial and terminal task bodies, original and child
stock rows, and the repeat rejection snapshots. The `test_B08_fully_reserved`
record covers zero availability. Generated rejections and reviewer denials
are in `live-02.json`. The retried null-quantity rejection and empty-object
shipment completion are in `live-04.json`.

## Final single-invocation rerun

The later [M2 runbook](run-m2-steps45.md#run-from-the-repository-root) gives the
single-invocation command and verifier. See the
[recorded collection](../../evidence/member2/m2-final-01/collection.json),
[regression transcript](../../evidence/member2/m2-final-01/regression.json) and
[case and cleanup audit](../../evidence/member2/m2-final-01/regression-audit.json).
The prior runs above retain their original scope and results.
