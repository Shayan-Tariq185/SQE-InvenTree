# Reproduce M2 Step 1

Use the team's existing local Compose installation and account provisioning
from the [SQE run instructions](../run-instructions.md). Run from the repository
root. The runner uses Basic over loopback inside the server container and uses
the shared fixture script for seeding, snapshots and cleanup. It requires the
existing worker and the bootstrap configuration with shipment checking enabled.

```bash
pin=7933454b8916574c4bda2c1323dfe0b8f6fccb5b
git diff --exit-code "$pin" -- src/backend tasks.py
git rev-parse HEAD:src/backend "$pin:src/backend"
docker compose -f sqe/compose.yml ps
docker compose -f sqe/compose.yml up -d
docker compose -f sqe/compose.yml exec -T server curl -fsS -o /dev/null -w '%{http_code}\n' http://localhost:8000/api/

run=sqe/evidence/member2/m2-step1-local-02
mkdir "$run"
docker compose -f sqe/compose.yml exec -T server curl -fsS --max-time 60 'http://localhost:8000/api/schema/?format=json' > "$run/openapi.raw.json"
docker compose -f sqe/compose.yml exec -T server python sqe/tests/member2/m2_step1.py > "$run/workflow.json"
sha256sum "$run/openapi.raw.json" "$run/workflow.json"
```

Choose a fresh label and stop if `mkdir` fails. Allow a few minutes for the
fixture subprocesses. Each fixture invocation has a 120-second timeout.
HTTP requests have individual timeouts and the task
poll has a 45-second deadline. A nonzero runner exit preserves genuine
results in the JSON. Use fixture names in the transcript to investigate.
If completion state is unresolved, the runner records deferred cleanup.
Confirm the associated task is settled before running the existing
`scenario.py cleanup <scenario-name>` in the server container for that specific
fixture. For a successful run, six cleanup records should each report zero
remaining owned records. Pass case names to the runner to target a retry,
for example `main shipment-omitted`. The team fixture cleanup removes scenario business
records. The server retains its normal task and audit history.

The transcript records role aliases, request method and path, JSON request and
response bodies, HTTP status, persisted snapshots and cleanup results.
Authentication headers stay in the runner process. The raw schema is captured
separately and its paths, schemas and security scheme descriptions are public
API metadata.

[Endpoint inventory](endpoint-inventory.md) · [OpenAPI audit](openapi-audit.md) ·
[Recorded run](../../evidence/member2/m2-step1-01/run.md)
