# M2 final regression, allocation performance and recovery

The backend tree and `tasks.py` matched upstream pin
`7933454b8916574c4bda2c1323dfe0b8f6fccb5b`. All writes used the synthetic SQE Compose
database. See the [pin and source check](source-check.txt) and
[rerun commands](../../../docs/member2/run-m2-steps45.md#run-from-the-repository-root).

## Steps 2–3

One invocation of `docker compose -f sqe/compose.yml exec -T server python sqe/tests/member2/test_m2_api.py`
exited zero. It passed 90 tests and skipped seven with zero failures, errors or
timeouts. The ordered list of all 97 executed IDs matched the offline collection.
All 92 fresh scenarios were cleaned up with zero remaining owned records.
[Collection](collection.json), [live run](regression.json),
[case and cleanup audit](regression-audit.json),
[offline contract audit](contracts-audit.json),
[seven skip reasons and offline checks](../../../docs/member2/run-m2-steps45.md#generator-only-skips).

## Step 5

`docker compose -f sqe/compose.yml exec -T server python sqe/tests/member2/recovery_allocation.py`
exercised rollback and retry in a dedicated Django process. The first
[successful rehearsal](recovery.json) used two intended two-unit items from
the same stock row. The [final recovery check](recovery-02.json) uses two
different stock rows and quantities so only the second stock dependency can
fail and any extra record is distinguishable. See the
[transaction and isolation explanation](../../../docs/member2/run-m2-steps45.md#recovery-transaction-and-isolation).

The final check exited zero. Stock rows 1167 and 1168 both began with 10
units and no parent. The failed second stock lock observed uncommitted
reservation 261 against the first stock row. HTTP 400 was followed by a
snapshot identical to the starting state. The retry returned HTTP 201 with
one one-unit reservation (262) and one three-unit reservation (263), one per
stock row. Reservation 261 was absent, both stock rows remained intact, the
order line remained unshipped, and the shipment remained undated. Cleanup
returned zero remaining records.

## Step 4 execution labels

```bash
run=sqe/evidence/member2/m2-final-01
python3 sqe/tests/member2/run_m2_performance.py "$run/performance" --k6 /tmp/k6-v1.5.0-linux-amd64/k6
python3 sqe/tests/member2/run_m2_performance.py "$run/performance-02" --k6 /tmp/k6-v1.5.0-linux-amd64/k6
python3 sqe/tests/member2/run_m2_performance.py "$run/performance-03" --k6 /tmp/k6-v1.5.0-linux-amd64/k6
```

The first command exited 1 after a [failed warm-up](performance/warmup/diagnosis.md).
The second command used the longer client deadline and recorded a
[successful warm-up](performance-02/warmup/result.json). The [1-VU run and next
setup were excluded](performance-02/diagnosis.md) after the clock discontinuity
left the 1-VU run below the 60-second minimum. The recorded 5-VU setup
interruption includes a [fixture cleanup receipt](performance-02/run-02-5vu/interruption.json).
The third command targets 75 seconds. The same script, environment and
[preset thresholds](criteria.md) apply to all four runs in that batch.


The planned active window was 75 seconds. The measured elapsed time includes
the graceful drain when it extends that interval. The endpoint was shipment-linked
allocation with the authorized operator. The driver prepared 40 fixtures per VU.
All four runs used the same [script hash, container and host](performance-03/environment.json).

| Run | VUs | Elapsed s | Requests | p95 ms | Requests/s | Unexpected failures | p95 / failure threshold |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [01-1vu](performance-03/run-01-1vu/result.json) | 1 | 73.69 | 22 | 2152.75 | 0.299 | 0.00% | Fail / Pass |
| [02-5vu](performance-03/run-02-5vu/result.json) | 5 | 75.31 | 20 | 28516.08 | 0.266 | 25.00% | Fail / Fail |
| [03-1vu](performance-03/run-03-1vu/result.json) | 1 | 74.35 | 17 | 4572.37 | 0.229 | 0.00% | Fail / Pass |
| [04-5vu](performance-03/run-04-5vu/result.json) | 5 | 76.50 | 27 | 18440.28 | 0.353 | 0.00% | Fail / Pass |

All four runs crossed the latency threshold. The first 5-VU run had five
transport timeouts out of 20 attempts. Each timeout still produced one correctly
linked four-unit reservation. The [persisted-state audit](performance-audit.json)
records the five response/write discrepancies. Every successful HTTP
response is checked against the exact order-line, stock and shipment IDs and
the requested four-unit quantity. Raw metric streams, summaries, seed and
snapshot data and cleanup receipts are in each run directory.

The final performance driver exited 1 on threshold failure. It cleaned all
480 measured fixtures. The [read-only database check](database-cleanup.json)
found zero synthetic orders, parts, companies and locations. The
[stack check](stack-check.txt) verified the server image and existing named
volumes. The [credential scan](privacy-audit.json) checked the evidence,
including decompressed metric streams. See the [exact path list](changed-paths.txt).

The official rubric PDF was absent from the project tree. The task brief
and team test basis were available. Any separate PDF-specific metric,
acceptance limit, prescribed fault type or evidence format was unverifiable.
The two Playwright use cases remain scheduled for the next stage.
