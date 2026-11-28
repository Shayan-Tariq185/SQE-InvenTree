# M2 k6 raw evidence audit

The [audit output](../../evidence/member2/m2-browser-final-01/k6-audit.json)
reconstructs the four [recorded runs](../../evidence/member2/m2-final-01/performance-03)
from the compressed k6 metric points. It retains the
[preset thresholds](../../evidence/member2/m2-final-01/criteria.md)
of p95 below 500 ms and unexpected failures below 1%.

## Seconds at target concurrency

The script used a 75-second constant-VU executor and allowed in-flight work to
drain. Reported elapsed seconds come from `summary.state.testRunDurationMs /
1000`. The displayed request rate uses that denominator, including any drain
k6 counted in elapsed time. Elapsed time alone does not establish time at the
target VU count.

The independent check keeps the raw `vus` points in emitted order. For
each adjacent pair at the target, it counts a positive timestamp delta only
when it lies in [0.75, 1.25] seconds, around the observed one-second sampling
interval. Each credited delta is capped at one second. The audit gives other
positive intervals zero credit and deducts the magnitude of backward jumps.
It gives no credit before the first sample, after the last sample, or across
a change in the sampled VU count. The result is conservative evidence from
one-second samples. The raw gauge does not observe instantaneous variation
between samples. The fixed executor configuration and the uninterrupted
target-valued samples support the constant load. The short earlier batch
remains excluded after its [clock discontinuity](../../evidence/member2/m2-final-01/performance-02/diagnosis.md).

| Run | VUs | k6 elapsed s | Covered target s | Intervals flagged | Unexpected / attempted |
| --- | ---: | ---: | ---: | ---: | ---: |
| 01 | 1 | 73.685443 | 71.747853 | 3 | 0 / 22 |
| 02 | 5 | 75.309178 | 70.960278 | 3 | 5 / 20 |
| 03 | 1 | 74.346648 | 72.038388 | 4 | 0 / 17 |
| 04 | 5 | 76.499080 | 69.016087 | 4 | 0 / 27 |

## Failure denominator and comparability

Each request contributes one POST `http_reqs` point, one classified
`allocation_attempts` point and one Boolean `unexpected_failures` point.
The audit checks all three counts, checks raw status counts against the
classifications, and divides true failure points by all attempts. The
numerator includes transport errors, wrong status codes and invalid success
echoes. Run 02's five client timeouts had status zero and still left one
correctly linked four-unit reservation each. These remain client failures.
The audit also reconstructs p95 by linearly interpolating the sorted raw HTTP
duration points at zero-based rank `0.95 * (count - 1)`.

The [environment receipt](../../evidence/member2/m2-final-01/performance-03/environment.json)
records the script hash, k6 version, container, image and host for the
sequential batch. The [end-of-batch stack check](../../evidence/member2/m2-final-01/stack-check.txt)
confirms the same server container and image. The audit checks 40 unique fixture
sets per VU, disjoint order/line/stock/shipment IDs across runs, pending checked
shipments, ten physical units, four required units and zero prior reservations.
Run-specific external host load was not recorded, so the evidence supports
comparability of the workload and stack rather than precise repeatability of
machine contention.

```bash
python3 sqe/tests/member2/audit_k6.py sqe/evidence/member2/m2-final-01/performance-03
```
