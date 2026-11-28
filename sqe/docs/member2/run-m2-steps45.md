# M2 Steps 4 and 5

## Preset measurement criteria

Use synchronous shipment-linked allocation, `POST /api/order/so/{id}/allocate/`.
The [endpoint inventory](endpoint-inventory.md#allocation-write) traces the 201
response to a committed reservation. Completion has a separate task queue and
worker outcome. Allocation allows equivalent initial conditions for every write
and a direct database check of the quantity and allocation links.

Set **HTTP p95 below 500 ms** and **unexpected failures below 1%** before the
first measured run. Half a second gives this interactive local action a latency
budget under the one-second per-user pacing delay. The error budget allows
fewer than one unexpected result per hundred requests and therefore tolerates
zero in each single-user run. These are local acceptance criteria for this
synthetic stack. Transport failures, any status other than 201, and invalid or
mismatched 201 response bodies count as unexpected failures. Persistence,
fixture exhaustion and incomplete measurement independently fail the run.

## Run from the repository root

Use the local synthetic stack and private account setup in the
[Step 1 runbook](run-m2-step1.md). Install Grafana k6 v1.5.0 for the host.
Use a fresh evidence directory. The database and application volumes persist
across runs. Run these commands in order, waiting for each to exit before
starting the next. A failed invocation keeps its evidence directory. The k6
driver exits nonzero if a threshold or workload check fails. Run the evidence
verifier after the driver exits to audit the completed scenarios.

```bash
pin=7933454b8916574c4bda2c1323dfe0b8f6fccb5b
suite=sqe/tests/member2
run=sqe/evidence/member2/m2-final-local-02
git diff --exit-code "$pin" -- src/backend tasks.py
docker compose -f sqe/compose.yml ps
mkdir "$run"
python3 "$suite/test_m2_api.py" --collect > "$run/collection.json"
docker compose -f sqe/compose.yml exec -T server python "$suite/test_m2_api.py" \
  > "$run/regression.json" 2> "$run/regression.stderr"
python3 "$suite/verify_m2_final.py" "$run" > "$run/regression-audit.json"
python3 "$suite/verify_m2.py" "$run/regression.json" > "$run/contracts-audit.json"
docker compose -f sqe/compose.yml exec -T server python "$suite/recovery_allocation.py" \
  > "$run/recovery.json" 2> "$run/recovery.stderr"
python3 "$suite/run_m2_performance.py" "$run/performance" --k6 k6
python3 "$suite/verify_m2_final.py" "$run/performance" --performance > "$run/performance-audit.json"
python3 "$suite/verify_m2_final.py" "$run" --privacy > "$run/privacy-audit.json"
git diff --check
```

Each measured k6 scenario targets a fixed VU count for 75 seconds and requires
at least 60 seconds in the measured output. The extra time accounts for the
[clock discontinuities seen on this host](../../evidence/member2/m2-final-01/performance-02/diagnosis.md).
An iteration sends one POST, checks the response and sleeps for two seconds.
The sleep caps starts at 38 per VU in the active window. The runner prepares 40 unique fixtures
per VU with 10 unreserved units, a four-unit order line and a checked pending
shipment. k6 maps the scenario-wide iteration index to a unique fixture. An
exhausted pool aborts the workload and makes its result invalid. A separate
five-second warm-up uses its own disposable fixtures and files. Seed, snapshot
and cleanup run outside the measurement, and the 35-second graceful stop lets in-flight requests finish. A request has a
30-second client deadline. If k6 reports a transport error, the runner waits
a further 35 seconds outside the measurement before checking persisted state. The host runs k6 against the local published port on the same
machine as Compose. The environment record contains the server container and
image IDs, host platform, k6 version and script hash.

Every measured POST gets an attempt record with its fixture index, HTTP status
and classification. The per-run summary and lossless compressed k6 metric stream
are retained alongside stdout and stderr. The reported request rate is k6's
HTTP request count per elapsed test second, including graceful drain when it
extends the elapsed interval. Database snapshots check every
accepted request for exactly one four-unit reservation with the correct order
line, stock and shipment links. The line, physical stock and shipment remain in
their initial states. Unused and rejected fixtures must have zero reservations.
A committed write without a verified 201 also makes the persistence check fail.
Cleanup is attempted for every generated scenario name even if the workload or
verification fails. For interrupted runs, use the saved fixture-name list to
audit cleanup after outstanding requests have finished.

## Recovery transaction and isolation

The pinned [ActionLockMixin](../../../src/backend/InvenTree/InvenTree/mixins.py#L129)
starts the request transaction, and the [allocation serializer](../../../src/backend/InvenTree/order/serializers.py#L2036)
starts an inner atomic block around the allocation loop. Each iteration calls
[StockItem.lock_quantity](../../../src/backend/InvenTree/stock/models.py#L3227)
before saving. Its false result represents stock becoming unavailable before
the lock and follows the serializer's stock-item validation error branch.

The recovery script resolves the actual URL and calls the DRF view with the
operator's Basic credentials using APIRequestFactory in a dedicated container
exec process. Django middleware, TCP and the serving/worker processes are
outside the test. The transaction runs on the existing PostgreSQL instance.
The patch targets only the seeded stock ID and delegates the first lock to the
real implementation. On the second lock it records the first reservation
visible inside the transaction and returns false. No worker participates in
this allocation operation. The fault simulates a dependency's missing-row
result without deleting stock or interfering with another request.

The 400 is followed by an exact comparison with the before snapshot once
dispatch has finished. The script restores the dependency, resends the same
body and checks for exactly one one-unit and one three-unit reservation. The ID
of the rolled-back write must be absent. Physical stock, order line, order and shipment snapshots
also detect any split, assignment, quantity or status change.

## Generator-only skips

The [manifest verifier](../../tests/member2/verify_m2.py#L96) rebuilds the
manifest and validates each generated request against the original companion
contract. The [contract audit](../../evidence/member2/m2-final-01/contracts-audit.json)
records the final offline invocation.

| Collected test ID | Existing reason | Offline check |
| --- | --- | --- |
| `test_A-items.0.quantity-integer-digits--1` | pattern integer digits <= 10; fixture stock cannot isolate this limit | [Quantity pattern at nine digits](../../tests/member2/verify_m2.py#L104) |
| `test_A-items.0.quantity-integer-digits-+0` | pattern integer digits <= 10; fixture stock cannot isolate this limit | [Quantity pattern at ten digits](../../tests/member2/verify_m2.py#L104) |
| `test_A-items.0.quantity-integer-digits-+1` | pattern integer digits <= 10; fixture stock cannot isolate this limit | [Quantity pattern at eleven digits](../../tests/member2/verify_m2.py#L104) |
| `test_A-items.0.quantity-json-number` | DRF coercion accepts this; canonical contract is string | [Canonical quantity type](../../tests/member2/verify_m2.py#L104) |
| `test_S-link-uri-minLength--1` | URI syntax dominates short lengths; blank branch accepts zero | [Zero-length URI branch](../../tests/member2/verify_m2.py#L104) |
| `test_S-link-uri-minLength-+0` | URI syntax dominates short lengths; blank branch accepts zero | [One-character URI branch](../../tests/member2/verify_m2.py#L104) |
| `test_S-link-uri-minLength-+1` | URI syntax dominates short lengths; blank branch accepts zero | [Two-character URI branch](../../tests/member2/verify_m2.py#L104) |

## Rubric availability

The official PDF was found in local Downloads and checked. Page 5 requires
one operation, justified response-time and unexpected-failure limits, p95,
one and at least five concurrent simulated users twice each, at least 60 seconds
at target load, comparable build/machine/starting data, per-run p95/requests per
second/failure percentage, and a comparison with limits. It gives p95 at most
500 ms and fewer than 1 in 100 failures only as an example, not a mandatory
acceptance gate. Page 5 also requires controlled failure, persisted-state
verification, dependency restoration, retry and no duplicates. Page 6 marks
performance/recovery on comparable loads and verified recovery. See the
[exact wording and outcome table](m2-final-review.md#k6-duration-and-failure-audit).

## Recorded run

See the [execution record](../../evidence/member2/m2-final-01/run.md)
for the regression, both performance labels, recovery and the final audits.

For the final read-only cleanup check, query the synthetic naming pattern on
all four models the team cleanup receipt counts. The per-scenario transcripts
also record the exact names handled.

```bash
docker compose -f sqe/compose.yml exec -T db psql -X -U sqe -d sqe -At <<'SQL'
SELECT json_build_object(
  'orders', (SELECT count(*) FROM order_salesorder WHERE reference ~ '^SQE-[0-9a-f]{24}$'),
  'parts', (SELECT count(*) FROM part_part WHERE name ~ '^SQE-[0-9a-f]{24}$'),
  'companies', (SELECT count(*) FROM company_company WHERE name ~ '^SQE-[0-9a-f]{24}$'),
  'locations', (SELECT count(*) FROM stock_stocklocation WHERE name ~ '^SQE-[0-9a-f]{24}$')
);
SQL
```
