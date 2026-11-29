# Running the Member 3 contribution

Use PowerShell and Node/npm plus a running Docker Desktop Linux engine. Commands below
assume the repository root unless a different directory is stated. Use npm.cmd because this
machine's PowerShell execution policy blocks npm.ps1. No global Python, Yarn or policy
change is required. Do not run a second copy on the same ports while a run is active.

## Install and start the source application

```powershell
Set-Location 'C:\Users\PC\Desktop\5th Semester\Software Quality Engineering\Project\SQE-InvenTree'
Push-Location sqe
npm.cmd ci --no-fund --no-audit
node scripts/prepare.mjs
node node_modules/@playwright/test/cli.js install chromium
node scripts/build-image.mjs
Pop-Location
docker build --target sqe_backend --tag sqe-inventree:baseline --file sqe/.runtime/Dockerfile.backend .
docker compose -f sqe/compose.yml up -d
docker compose -f sqe/compose.yml ps
Push-Location src/frontend
node ../../sqe/node_modules/yarn/bin/yarn.js install --frozen-lockfile --non-interactive
node ../../sqe/node_modules/yarn/bin/yarn.js run compile
node ../../sqe/node_modules/yarn/bin/yarn.js run dev --host 127.0.0.1 --port 5173 --strictPort
```

Keep that frontend terminal running. Open http://localhost:5173/web/login for the real UI.
The backend is http://localhost:8000. Account credentials are generated under the ignored
`sqe/.runtime/accounts.json`; fixtures read them locally. The bootstrap creates two non-staff
roles and a separate seed account. Tests do not use the seed account as a workflow actor.

The backend-only recipe reuses the upstream Dockerfile's base/system/hash-locked Python
dependency stages. Vite provides the frontend from this checkout. The dedicated Compose
project is `sqe-member3`, with its own database and application-data volumes. Source is
mounted read-only; writable configuration/media live outside it at `/sqe-data`.

## Execute browser tests

In a second terminal from the repository root:

```powershell
Set-Location sqe
node scripts/run-browser.mjs member3-local-01
```

Choose a new label for every run. Existing evidence is never overwritten. The runner saves
source hashes, the JSON result, screenshots/state attachments and the HTML report under
`evidence/browser/<label>/`. It runs one Chromium worker and zero retries. A nonzero exit
must be investigated and retained.

To consolidate this Member 3 evidence and validate public text artifacts, use fresh labels:

```powershell
node scripts/summarize-browser.mjs member3-review-01 passive-02 allocation-correction-01
node scripts/validate-evidence.mjs evidence-review-01
```

The summary selects the latest result for each test from runs in the supplied order; it
does not convert an earlier failed full run into a pass. It checks the thirteen Member 3
cases, non-staff identities and cleanup attachments. The privacy check searches known private
values and validates local documentation links; human review of screenshots/binary content
remains necessary. Three old error snapshots needed explicit credential redaction; their
unedited originals are private and the public hash/provenance manifest is retained.

For a selected viva demonstration:

```powershell
node scripts/run-browser.mjs viva-correction-01 --grep 'UC-M3-01-E2'
node node_modules/@playwright/test/cli.js show-report evidence/browser/viva-correction-01/html
```

Normal tests create a unique scenario per case and remove only that scenario in teardown,
including after assertion failures. Cleanup is asserted and recorded. There is no dependence
on test order, upstream demo data or another member's earlier run. Completion waits for the
worker's actual persisted result and visible confirmation.

## Passive ZAP

Download the official bare image:

```powershell
docker pull ghcr.io/zaproxy/zaproxy:bare
```

From `sqe/`, keep a third terminal running:

```powershell
node scripts/local-relay.mjs
```

Start ZAP once:

```powershell
node scripts/start-zap.mjs
```

If the named container already exists but is stopped, use `docker start sqe-member3-zap`
instead. If it is already running, proceed to the run command. The localhost relay accepts
only the frontend/backend task ports and preserves the application's localhost URLs.

```powershell
node scripts/run-browser.mjs member3-passive-01 --zap
node scripts/collect-zap.mjs member3-passive-01
```

