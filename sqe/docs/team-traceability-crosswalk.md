# Team requirement and risk crosswalk

The canonical integration register uses FR01–FR12, BR01–BR04 and P01–P08/J01–J02.
Original Member 1 identifiers remain provenance, not interchangeable definitions.
This is a semantic mapping; original planning scores are not silently rewritten.

| Original M1 item | Canonical integration coverage | Actual evidence |
| --- | --- | --- |
| BR-1 positive quantity and availability | BR01; FR02–FR05; P01 | Allocation unit/BVA tests, M3 allocation flows, M2 API/edit partitions |
| BR-2 part/variant, order ownership and serial quantity | BR02 for order ownership; additional source constraints under FR02/P01/P02 | Real ORM source-decision tests, serial AND MCC/MC/DC, wrong-order two-error assertions |
| BR-3 completion stock/state update | BR04; FR06; P02 | Exact stock/customer/line/allocation unit assertions, M3 completion main and alternatives |
| BR-4 empty/repeated completion guards | BR03/BR04; FR06–FR08; P02/P03 | Readiness validator truth table, empty/repeat unit tests, browser rejection/correction |
| RSK-01 inventory/race/boundary | P01/P02 | Scoped unit/API/boundary tests; deterministic lock-boundary tests are not a full concurrency proof |
| RSK-02 repeated shipment | P02 | Repeated-completion guard and exact saved totals |
| RSK-03 wrong part/order | P01/P02 | Variant compatibility, mismatch and ownership tests |
| RSK-04 timeout/partial write | P08/J01 | M2 second-lock failure rollback and retry; load timeouts separately classified |
| RSK-05 unauthorized completion | P04 | Non-staff reviewer denial with valid session/CSRF; unchanged state |
| RSK-06 accessibility barriers | P05 | Full axe/Lighthouse, keyboard, before/after fix |

Original FR-A01–FR-A04 and FR-S01–FR-S04 are referenced as ranges without complete
individual definitions in the supplied M1 test plan. They are not assigned invented
one-to-one meanings. Allocation maps as a group to FR01–FR05; completion to FR06–FR08.

## Verified source paths

All paths below are relative to `src/backend/InvenTree/`; line positions refer to the
integration source identified by the final unit/browser hash receipts.

| Selected function | File/start line | Responsibility |
| --- | --- | --- |
| SalesOrderAllocation.clean | order/models.py:3292 | Accumulate quantity, part/variant, serial and ownership errors; handle null part |
| SalesOrderAllocation.complete_allocation | order/models.py:3405 | Compatibility wrapper around real bulk completion, then refresh |
| SalesOrderShipment.is_complete | order/models.py:2942 | Completion state query |
| SalesOrderShipment.check_can_complete | order/models.py:2950 | Empty/already-complete/check-required guards |
| SalesOrderShipment.complete_allocations | order/models.py:2981 | Transactional locking, stock splits/movement and saved line/shipment totals |
| SalesOrderShipment.complete_shipment | order/models.py:3198 | Validate, save metadata and offload real completion task |
| StockItem.allocation_count | stock/models.py:1802 | Aggregate reservations |
| StockItem.unallocated_quantity | stock/models.py:1810 | Available quantity, bounded below at zero |

The tested allocation route is `POST /api/order/so/{id}/allocate/`, through
`SalesOrderAllocate` and `SalesOrderShipmentAllocationSerializer` (serializers.py:1995).
Its save loop is atomic, locks stock, constructs an allocation, calls `full_clean()`,
then saves. `POST /api/order/so/shipment/{id}/ship/` uses
`SalesOrderShipmentCompleteSerializer` (1724), calls the readiness guard, then the
model task path. A pending HTTP response is not proof the background task finished.
Browser tests wait for final UI state and read persisted records.

The 51-test unit and raw coverage results cover the eight functions above. Serializer
behavior is exercised by API/browser tests; it is not included in the eight-function
100%-reachable coverage defense. Unrelated pricing/returns/admin/migrations remain
outside this project's deep testing scope.
