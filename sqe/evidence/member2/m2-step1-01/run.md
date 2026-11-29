# M2 Step 1 execution record

27 November 2026 · team checkout `7f6680caf787f1e1a0e65a9a5b4497aec132ab62` ·
upstream pin `7933454b8916574c4bda2c1323dfe0b8f6fccb5b`.

## Commands and environment

| Command | Result |
| --- | --- |
| `git status --short`, `git rev-parse HEAD`, `git cat-file -t <pin>` | Clean at start; checkout and pin identified. |
| `git diff --exit-code <pin> -- tasks.py src/backend`; `git rev-parse HEAD:src/backend <pin>:src/backend` | Empty diff; identical backend trees at `3c686ca85da7a5b04a888c15d14cc762dea5e667`. |
| `docker compose -f sqe/compose.yml ps` in the sandbox | Exit 1, Docker socket permission denied. |
| `curl -fsS --max-time 8 -o /tmp/sqe-m2-schema.json 'http://localhost:8000/api/schema/?format=json'` and a second sandbox attempt with 25 seconds | Exit 7, sandbox could not reach the published port. |
| Approved `docker compose -f sqe/compose.yml up -d` and `ps` | Existing database and server healthy, worker running. Existing volumes preserved. |
| Approved `curl -fsS --max-time 45 -o /tmp/sqe-m2-schema.json 'http://localhost:8000/api/schema/?format=json'` | Exit 0. The versioned raw capture used the in-container command below. |
| `docker compose -f sqe/compose.yml exec -T server curl -fsS -o /dev/null -w '%{http_code}\\n' http://localhost:8000/api/` | HTTP 200. |
| `docker compose -f sqe/compose.yml exec -T server curl -fsS --max-time 60 'http://localhost:8000/api/schema/?format=json'` | Exit 0; stdout captured verbatim as [openapi.raw.json](openapi.raw.json). |
| Host `python` for schema inspection | Command unavailable. Retried successfully with `python3`. |
| Source lookup for `InvenTree/worker.py` | Path absent. Located the configuration in `InvenTree/setting/worker.py`. |
| `docker compose -f sqe/compose.yml exec -T server python sqe/tests/member2/m2_step1.py` | Exit 1. The main and shipment-omitted seeds timed out under the original 45-second subprocess limit. Four later scenarios ran and cleaned up. See [workflow.json](workflow.json). |
| `docker compose -f sqe/compose.yml exec -T server ps -eo pid,ppid,etime,args` | Confirmed fixture subprocesses continued progressing while the runner buffered the evidence file. |
| `docker compose -f sqe/compose.yml exec -T server python sqe/tests/member2/m2_step1.py main shipment-omitted` | Exit 0. Targeted retry with a 120-second fixture timeout and new scenario names. See [retry transcript](../m2-step1-02/workflow.json). |

A separate read-only `GET /api/user/me/?roles=true` with the runner's
HTTP helper returned 200 for each role and matched each configured account.
Both reported `is_staff=false` and `is_superuser=false`. Operator sales order
actions were `view, add, change`; reviewer reported `view`.
The output was restricted to role labels, account-match booleans and permission flags.

## Initial run results

| Case | HTTP | Persisted result |
| --- | --- | --- |
| Main seed; omitted-shipment seed | No request | Fixture subprocess timeouts before any fixture was returned. |
| Null shipment | 201 | Allocation of 4 with null shipment FK. Physical stock 10 and shipment still pending. |
| Empty shipment | 400 | No allocations; pending shipment and stock unchanged. |
| Operator setup of unchecked shipment | 201 | Pending unchecked shipment linked to an allocation of 4. |
| Unchecked shipment | 400 | Allocation, stock, and pending shipment unchanged. |
| Reviewer reads | 200 on all four GETs | Shipment, allocation list, line and stock visible. |
| Reviewer allocation | 403 | Zero allocations; original line, shipment and stock unchanged. |
| Operator setup of reviewer shipment | 201 | Pending checked shipment linked to an allocation of 4. |
| Reviewer completion | 403 | Allocation, stock and pending shipment unchanged. |

All four seeded scenarios reported zero remaining owned records after cleanup.

[Reproduction commands](../../../docs/member2/run-m2-step1.md) ·
[Source and runtime audit](../../../docs/member2/openapi-audit.md)

## Artifact integrity

The approved host and container schema captures were byte-identical under
`cmp`. The raw schema SHA-256 is
`92e2af5ea500a088a97497326de9b7a902ab8ce27ffa42780b08e8b0b27ea3e7`.
The initial workflow JSON SHA-256 is
`25eafb5ea650a9078a02b2af706968298caca51312a73ed4a750b868d37f3f50`.
The targeted retry JSON SHA-256 is
`23285193fa416dd0f69e2620fe00fae3a98d9ec25148ddfeb31597faf4a2482b`.

## Targeted retry results

| Case | HTTP | Task and persisted result |
| --- | --- | --- |
| Empty allocation items | 400 | Zero allocations and original snapshot unchanged. |
| Zero allocation | 400 | Zero allocations and original snapshot unchanged. |
| Quantity 11 against 10 available | 400 | Zero allocations and original snapshot unchanged. |
| Allocate 4 | 201 | Linked to the same shipment, with 10 physical, 4 reserved and 6 available. |
| Complete with an empty JSON object | 200 | Initially pending. Task GET returned 200 with `complete=true` and `success=true`. Shipment date 2026-11-27, line shipped 4, original stock row 6 and child stock row 4 assigned to the customer. |
| Repeat completion | 400 | Final snapshot identical to the preceding completed snapshot. |
| Omit shipment | 201 | Allocation of 4 with null shipment FK. Physical stock 10 and shipment still pending. |

Both retry fixtures reported zero owned records remaining. The final read-only
database count for synthetic sales orders matching the fixture name convention
and synthetic orders with a dated shipment was `0|0`.

Verification used `git diff --check`, Python AST and JSON parsing, raw schema
comparison, Draft 7 instance checks for the companion's OpenAPI 3.0 schemas
(converted nullable fields), request/response and snapshot checks, cleanup
matching, Markdown link checks and a local credential scan. The first companion
response check failed because the draft modeled nested `items` errors as
arrays. The recorded quantity errors use stringified indexes as object keys.
The companion was corrected and all observed bodies validated on the next check.
