# SQE team verification

Team-owned tests, evidence and documentation live here, separate from upstream tests.
Member 3 owns browser infrastructure, two use cases, accessibility and defensive security.
Performance and recovery implementation belong to Member 2 under the proposed team guide.
The original assignment remains authoritative.

Start with the [Member 3 report](docs/member3-report.md),
[requirement checklist](docs/member3-checklist.md) and [run instructions](docs/run-instructions.md).
The [consolidated execution record](evidence/verification/member3-final/summary.md) selects the
latest execution of each case: **13/13 passed**, covering ten specified flows and three
reviewer cases. The full passive run passed 11/13; the corrected six-case rerun passed 6/6.
These are explicitly separate runs, with earlier failures retained. Every selected case
records zero remaining owned data after cleanup and a verified non-staff actor.

## Baseline

- Team repository: https://github.com/Shayan-Tariq185/SQE-InvenTree
- Upstream: https://github.com/inventree/InvenTree
- Licence: MIT, see [LICENSE](../LICENSE).
- Baseline commit: `7933454b8916574c4bda2c1323dfe0b8f6fccb5b`.
- Branch inspected: `member3/browser-accessibility-security`.
- Starting working tree: only `project-brief/` untracked.
- Date: 21 November 2026, Asia/Karachi.
- No Git mutations are performed by the assistant. Member 3 reviews and commits their work.

## Stage checklist

- [x] Read both briefs, AGENTS.md, CONTRIBUTING.md, security policy and threat model.
- [x] Record baseline, inspect Docker, frontend and upstream test setup.
- [x] Build source baseline and run local application with persistent storage and worker.
- [x] Exercise allocation and completion in the real browser and read back stored records.
- [x] Finalize two use cases against observed behavior.
- [x] Provide independent login, role, seed and cleanup fixtures.
- [x] Automate all main, alternative and exception flows with UI and persistence assertions.
- [x] Verify explanatory rejection, correction, focus order and keyboard submission.
- [x] Run Lighthouse and full axe scans on both screens before improvement.
- [x] Improve one screen and preserve both tools' before and after evidence.
- [x] Inventory routes/data, automate and record role access decisions.
- [x] Observe both workflows through passive ZAP and corroborate two controls.
- [x] Audit dependencies and preserve checked versions.
- [x] Complete findings, risks, traceability, monitoring, report sections and viva notes.
- [ ] Integrate teammate tests when supplied; combined six-use-case report remains a team task.

The selected image improvement is verified by both tools: shipment accessibility rises
78 -> 84, with no new rule groups. Other accessibility barriers and contextual security/
dependency findings remain in the reports. Completion of this contribution is not an
unrestricted production release recommendation. Human review, actual human effort, personal
viva preparation, Git actions and the combined team submission remain explicitly outstanding.

## Evidence policy

Only actual tool output counts as execution evidence. A test file is not a passing test.
Failures, blocked checks and unverified work must remain explicit. Keep baseline and improved
accessibility runs in separate directories. Never replace raw reports with edited results.
Authentication storage, tokens and local credentials are private runtime files and must not
be committed. Use synthetic records and local test accounts only.
Public text artifacts are checked for known private values. Three old failure snapshots
needed explicitly marked redaction; unedited originals are private and a public hash manifest
records the change. Test results are not rewritten. The final evidence/service review is
in [final-handoff.stdout.txt](evidence/checks/final-handoff.stdout.txt).

## Initial setup observations

The repository's development Dockerfile builds Python dependencies and the React frontend
from the source tree. The development Compose file needs the repository root as its project
directory because its context, mounts and env-file paths are relative to that root.
The production Compose file instead uses a release image, PostgreSQL, Redis and Caddy.
For baseline evidence, the source under test must match the recorded commit.

The frontend uses Yarn, Vite, React, Mantine, Lingui and Playwright. Upstream Playwright starts
several services and assumes its own accounts and dataset; our test configuration must not
load its global setup or share mutable upstream records. This machine initially has Node
26.13.1, npm 11.20.0, Docker Engine 29.9.3 and Compose 5.7.0, but no installed Python or Yarn.
PowerShell blocks `npm.ps1`; use `npm.cmd` without changing the machine's execution policy.

## Viva explanations

A baseline is the exact source version used for comparison. A fixture prepares a known test
state and removes only its own records afterwards. A browser assertion checks what a user
sees; reading the API or database checks that the change really persisted. Allocation reserves
stock; completion uses that allocation to ship it. Completion is asynchronous in this source,
so the test waits for the task's final visible state and then reads the stored records.
