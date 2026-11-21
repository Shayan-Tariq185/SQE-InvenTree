# Sales Orders test basis

This contribution checks stock allocation to a pending shipment and completion of that same
shipment. The original assignment, pages 1, 2 and 4, supplies the assessment requirements.
The team guide assigns Member 3 browser infrastructure, two use cases, accessibility and
security, plus shared risk and progress contributions. Performance and recovery implementation
belong to Member 2. Every member still needs to understand the complete submission.

## Shared records

The example starts with 10 physical units of a synthetic, saleable, non-serialized part and an
order line for 4 units. Workflow 1 creates an allocation tied to that line, stock item and pending
shipment. It reserves 4 without shipping them. Workflow 2 consumes that exact allocation,
marks the shipment sent, increases the line's shipped quantity, and assigns the shipped stock
to the customer. The available remainder should be 6. Source shows a partial shipment creates
a separate stock item for the shipped quantity; totals must be measured across the relevant
records rather than assuming every write updates the original stock row.

## Functional requirements

These expectations are derived from the baseline source. Browser behavior must be verified
locally before the use-case automation is finalized.

| ID | Expected behavior | Basis in source | Risk |
| --- | --- | --- | --- |
| FR01 | Display the selected order line and available synthetic stock for allocation | `SalesOrderForms.tsx`, `SalesOrderLineItemTable.tsx` | P01 |
| FR02 | Accept a positive allocation within available stock and associate it with the selected pending shipment | `SalesOrderShipmentAllocationItemSerializer`, `SalesOrderShipmentAllocationSerializer` | P01 |
| FR03 | Reject zero allocation with an explanatory error and no stored allocation | `validate_quantity` | P01 |
| FR04 | Reject allocation exceeding available quantity, preserve state, allow correction | allocation item serializer `validate` | P01 |
| FR05 | Preserve physical stock while reserving the allocated quantity | `SalesOrderAllocation`; stock allocation counts | P02 |
| FR06 | Complete a nonempty checked shipment and persist its date and shipped quantities | `SalesOrderShipment.complete_shipment`, `complete_allocations`; `order/tasks.py` | P02 |
| FR07 | Reject completion of an empty shipment without changing stock or shipment state | `SalesOrderShipment.check_can_complete` | P03 |
| FR08 | When checking is required, reject an unchecked shipment and allow completion after checking | `check_can_complete`; `order/system_settings.py` | P03 |
| FR09 | Let the operator perform workflow writes while the reviewer can read but cannot write | `users/ruleset.py`, `users/permissions.py`, generic API permission checks | P04 |
| FR10 | Support keyboard focus through the completion form and keyboard submission | assignment page 4; expected order to be fixed after browser discovery | P05 |

Source paths are relative to `src/backend/InvenTree/` unless the filename is a frontend file;
frontend files are under `src/frontend/src/forms/` and `tables/sales/`.

## Business rules

| ID | Rule and scope | Relevant requirements |
| --- | --- | --- |
| BR01 | Allocation quantity must be greater than zero and no greater than the selected item's unallocated quantity. This is a stock limit, not necessarily the remaining order quantity. | FR02-FR04 |
| BR02 | A supplied shipment must belong to this order and must not already have a shipment date. Both conditions must hold. | FR02 |
| BR03 | A shipment must contain allocations. With `SALESORDER_SHIPMENT_REQUIRES_CHECK=True`, it must also have `checked_by`. | FR06-FR08 |
| BR04 | Completion changes a pending shipment to sent once; `check_can_complete` rejects a shipment already sent. The worker rechecks and persists stock and line changes in transactions. | FR06 |

Do not replace these rules with assumptions about generic inventory software. In particular,
an accepted completion HTTP request can represent a queued job rather than a finished shipment.

## Quality and reporting requirements

These IDs make the assignment's non-functional requirements traceable alongside FR01-FR10.

| ID | Requirement | Risk |
| --- | --- | --- |
| QR01 | Assess both relevant screens with Lighthouse accessibility/best-practices/SEO and full axe; verify one improvement before/after and count overlap once | P05 |
| QR02 | Inventory routes/data and verify at least four allowed/denied decisions across two roles | P04 |
| QR03 | Observe normal workflow execution passively with ZAP and corroborate at least two controls using runtime and source/configuration | P06 |
| QR04 | Audit appropriate dependencies, record checked versions and assess findings in context | P07 |
| QR05 | Use reusable isolated login/role/seed/cleanup fixtures; preserve genuine passing/failing evidence | J01 |
| QR06 | Report findings with root cause/severity/impact/fix/requirements/risks; provide instructions, versions, AI disclosure and shared plan/report contributions | J02 |

## Local configuration assumptions

The isolated SQE environment explicitly requires shipment checking and disables automatic
default shipment creation. Tests start with a checked pending shipment unless their purpose
is to test the unchecked exception. Local HTTP and Django debug mode are development choices;
cookie and header observations in this environment do not prove a production deployment's
security. Test account permissions are assigned by `scripts/bootstrap.py` and must be checked
at runtime. There are no real customer records, production accounts or external targets.
