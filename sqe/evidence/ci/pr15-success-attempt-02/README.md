# Actual successful fix PR run, attempt 2

Source: public GitHub REST API, saved unchanged in structure with UTF-8 JSON
serialization. No token was used for these read-only responses.

Run: https://github.com/Shayan-Tariq185/SQE-InvenTree/actions/runs/46273425914
Fix revision: `3ba34ef0c5ace781118f1afafd8f6f9e7adc5275`.

`run.json` records attempt 2, conclusion success. `jobs.json` records success for
Real team verification, Sonar analysis and enforced quality gate, and Required SQE
gate. The main-only deployment is skipped on this PR, as configured.

All real verification steps passed in attempt 1, including unit/coverage, custom
mutation, Cosmic Ray, generated API tests, frontend compilation and all members'
browser cases. Sonar configuration validation failed before scanning in attempt 1.
The owner supplied the settings and reran only failed jobs. Attempt 2 reused the
successful verification job/artifacts and passed Sonar and the aggregate gate.
This is not a claim that successful tests were executed twice.

`artifacts.json` records the genuine artifact names/IDs. Downloading their ZIPs
through the unauthenticated API returned 401; no downloaded artifact contents are
claimed here. Original local execution evidence remains separately available.

The separate push run 46273420601 initially failed Sonar configuration and is
retried separately. Its outcome must not be inferred from this successful PR run.