The runner creates a fresh named ZAP session, sets safe mode, disables active scanners and
limits passive scanning to authentication, selected workflow APIs and task screens. It does
not run a spider or attack scan. Collect each run before starting the next. Public exports
are explicitly redacted derivatives; private unredacted tool data and ZAP sessions remain
under ignored `.runtime/`. Do not commit passwords, API keys, cookie values or raw sessions.
If an export fails, retain it and choose a fresh export label for another attempt, for example
`node scripts/collect-zap.mjs member3-passive-01 member3-passive-export-02`. Do not start a new
ZAP session before collecting the run you need. The collector counts unique ZAP IDs and
preserves any overlapping pagination entries in the private raw data.

## Accessibility before and after

Historical paired evidence is already provided. To reproduce the original/improved source
comparison, first review and commit your local changes yourself. With no browser test run
active, restore only the three frontend files to the recorded baseline:

```powershell
git restore --source 7933454b8916574c4bda2c1323dfe0b8f6fccb5b -- src/frontend/src/components/images/ApiImage.tsx src/frontend/src/components/details/DetailsImage.tsx src/frontend/src/pages/sales/SalesOrderShipmentDetailsPanel.tsx
Push-Location sqe
node scripts/accessibility.mjs before-viva
Pop-Location
git restore --source HEAD -- src/frontend/src/components/images/ApiImage.tsx src/frontend/src/components/details/DetailsImage.tsx src/frontend/src/pages/sales/SalesOrderShipmentDetailsPanel.tsx
Push-Location sqe
node scripts/accessibility.mjs after-viva
node scripts/compare-accessibility.mjs before-viva after-viva comparison-viva
Pop-Location
```

These Git commands are for you to run after committing the improved source. Vite reloads
the selected source between phases. Both phases share the same synthetic accessibility
records. Each screen receives Lighthouse accessibility/best-practices/SEO reports, a full
axe report and screenshots; open dialogs receive additional full axe scans. The comparison
counts overlapping findings once per rule/screen and checks that both tools remove the
chosen image-alt finding. Remaining violations stay visible in the reports.

## Dependency audits and source checks

From `sqe/`, a fresh frontend audit can be captured with:

```powershell
node scripts/capture.mjs dependencies/frontend-audit-viva node node_modules/yarn/bin/yarn.js --cwd ../src/frontend audit --json
```

For pip-audit use a fresh output directory and the disposable auditor script. From the
repository root:

```powershell
$sqeRepo = (Get-Location).Path
$sqeAudit = Join-Path $sqeRepo 'sqe/evidence/dependencies/backend-viva'
New-Item -ItemType Directory $sqeAudit
docker run --rm --entrypoint /bin/bash -v "${sqeRepo}:/repo:ro" -v "${sqeAudit}:/evidence" sqe-inventree:baseline /repo/sqe/scripts/audit-backend.sh
```

An audit finding produces a nonzero exit; this is evidence requiring triage, not a reason to
delete the report. Tool versions and checked package inventories accompany the original runs.

The full frontend type check is:

```powershell
node src/frontend/node_modules/typescript/bin/tsc -p src/frontend/tsconfig.json --noEmit
```

Use the repository's pinned Biome 1.9.4 for the three modified frontend files. The original
verification and normalization are preserved under `evidence/checks/`. Keep pre-commit hooks
enabled when you commit.

From the repository root, the exact formatter check is:

```powershell
npm.cmd exec --yes --package=@biomejs/biome@1.9.4 -- biome check src/frontend/src/components/images/ApiImage.tsx src/frontend/src/components/details/DetailsImage.tsx src/frontend/src/pages/sales/SalesOrderShipmentDetailsPanel.tsx
```

The original execution used the same pinned tool from its local cache. Recorded tool versions,
image digests and the actual running backend image ID are in [tool-versions.md](tool-versions.md).

## Teammate integration

Members 1 and 2 should put their own tests under `sqe/tests/member1/` and `member2/`, import
`test`/`expect` from `../../shared/fixtures`, and use `caseData`, `role` and `seedArgs`.
For example, `test.use({ seedArgs: ['--required', '10'] })` creates the boundary scenario;
`test.use({ role: 'reviewer' })` selects the read-only account. Shared workflow and API helpers
are in `shared/`. The same runner includes all these files in one report automatically.
Each teammate must specify distinct goals and assert both visible results and persisted
state; passing upstream tests do not count as team cases.

