# M2 field and boundary coverage

A means allocation and S means completion. Each suffix below expands to
`<operation>-<field>-<suffix>`. Its consumer is the unittest method prefixed
with `test_`. See the [full vectors](../../evidence/member2/m2-steps23/generated.json)
for wire values, fixture bindings, expected status and case-level FR/BR tags.
A contract-valid positive value can still fail a lookup or stock rule.
A dagger (†) marks a generator-only vector collected as a skip.

| Operation and field | Valid class or boundary IDs | Invalid class or boundary IDs | Boundary interpretation |
| --- | --- | --- | --- |
| A `id` | `existing` | `unknown`, `wrong-type` | Identifier lookup is categorical. Neighboring integers do not imply validity. |
| A `body` | — | `absent`, `empty-object` | Presence or structure is categorical. |
| A `items` | `minItems-+0`, `minItems-+1` | `omitted`, `null`, `minItems--1`, `wrong-type` | Minimum 1 item. Test 0, 1, 2. |
| A `items.0` | — | `wrong-type` | Presence or structure is categorical. |
| A `items.0.line_item` | `valid` | `omitted`, `null`, `unknown`, `wrong-type` | Identifier lookup is categorical. Neighboring integers do not imply validity. |
| A `items.0.stock_item` | `valid` | `omitted`, `null`, `unknown`, `wrong-type` | Identifier lookup is categorical. Neighboring integers do not imply validity. |
| A `items.0.quantity` | `positive-at`, `positive-above`, `available-below`, `available-at`, `fraction--1`, `fraction-+0`, `integer-digits--1`†, `integer-digits-+0`† | `omitted`, `null`, `positive-below`, `available-above`, `negative`, `malformed`, `wrong-type`, `fraction-+1`, `integer-digits-+1`†, `json-number`† | Step 0.00001. Lower 0/0.00001/0.00002, stock cap 9.99999/10/10.00001, fractional digit count 4/5/6, integer digit count 9/10/11. |
| A `shipment` | `omitted`, `null`, `valid` | `unknown`, `wrong-type` | Identifier lookup is categorical. Neighboring integers do not imply validity. |
| S `id` | `existing` | `unknown`, `wrong-type` | Identifier lookup is categorical. Neighboring integers do not imply validity. |
| S `body` | `absent`, `empty-object` | `wrong-type` | Presence or structure is categorical. |
| S `shipment_date` | `omitted`, `null`, `valid` | `bad-date`, `wrong-type` | Calendar validity. No minimum or maximum date in the contract. |
| S `delivery_date` | `omitted`, `null`, `valid` | `bad-date`, `wrong-type` | Calendar validity. No minimum or maximum date in the contract. |
| S `tracking_number` | `omitted`, `valid`, `blank`, `maxLength--1`, `maxLength-+0` | `null`, `wrong-type`, `maxLength-+1` | 99/100/101 characters. |
| S `invoice_number` | `omitted`, `valid`, `blank`, `maxLength--1`, `maxLength-+0` | `null`, `wrong-type`, `maxLength-+1` | 99/100/101 characters. |
| S `link` | `omitted`, `valid`, `uri-minLength--1`†, `uri-maxLength--1`, `uri-maxLength-+0`, `blank-maxLength-+0` | `null`, `wrong-type`, `bad-uri`, `uri-minLength-+0`†, `uri-minLength-+1`†, `uri-maxLength-+1` | URI length 1999/2000/2001 characters. Effective short boundary is dominated by URI syntax. Blank has length zero. |

The URI minimum only keeps the URI and blank branches disjoint. At
length zero only the blank value qualifies. At lengths one and two a
valid HTTPS fixture URI cannot be formed. The URI format controls those
cases, so the short probes stay generator-only. The eleven-digit quantity
is schema-invalid. The nine- and ten-digit quantities fit the pattern,
but the team fixture caps stock at 100, so these three lexical probes stay
generator-only. JSON numeric input is outside the canonical string profile.
The pinned DRF decimal parser can coerce numbers, so that case is generator-only.

## Business decisions and state transitions

| Test | Starting state and decision | Requirements |
| --- | --- | --- |
| B01 | Pending checked shipment. Reject overdraw, reserve four, ship the same shipment, reject repeat completion and new allocation after sent. | FR01, FR02, FR04–FR06 · BR01–BR04 |
| B02 | Pending shipment belonging to a different sales order. Reject allocation. Both fixtures stay unchanged. | FR02 · BR02 |
| B03 | Unchecked empty shipment rejects completion. Add allocation, reject unchecked completion, PATCH the checker, complete checked shipment. | FR02, FR06–FR08 · BR03, BR04 |
| B04 | Reviewer reads pending fixture, cannot allocate or ship. Operator allocation changes the decision context before the reviewer ship attempt. | FR09 |
| B05 | Repeat the same allocation twice and persist two reservations, totaling eight. The third identical request exceeds the remaining two and leaves state unchanged. | FR02, FR04, FR05 · BR01 |
| B06 | Checked pending shipment with no allocation still rejects completion. | FR07 · BR03 |
| B07 | Order line from a different order rejects allocation. Both fixtures stay unchanged. | FR02 |
| B08 | Reserve all ten. The minimum positive quantity is rejected at zero availability. | FR02, FR04, FR05 · BR01 |

Generated invalid completion metadata also tests rejection from the checked,
allocated state. B01 waits for terminal task success before repeating completion.
The suite does not send simultaneous duplicates. The asynchronous queued state is
observed and polled, with the terminal sent state used for repeat rejection.

## Final regression, performance and recovery

| Requirement | Check | Evidence |
| --- | --- | --- |
| Steps 2–3 final regression · FR01–FR09 · BR01–BR04 | One live invocation of the final 97-case collection with fresh scenario names and skip/cleanup parity. | [Collection](../../evidence/member2/m2-final-01/collection.json), [live transcript](../../evidence/member2/m2-final-01/regression.json), [audit](../../evidence/member2/m2-final-01/regression-audit.json) |
| Step 4 · FR02–FR05, FR09 · BR01, BR02 | Synchronous allocation p95 and unexpected-error thresholds for two repeats at each load. One fresh stock/order/shipment fixture per request with persisted verification and cleanup. | [Preset criteria](../../evidence/member2/m2-final-01/criteria.md), [k6 results](../../evidence/member2/m2-final-01/performance-03/results.json), [persisted outcomes audit](../../evidence/member2/m2-final-01/performance-audit.json), [runbook](run-m2-steps45.md) |
| Step 5 · FR02, FR04, FR05, FR09 · BR01, BR02 | Fail the second stock lock after the first reservation write, verify rollback, retry and check exact reservations and intact stock. | [Recovery transcript](../../evidence/member2/m2-final-01/recovery-02.json), [transaction and isolation](run-m2-steps45.md#recovery-transaction-and-isolation) |
| M2 browser cases · FR02–FR05, FR09, BR01–BR02, QR05, QR06 | Five flows for existing-reservation editing; five supporting flows for pending-shipment details (no direct team FR requires these edits; they preserve FR06 preconditions). | [Flow-to-test map](browser-use-cases.md), [10/10 execution and cleanup audit](../../evidence/browser/m2-ui-final-01/browser-audit.json), [browser rerun](m2-checklist.md#browser-rerun) |
| FR10 keyboard completion | Existing M3 keyboard flow. M2 browser edits leave dispatch pending. | [Team use cases](../use-cases.md) |
