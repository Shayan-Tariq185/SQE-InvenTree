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
