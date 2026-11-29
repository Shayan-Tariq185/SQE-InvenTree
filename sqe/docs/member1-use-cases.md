# Member 1 integration use cases

These supporting goals replace the submitted duplicate allocation/completion goals.
M1 creates a pending shipment and records readiness; M2 edits reservations and pending
shipment details; M3 creates the stock reservation and completes dispatch. The selected
business workflows remain allocation to a pending shipment and completion of that same
shipment. Original M1 work is retained in branch history. These integration additions
were completed with Shayan and AI assistance and need human review.

## UC-M1-01: create a pending shipment

Actor: non-staff sales operator. Trigger: another consignment is needed for an order.
Requirements: FR01/FR06 setup; added FR11: an authorized operator can create a pending
shipment with a required reference unique within the order and optional metadata.
Risks: P01/P02/P03.

Preconditions: authenticated operator with sales add permission; a fresh synthetic
order with stock and pending shipment S1; no allocation or shipped quantity. Every
flow owns independent records.

| Flow / test ID suffix | Steps and visible outcome | Persisted postconditions |
|---|---|---|
| M | Open order Shipments, Add shipment, enter M1-MAIN, submit; observe Shipment created and new row after reload | Exactly one additional pending shipment belongs to the order; no checker or completion date |
| A1 | Create a unique reference with tracking/invoice details; observe success and row | Exact tracking and invoice values saved; remains pending |
| A2 | Create a unique reference with HTTPS logistics link; focus Submit and press Enter; observe success and reloaded row | Exact link saved; remains pending |
| E1 | Enter existing reference S1 and submit; observe uniqueness error | No extra shipment and complete prior state unchanged |
| E2 | Clear required reference and submit; observe required/blank error | No extra shipment and complete prior state unchanged |

All success flows additionally assert existing shipments, lines, stock and allocations
unchanged. Automation: `../tests/member1/create-shipment.spec.ts`, one case per flow;
IDs are UC-M1-01-M/A1/A2/E1/E2. Screenshots, ORM snapshots and cleanup receipts are saved.

## UC-M1-02: record readiness verification

Actor: non-staff operator; read-only reviewer for the denied action. Trigger: verify
shipment contents before dispatch. Requirements: FR06/FR09; added FR12: authorized users
can check, uncheck and recheck pending shipments; completed screens expose no checking
action. Risks: P02/P03/P04. Checking alone must not move stock or dispatch goods.

Preconditions: fresh synthetic order and unchecked pending shipment; authenticated role
independently verified by the fixture. Only the flows needing allocation/completion seed
those extra preconditions. The completion policy requires a readiness check.

| Flow / test ID suffix | Steps and visible outcome | Persisted postconditions |
|---|---|---|
| M | Open shipment detail, Actions / Check, review confirmation, focus Submit and press Enter; observe checked success and Checked after reload | checked_by equals actual operator ID; shipment stays pending; other saved fields and quantities unchanged |
| A1 | With four units already allocated, check shipment and observe success | Checker saved; exact allocation and stock remain unchanged |
| A2 | Check, Uncheck and confirm, then verify and Check again; observe both success messages | Intermediate checker null; final checker operator; remains pending with original quantities |
| E1 | Reviewer sees Not Checked but no Check/Uncheck actions; a forged write using the same valid browser session is rejected with HTTP 403 and a permission response | Complete saved snapshot unchanged; still unchecked |
| E2 | Open a genuinely completed shipment, observe Shipped and inspect Actions; Check and Uncheck unavailable | Completed state and exact stock/allocation snapshot unchanged |

Automation: `../tests/member1/check-shipment.spec.ts`, one case per flow with IDs
UC-M1-02-M/A1/A2/E1/E2. Privileged seed requests establish E2's preconditions by the real
allocation/check/asynchronous completion API; covered actions use browser actor sessions.
E2 proves a UI state guard, not a universal server prohibition on editing checked_by.

All ten cases reuse shared login/role/seed/cleanup fixtures. Discovery passed separately
in `m1-discovery-03` and is retained outside acceptance discovery in
`../discovery/member1/preparation.spec.ts`. The ten-flow acceptance run's actual JSON
must establish execution status; this specification itself does not claim a pass.
