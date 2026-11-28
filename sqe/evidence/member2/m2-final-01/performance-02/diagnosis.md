# Interrupted performance batch

The [1-VU run](run-01-1vu/result.json) recorded p95 of 2323.85 ms, 0.428 req/s
and zero unexpected failures. It crossed the p95 threshold. It also recorded
58.42 measured seconds against the required minimum of 60 seconds. The raw VU
series contains 61 samples and two backward timestamp jumps. The first jump
went from 19:50:24.373228+05:00 to 19:50:24.066969+05:00 and the second from
19:50:53.060547+05:00 to 19:50:52.592669+05:00. This run is excluded from the
four-run result table on duration grounds. All 64 run fixtures cleaned up.

The next 5-VU run was interrupted during fixture setup, before k6 started.
Its saved names and seed output are retained. Its separate cleanup transcript
covers the whole planned fixture set, including any partially recorded seeds.

The replacement batch uses a 75-second target and checks the measured duration
against the 60-second minimum. A two-second per-user think time keeps the
required fixture pool bounded at 40 per VU while retaining a stock/order/shipment
set for each request. The same pacing applies across all four replacement runs.
The preset latency and failure thresholds remain unchanged.

The interrupted driver exited 143. The team cleanup subsequently returned 320
matching receipts with zero remaining. The first receipt check expected a null
completion marker. The helper returns numeric zero, and the corrected check
verified the original cleanup transcript before starting the replacement batch.
[Cleanup transcript](run-02-5vu/manual-cleanup.ndjson) ·
[Interruption receipt](run-02-5vu/interruption.json).
