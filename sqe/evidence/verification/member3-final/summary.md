# Consolidated browser execution

Latest execution per unique project and test title, using runs in the explicit supplied order. This is a consolidated result across runs, not a claim that a failed full run passed.

Latest results: 13/13 passed; 10 workflow cases and 3 reviewer cases.
Cleanup verified for every selected case: true. Non-staff actors verified: true.

| Case | Latest run | Actual status | Cleanup remaining |
| --- | --- | --- | --- |
| AC03: reviewer allocation is denied by the server with no persisted change | [passive-02](../../browser/passive-02/html/index.html) | passed | 0 |
| AC04: reviewer completion is denied even when all business preconditions hold | [passive-02](../../browser/passive-02/html/index.html) | passed | 0 |
| AC05 and AC06: reviewer can read the order and shipment through the browser | [passive-02](../../browser/passive-02/html/index.html) | passed | 0 |
| UC-M3-01-M main: allocate four units to the pending shipment [AC01] | [allocation-correction-01](../../browser/allocation-correction-01/html/index.html) | passed | 0 |
| UC-M3-01-A1 alternative: reserve only two of the four required units | [allocation-correction-01](../../browser/allocation-correction-01/html/index.html) | passed | 0 |
| UC-M3-01-E1 exception: zero quantity is explained and does not reserve stock | [allocation-correction-01](../../browser/allocation-correction-01/html/index.html) | passed | 0 |
| UC-M3-01-E2 exception and correction: eleven is rejected, four succeeds | [allocation-correction-01](../../browser/allocation-correction-01/html/index.html) | passed | 0 |
| UC-M3-01-A2 alternative: allocate exactly all ten available units | [allocation-correction-01](../../browser/allocation-correction-01/html/index.html) | passed | 0 |
| UC-M3-02-M main: complete the same browser allocation using the keyboard [AC02] | [allocation-correction-01](../../browser/allocation-correction-01/html/index.html) | passed | 0 |
| UC-M3-02-A1 alternative: persist tracking and invoice metadata | [passive-02](../../browser/passive-02/html/index.html) | passed | 0 |
| UC-M3-02-E1 exception: an empty shipment cannot be completed | [passive-02](../../browser/passive-02/html/index.html) | passed | 0 |
| UC-M3-02-A2 alternative: ship all ten units without creating a remainder | [passive-02](../../browser/passive-02/html/index.html) | passed | 0 |
| UC-M3-02-E2 exception and correction: check the shipment before sending | [passive-02](../../browser/passive-02/html/index.html) | passed | 0 |

Earlier failures remain in the referenced raw JSON/HTML reports. The summary does not discard them.
