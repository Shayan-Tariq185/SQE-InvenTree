# Member 3 use case specifications

Both use cases describe behavior verified against baseline commit
`7933454b8916574c4bda2c1323dfe0b8f6fccb5b`. Expected exception behavior also follows the
source rules in [the test basis](test-basis.md); executed test results determine whether it
actually passes. Each flow has its own independently seeded scenario and executable test ID.

## UC M3 01 Allocate stock to a pending shipment

**Goal:** reserve the chosen stock for shipment S1. **Primary actor:** Sales Order operator,
an active non-staff user with Sales Orders write permission and stock/part/location read
permissions. **Trigger:** select the synthetic order line and open Allocate Stock.

**Preconditions:** local application and worker are running; a saleable, non-serialized part
has 10 unallocated units in one location; an open sales order has a line requiring 4 units;
shipment S1 belongs to that order and has no shipment date. No other test owns these records.
For A2 the line requires 10 units. BR01/BR02 apply; requirements FR01-FR05; risks P01/P02/J01.

**Main flow M:**

1. Open the order's Line Items screen; select the synthetic line.
2. Open Allocate Stock. Select the matching stock item and shipment S1 (the application
   auto-selects them when each is the only matching record).
3. Enter quantity 4 and submit.
4. Observe “Stock items allocated”; read the persisted allocation, line, shipment and stock.

**Success postconditions:** one allocation for 4 connects the original line, stock and S1.
Physical stock remains 10 in storage; the reserved quantity is 4 and available quantity 6.
Shipped quantity remains zero and the shipment remains pending.

| Flow | Divergence and steps | Visible result | Persisted postconditions | Executable ID |
| --- | --- | --- | --- | --- |
| A1 Partial allocation | At step 3 enter 2; submit | Allocation confirmation | One reservation for 2; physical 10, available 8, shipped 0, pending shipment | UC-M3-01-A1 |
| A2 Exact available boundary | Start with line quantity 10; enter 10 and submit | Allocation confirmation | One reservation for 10; physical 10, available 0, shipped 0, pending shipment | UC-M3-01-A2 |
| E1 Zero quantity | At step 3 enter 0; submit | “Quantity must be positive” in the dialog | No allocation; stock 10, shipped 0, shipment date null; complete snapshot unchanged | UC-M3-01-E1 |
| E2 Excess stock then correction | Enter 11; submit; read error and unchanged state; replace with 4 and submit again | Error identifies available quantity 10; then allocation confirmation | Rejection changes nothing. Correction creates exactly one reservation for 4, stock remains 10, available 6 | UC-M3-01-E2 |

**Failure postconditions:** rejected input creates no reservation and changes no shared record.
The error identifies the value to correct; the user remains in the form. Cleanup removes only
this scenario after its evidence has been captured. Main executable ID is UC-M3-01-M.

## UC M3 02 Complete the same shipment

**Goal:** send the stock reserved by UC M3 01. **Primary actor:** the same operator role.
**Trigger:** open Shipment Details for S1 and choose Send Shipment.

**Preconditions:** the same local environment; a pending S1 containing one allocation for
4 units from 10 physical units, linked to the original order line. The shipment is checked
and `SALESORDER_SHIPMENT_REQUIRES_CHECK=True`. Main flow creates the allocation through
the browser in the same executable test; other flows establish this precondition with the
normal allocation API. A2 reserves all 10. E1 deliberately has no allocation; E2 is unchecked.
BR03/BR04 apply; FR06-FR10; risks P02/P03/P05/P08/J01.

**Main flow M:**

1. Create the allocation through UC M3 01's browser action and retain its allocation ID.
2. Open S1's Shipment Details. Observe Pending and Checked; choose Send Shipment.
3. Keep the displayed shipment date. Navigate through the completion form using Tab.
   Assert focus order: shipment date, date-clear control, tracking number, invoice number,
   link, Cancel, Submit. Press Enter while Submit has focus.
4. Wait for the background operation. Observe “Shipment completed successfully” and Shipped;
   Send Shipment is no longer offered. Read the persisted records.

**Success postconditions:** S1 has the selected date; the original line reports shipped 4;
the original allocation ID still belongs to the same line and shipment and now refers to
the shipped stock item. Four units have the customer/order assigned and no storage location;
6 remain in the original location. Total units across original and shipped records remain 10.

The completion date and metadata fields are optional/defaulted in this baseline API. The
keyboard check covers every completion input and both footer buttons; allocation's required
stock/quantity controls receive an additional focus-order check in the browser suite.

| Flow | Divergence and steps | Visible result | Persisted postconditions | Executable ID |
| --- | --- | --- | --- | --- |
| A1 Tracking and invoice | At step 3 enter SQE-TRACK-4 and SQE-INV-4; submit | Completion confirmation, Shipped, both metadata values shown | Main stock/line/allocation postconditions plus exact tracking/invoice values | UC-M3-02-A1 |
| A2 All physical stock | Start with an allocation of all 10; submit completion | Completion confirmation and Shipped | Shipped 10, warehouse remainder 0; original stock row assigned to customer, no extra remainder/split row; total 10 | UC-M3-02-A2 |
| E1 Empty shipment | Start without allocations; submit completion | “Shipment has no allocated stock items” | Entire snapshot unchanged: no allocation, shipped 0, stock 10, shipment pending | UC-M3-02-E1 |
| E2 Check required then correction | Start with allocation but no checked-by; submit; cancel after error; use Shipment Actions > Check and submit; reopen completion and send | “Shipment must be checked before it can be completed”; checking confirmation; then completion confirmation and Shipped | Initial rejection changes nothing; checking stores operator ID; final stock 6 in storage/4 shipped with same allocation | UC-M3-02-E2 |

**Failure postconditions:** the pending date, stock, allocation and shipped quantities remain
unchanged after rejection. Main executable ID is UC-M3-02-M. These ten flow cases are counted
once each; shared helper calls and repeated assertions are not extra cases.

## Browser baseline evidence

The initial real allocation and completion are preserved under
[discovery/allocation-success](../evidence/discovery/allocation-success/) and
[discovery/completion-success](../evidence/discovery/completion-success/), including browser
screenshots, HTTP response bodies, focus observations and database snapshots. The completion
response initially said `pending: true`; the final snapshot and UI established actual completion.
The formal test runs and access checks are separate from this exploratory evidence.

During team integration, Member 1 shipment creation/readiness checking and Member 2
reservation/shipment-details editing provide the other four supporting goals.
The shared runner includes all six under `sqe/tests/`. Historical Member 3 evidence
remains separate from the final combined acceptance run and does not prove it passed.
