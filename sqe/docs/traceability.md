# Member 3 requirement and evidence traceability

The [use-case specifications](use-cases.md), [test basis](test-basis.md) and
[risk register](risks-and-plan.md) define the IDs below. An automated case only provides
passing coverage when its corresponding execution passes. Failed histories remain in the
raw browser reports. The consolidated execution record explicitly states its source runs.

| Requirement | Executable cases / assessment | Visible and persisted evidence | Risk |
| --- | --- | --- | --- |
| FR01 selected line/stock | All UC-M3-01 flows | Selected synthetic row, allocation dialog, original stock and line IDs | P01 |
| FR02 valid allocation and shipment link | UC-M3-01-M/A1/A2; UC-M3-02-M | Confirmation; exactly one allocation with original line/stock/shipment IDs and correct quantity | P01 |
| FR03 positive quantity | UC-M3-01-E1 | Quantity must be positive; POST quantity 0/HTTP 400; complete snapshot unchanged | P01 |
| FR04 available-stock limit and correction | UC-M3-01-E2 | POST 11/HTTP 400 with available 10 error; unchanged state; corrected 4 succeeds | P01 |
| FR05 reserve without reducing physical stock | UC-M3-01-M/A1/A2/E2 | Physical 10; reserved quantity 4/2/10; shipped 0; pending date | P02 |
| FR06 completion and metadata | UC-M3-02-M/A1/A2/E2 | Sent toast/status, action removed; date, line shipped total, same allocation ID and correct customer/location/totals | P02 |
| FR07 empty shipment | UC-M3-02-E1 | Explanatory rejection; unchanged stock/line/shipment snapshot | P03 |
| FR08 check-required shipment | UC-M3-02-E2 | Unchecked rejection and unchanged snapshot; Check action; successful send and stored checked/sent state | P03 |
| FR09 role enforcement / QR02 | AC01/AC02 in workflow main cases; AC03/AC04 reviewer denies; AC05/AC06 reviewer reads | Non-staff role attachment, 403 permission responses, no denied write changes, visible allowed screens and operator writes | P04 |
| FR10 keyboard | UC-M3-01-M; UC-M3-02-M | Assertions for each Tab destination, Enter on focused Submit, visible success and stored postconditions | P05 |
| QR01 accessibility improvement | `scripts/accessibility.mjs`, `compare-accessibility.mjs` | [Before](../evidence/accessibility/before-steady/), [after](../evidence/accessibility/after/), [deduplicated comparison](../evidence/accessibility/comparison/findings.json), [findings/root causes](findings.md) | P05 |
| QR03 passive security and controls | Passive-02 during workflows; role tests; `check-csrf.mjs`; `security-controls.mjs` | [Passive summary](../evidence/security/passive-02-v3/summary.json), [CSRF denials/unchanged state](../evidence/security/csrf-control.json), [cookie attributes](../evidence/security/session-controls.json), [runtime config](../evidence/security/runtime-configuration.stdout.txt), [source/triage](security.md) | P06 |
| QR04 dependencies | Yarn audit, pip-audit and running-package comparison | [Audit review and exact inventories](dependency-audit.md) | P07 |
| QR05 reusable fixtures and genuine evidence | `shared/fixtures.ts`, `environment.mjs`, `session-login.mjs`, `scenario.py` | Per-case role/scenario/cleanup attachments, zero retries, raw histories and source hashes | J01 |
| QR06 reporting and shared contributions | [Report](member3-report.md), [plan/monitoring](risks-and-plan.md), [findings](findings.md), [run instructions](run-instructions.md), [AI record](../ai-use.md), [checklist](member3-checklist.md) | Linked raw outputs, retained failures, declared limits and human/team handoff | J02 |

Source files: [allocation cases](../tests/member3/allocation.spec.ts),
[completion cases](../tests/member3/completion.spec.ts), [reviewer cases](../tests/member3/access.spec.ts)
and [shared assertions](../shared/workflows.ts). The main completion case creates its own
browser allocation, so the same-shipment relationship is verified without depending on the
allocation test having run first. Alternative/exception completion preconditions use the
normal allocation API with a separate seed identity.

Coverage boundaries: these are the ten specified Member 3 flows, not all InvenTree behavior.
Concurrent completion, load/recovery, cross-object tampering and teammate goals require
their own tests. Full axe scans preserve incomplete/manual checks; they do not certify
screen-reader usability or WCAG conformance. Human defect triage determines confirmed
defect counts before the team calculates density/Pareto or release acceptance.

## Member 2 requirement evidence

The [M2 checklist](member2/m2-checklist.md) and [final review packet](member2/m2-final-review.md)
link the endpoint and schema audit, generation and changed-constraint demos,
final API regression, k6 and controlled recovery. The [M2 browser flow map](member2/browser-use-cases.md)
links FR02–FR05, FR09, BR01–BR02, QR05 and QR06 to the existing-reservation and
pending-shipment edit paths. The fresh combined list discovers all ten M2 and
thirteen M3 tests. The fresh `m2-ui-final-01` run collected and passed all ten
M2 flows with zero skips or failures and per-case role/cleanup verification.
One separate M3 regression passed after the shared snapshot was extended;
discovery of the other M3 cases is not execution. M1 overlap remains provisional
because its case inventory was unavailable. Unowned inventory rows are retained
and listed in the M2 fixture ownership audit.