## Stop and restart

Stop the Vite/relay terminals with Ctrl+C when finished. `docker compose -f sqe/compose.yml down`
stops the application while preserving its dedicated volumes. `docker stop sqe-member3-zap`
stops the observer. Restart the application with the earlier Compose/frontend commands.
No whole-database purge or unrelated Docker cleanup is part of the test reset procedure.

Three intentional examples remain: discovery order/shipment 1 is completed, accessibility
order 2 is available for allocation, and shipment 3 is pending with a four-unit allocation.
Their state is recorded in the private discovery/accessibility state files and public scan
reports. Normal tests never reuse these records. The orphan from the interrupted run was
removed by exact scenario name, with cleanup evidence under `evidence/checks/`.

## Human Git actions

After reviewing the code, reports, AI record and evidence privacy:

```powershell
git status --short
git diff --check
git diff -- src/frontend/src/components/images/ApiImage.tsx src/frontend/src/components/details/DetailsImage.tsx src/frontend/src/pages/sales/SalesOrderShipmentDetailsPanel.tsx
git add sqe
git commit -m "Add Member 3 browser accessibility and security verification"
git add src/frontend/src/components/images/ApiImage.tsx src/frontend/src/components/details/DetailsImage.tsx src/frontend/src/pages/sales/SalesOrderShipmentDetailsPanel.tsx
git commit -m "Provide alternative text for shipment customer images"
git push origin member3/browser-accessibility-security
```

Review before executing. AGENTS.md requires human review before a PR and forbids AI-generated
issues. No commit, push, issue or PR is performed by the assistant. Members 1 and 2's missing
tests, CI/PR evidence and the final combined PDF/ZIP remain team integration work.

## Team integration verification, 29 November

The previous Git example describes the historical Member 3 contribution. Do not
repeat it blindly: both partner trees and additional integration fixes are now
materialized locally. Wait until browser execution finishes before switching,
stashing, pulling or merging this checkout. The user performs all Git actions.

The accepted Member 1 runs use separate container tool directories. To recreate
them after starting the application, from the repository root:

```powershell
docker compose -f sqe/compose.yml exec -T server python -m pip install --target /sqe-data/team-test-deps coverage==7.13.4 parameterized==0.9.0
docker compose -f sqe/compose.yml exec -T server python -m pip install --target /sqe-data/team-standard-tools cosmic-ray==8.9.0 pytest==9.2.0 pytest-django==4.14.0
node sqe/scripts/run-member1-unit.mjs local-unit-01 --pytest
node sqe/scripts/export-member1-coverage.mjs local-unit-01
node sqe/scripts/summarize-member1-coverage.mjs local-unit-01 --allow-documented-defense
node sqe/scripts/run-member1-mutation.mjs final local-mutation-01 --review
node sqe/scripts/run-cosmic-member1.mjs prepare local-cosmic-01
node sqe/scripts/run-cosmic-member1.mjs execute local-cosmic-01
node sqe/scripts/run-member2-api.mjs local-api-01
node sqe/scripts/audit-final-api.mjs local-api-01
```

Always select fresh labels. Mutation execution takes longer than a unit run.
The named-tool comparison inventory and custom fault models have separate scopes
and denominators. Raw coverage remains below 100%; the sole unreachable path has
a narrow source-bound defense, which needs human review.

With Vite running, from `sqe`:

```powershell
$env:SQE_SCENARIO_TIMEOUT_MS='180000'
$env:M2_FORM_OPTIONS_TIMEOUT_MS='90000'
node scripts/run-browser.mjs local-team-01 --require-runtime-source
node scripts/verify-team-browser.mjs local-team-01
node node_modules/@playwright/test/cli.js show-report evidence/browser/local-team-01/html
```

The team audit requires 33 cases, all 30 unique specified flows, verified non-staff
roles and zero owned records after cleanup. The optional M2 timeout changes the
real form-metadata request wait only; it does not mock business responses.
Restart the server/worker after backend edits so the strict runtime-source proof
matches the source under test. Do not close test processes or end VmmemWSL during
execution. `team-final-01` was interrupted and is not accepted as a complete run.

See `team-ci-integration.md` for Sonar and required-check owner setup. A local
passing run or YAML audit does not prove a GitHub merge is blocked.
