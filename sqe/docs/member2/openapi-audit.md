# M2 Step 1 OpenAPI audit

Compared the [unmodified live schema](../../evidence/member2/m2-step1-01/openapi.raw.json)
(OpenAPI 3.0.3, InvenTree API 582) with the [pinned source trace](endpoint-inventory.md)
and the HTTP and persisted-state transcripts from the [initial run](../../evidence/member2/m2-step1-01/workflow.json)
and the [targeted retry](../../evidence/member2/m2-step1-02/workflow.json).
The [companion contract](workflow.openapi.json) scopes test generation to the two JSON writes.
The raw schema also advertises form and multipart requests. Their behavior was unverified.

| Finding | Assessment |
| --- | --- |
| Allocation takes an integer order ID and a required JSON body. `items` is required and non-null. Each object needs non-null integer `line_item` and `stock_item` PKs and a non-null quantity. | Source-confirmed. The successful linked request used all three item keys and a decimal string. |
| `items` lacks `minItems`; the implementation requires at least one item. | Runtime-observed 400 for `[]`; persisted state unchanged. |
| Generated quantity pattern permits zero, signed negatives and digitless values. Source limits precision to 15 digits total and 5 decimal places, applies a field minimum of zero, then rejects zero in `validate_quantity`. The upper bound is current unallocated stock. | Runtime-observed zero and 11 against available 10 both return 400 and preserve state. Negative, digitless, precision, serialized-stock and test-result branches are source-confirmed; no live case exercised them. |
| `line_item` has title “Stock Item”; its queryset is SalesOrderLineItem and it must belong to the order in the path. | Source-confirmed. The fixture sends distinct line and stock keys in their respective fields. |
| `shipment` is optional, nullable and has no automatic selection in the serializer. A supplied shipment must be pending and belong to the order. | Source-confirmed; runtime-observed in separate fixtures: both return 201 with `shipment: null` and persist a null shipment FK. Ownership and already-dated allocation branches were unverified live. |
| Allocation success is 201 with the request-shaped serializer result. The response renders decimal quantity to five places. Actual allocation identity and linkage come from persisted read-back. | Runtime-observed. No allocation PK is returned by the POST. |
| Completion takes a shipment ID and has five optional fields. Dates accept date strings or null. Omitted/null `shipment_date` uses application-local current date. Omitted `delivery_date` retains the old value; explicit null clears it. Tracking and invoice strings accept blank, max length 100 each. Link is a URL or blank, max length 2000. Metadata strings are non-null. Omitted/blank metadata preserves existing values. | Source-confirmed in the partial handler and model fields. The request body is optional in the schema. An empty object completed the shipment live. A completely omitted HTTP body, explicit null dates, nonblank metadata, blank updates to existing metadata and field limits were unverified live. |
| Both operations advertise Basic, API token, session and OAuth2 `r:add:sales_order`. The schema does not explain the application-level model/role decisions. | Runtime-observed through local Basic with the operator and reviewer. Other authentication methods and unauthenticated requests were unverified in this run. |
| Allocation documents only 201; completion documents only 200. Missing rejection responses include validation 400 and permission 403. | Runtime-observed. Allocation empty-list uses `non_field_errors`, quantity errors appear under `items` keyed by the stringified item index (for example `"0"`), shipment business validation uses `non_field_errors`, and reviewer denial uses `detail`. |
| Other expected failures include 401 for absent/invalid authentication, 404 for a missing target, 409 on action row lock timeout and 415 for unsupported body media types. | Source-confirmed; unverified live. 404 for the completion task has a different response shape from a missing target. |
| The completion POST returns the task serializer's HTTP status. A known or queued ID gives 200. An unknown ID or `None` gives 404. A boolean offload result gives 200, `complete=true`, empty task ID and a matching success flag. | Runtime-observed queued-to-complete success with HTTP 200. Unknown-task, synchronous and failed-task paths were unverified live. |

The unchecked case used a separate fixture seeded without a checker. A live
unchecked-to-checked transition was outside this run. The main shipment started
checked. Browser FR10 and concurrency scenarios were outside this step.

## Task interpretation

`TaskDetailSerializer.from_task` returns six fields: `task_id`, `exists`,
`pending`, `complete`, `success` and `http_status`. Queued sets `pending`
true. A stored task can be present with `pending=false` before it is terminal.
A recorded failure can return 200 with `complete=true, success=false`.
`None` produces 404 with an empty task ID. An unknown string produces 404 with
that ID. The serializer has no task-dependent 201 or 202 branch. A synthetic
trigger of each branch is outside this run. See
[TaskDetailSerializer.from_task](../../../src/backend/InvenTree/common/serializers.py#L647).

## Companion representation

- `minItems: 1`, corrected line PK title and descriptions, optional nullable shipment,
  and completion default behavior in descriptions.
- Quantity uses a positive canonical decimal-string pattern with up to 10 integer
  digits, up to 5 decimal places and at least one nonzero digit. Numeric keyword
  bounds do not apply to strings in OpenAPI 3.0. Canonical examples include
  `"4"` and `"0.00001"`. This generation profile uses ordinary decimal strings.
  The installed DRF `DecimalField.to_internal_value` converts input to text and
  parses it as a Decimal, so JSON numbers can also pass when they meet the same
  precision and value checks. Numeric JSON and other spellings were unverified live.
- The quantity description and `x-inventree-quantity-rule` require evaluating
  the selected stock item's available quantity at execution time, with serialized
  quantity exactly 1. With this fixture, the initial cap is 10 and after reserving
  4 it is 6. The line's ordered quantity of 4 is independent of that cap.
- The contract describes 201 and 200 bodies, validation and authorization errors,
  missing resources/task state and lock conflict. For completion, 404 can carry
  either an error detail or a task status object. Both operations retain their
  published authentication schemes and OAuth scope, with the add requirement
  surfaced in an extension.
