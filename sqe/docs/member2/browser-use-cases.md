# M2 Playwright use cases

The actor in both cases is the shared non-staff Sales Order operator. Each
flow starts from a unique team fixture with a pending, checked S1, an open
order line for four units, and ten units in storage. The shared seed API
establishes one four-unit reservation. The browser performs the action under
test, and the shared fixture captures state and removes its owned records.
Neither use case sends the shipment or starts a worker task.

The documented M3 goals are creating allocations, sending shipments and
reviewer access. M2 instead uses the existing-reservation edit form and the
pending-shipment edit form. M3's tracking case sets its value while sending.
The M2 variant saves the value while the shipment remains pending. The later team
integration adds distinct M1 shipment-creation and readiness-checking goals; see
[M1 integration cases](../member1-use-cases.md). See the [M3 cases](../use-cases.md),
[team requirements](../test-basis.md) and [combined discovery](../../evidence/member2/m2-browser-final-01/combined-list.txt).

## UC-M2-01 · Revise a reservation before dispatch

Start on the order's Allocations tab. Open the seeded reservation's Edit
action and change its quantity. A successful edit keeps the allocation ID,
stock, shipment and line links. The warehouse keeps ten physical units and
the line stays unshipped. A rejection leaves the entire snapshot unchanged.

| Flow | Test ID | Browser action and expected outcome | Team requirements |
| --- | --- | --- | --- |
| Main | UC-M2-01-M | Change 4 to 3. Edit succeeds and availability increases to 7. | FR02, FR05, FR09, BR01–BR02, QR05 |
| Alternative 1 | UC-M2-01-A1 | Change 4 to 6. Edit succeeds and availability falls to 4. | FR02, FR05, FR09, BR01–BR02, QR05 |
| Alternative 2 | UC-M2-01-A2 | Change 4 to 2.5 on non-serialized stock. Edit succeeds and availability becomes 7.5. | FR02, FR05, FR09, BR01–BR02, QR05 |
| Exception 1 | UC-M2-01-E1 | Enter zero. Validation explains the positive-quantity rule and the reservation remains 4. | FR03, FR05, FR09, BR01, QR05 |
| Exception 2 | UC-M2-01-E2 | Enter 11. Validation explains that stock would be overallocated and the reservation remains 4. | FR04, FR05, FR09, BR01, QR05 |

The quantity rules complement the team's create-allocation cases on the
existing-allocation edit path. [Specification and executable cases](../../tests/member2/reservation-edit.spec.ts)

## UC-M2-02 · Maintain dispatch details on a pending shipment (supporting scenario)

Open Shipment Details and select Shipment Actions → Edit. Successful
changes survive a browser reload and reopening the edit form. The shared
snapshot independently checks reservation, physical stock, checked status
and shipped quantity. Rejected edits leave those records unchanged and the
field reloads with its starting value.

| Flow | Test ID | Browser action and expected outcome | Team requirements |
| --- | --- | --- | --- |
| Main | UC-M2-02-M | Rename S1 to S1-PACKED. The new reference survives reload and the shipment remains pending. | FR09, QR05, QR06 · supports FR06 preconditions |
| Alternative 1 | UC-M2-02-A1 | Save a carrier tracking number. Its value survives reload and dispatch state stays pending. | FR09, QR05, QR06 · supports FR06 preconditions |
| Alternative 2 | UC-M2-02-A2 | Save an HTTPS logistics link. It survives reload with the reservation intact. | FR09, QR05, QR06 · supports FR06 preconditions |
| Exception 1 | UC-M2-02-E1 | Clear the required reference. The form explains the failure and S1 survives reload. | FR09, QR05, QR06 · preserves FR06 preconditions |
| Exception 2 | UC-M2-02-E2 | Enter a malformed link. The form explains the failure and the link remains blank. | FR09, QR05, QR06 · preserves FR06 preconditions |

The team test basis has no direct functional requirement to edit reference,
tracking or link while a shipment is pending. Treat this case as a supporting
scenario for FR06's checked-pending preconditions and for QR05–QR06, with FR09
covering the operator's permitted workflow write. It does not claim direct FR06
completion coverage. Sending and checking remain in the existing M3 and M2 API
suites. The later M1 integration goals are shipment creation and readiness checking,
documented separately in the team use-case inventory.
[Specification and executable cases](../../tests/member2/shipment-details.spec.ts)
