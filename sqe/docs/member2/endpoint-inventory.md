# M2 Step 1 endpoint inventory

Source pin: `7933454b8916574c4bda2c1323dfe0b8f6fccb5b`. The team checkout
was `7f6680caf787f1e1a0e65a9a5b4497aec132ab62`. Both Git commits resolve
`src/backend` to tree `3c686ca85da7a5b04a888c15d14cc762dea5e667`.
The working-tree diff against the pin was empty for `src/backend` and
`tasks.py`. Compose mounts the checkout read-only in server and worker.
The [test basis](../test-basis.md) defines the requirement IDs below.

| Method and path | IDs and filters | Response/data needed | Requirements |
| --- | --- | --- | --- |
| POST `/api/order/so/{id}/allocate/` | URL is sales order PK. Each item takes sales order **line** PK and source **stock item** PK. Pass pending shipment PK to link the reservation. | 201 request-shaped echo. Read allocation PK separately. 400 carries validation details. | FR02–FR05, FR09 · BR01, BR02 |
| POST `/api/order/so/shipment/{id}/ship/` | URL is the **same shipment PK**, body `{}` uses existing/default metadata. | Inspect task flags and retain `task_id`. 400 on business-rule rejection. | FR06–FR09 · BR03, BR04 |
| GET `/api/order/so/shipment/{id}/` | Shipment PK | 200 detail with `pk`, `order`, `checked_by`, `shipment_date`, `delivery_date` and shipment metadata | FR02, FR06–FR09 · BR02–BR04 |
| GET `/api/order/so-allocation/?shipment={id}` | Shipment PK filter. `line`, `item` and `order` are also supported. Use `order` or the database snapshot to find unlinked allocations. | 200 list with `pk`, `line`, `item`, `shipment`, `quantity`. Follow `next` when paginated. | FR02–FR07 · BR01–BR04 |
| GET `/api/order/so-line/{id}/` | Order line PK | 200 detail with `pk`, `order`, `part`, `quantity`, `shipped` | FR01, FR02, FR06 · BR04 |
| GET `/api/stock/?part={id}` | Synthetic part PK. Query includes original and shipment-split rows. | 200 list. Use `pk`, `quantity`, `allocated`, `location`, `customer`, `sales_order`. Follow `next` when paginated. The database snapshot also records parent linkage. | FR01, FR04–FR06 · BR01, BR04 |
| GET `/api/user/me/?roles=true` | Credentials select the current actor; no PK parameter. | 200 with role actions and staff/superuser flags. The separate identity check published only flags. | FR09 |
| GET `/api/background-task/{task_id}/` | String returned by completion | 200 for a known/queued task. Read `exists`, `pending`, `complete`, `success`, `http_status`. | FR06 · BR04 |

FR01 here covers the underlying API data. FR10 concerns browser keyboard interaction.

## Routing and authorization

- [InvenTree/urls.py § apipatterns](../../../src/backend/InvenTree/InvenTree/urls.py#L66)
  mounts the order routes under `/api/` (line 166) and common routes at the API root
  (line 92). [order/api.py § order_api_urls](../../../src/backend/InvenTree/order/api.py#L2728)
  routes shipment completion at line 2739 and allocation at line 2763. Detail/list
  registrations are at lines 2744, 2803 and 2839.
- [InvenTree/settings.py § REST_FRAMEWORK](../../../src/backend/InvenTree/InvenTree/settings.py#L605)
  installs API token, conditional Basic, session and OAuth2 authentication.
  [users/authentication.py § InvenTreeBasicAuthentication](../../../src/backend/InvenTree/users/authentication.py#L31)
  gates Basic on configuration and checks credentials/MFA. The local Compose instance
  enables Basic. Both POSTs require authenticated access and the queryset-model Django
  add permission (respectively `order.add_salesorder` and
  `order.add_salesordershipment`) through [ModelPermission](../../../src/backend/InvenTree/InvenTree/permissions.py#L210).
- [RolePermission](../../../src/backend/InvenTree/InvenTree/permissions.py#L233) maps POST
  to `add` and checks the serializer model when it can resolve one. Allocation's
  plain serializer has no `Meta.model`, so the role check takes the AttributeError
  fall-through while its SalesOrder queryset still enforces the model permission.
  Completion resolves SalesOrderShipment and checks the sales order ruleset.
  [users/permissions.py § check_user_permission](../../../src/backend/InvenTree/users/permissions.py#L132)
  checks the ruleset then model permission. The [ruleset mapping](../../../src/backend/InvenTree/users/ruleset.py#L163)
  groups these models. The schema exposes OAuth2 `r:add:sales_order` for both operations.
  [Team bootstrap](../../scripts/bootstrap.py#L27) provisions the operator and reviewer
  with sales order read, grants sales order add/change to the operator, and enables
  check-before-send. [BackgroundTaskDetail](../../../src/backend/InvenTree/common/api.py#L701)
  uses `IsAuthenticatedOrReadScope`.

## Allocation write

1. [SalesOrderContextMixin](../../../src/backend/InvenTree/order/api.py#L1182) resolves
   the order and ensures it exists in `create`. [SalesOrderAllocate](../../../src/backend/InvenTree/order/api.py#L1263)
   selects the shipment-allocation serializer. [ActionLockMixin](../../../src/backend/InvenTree/InvenTree/mixins.py#L111)
   wraps POST in a transaction and locks the order after authorization.
   [CleanCreate.create](../../../src/backend/InvenTree/InvenTree/mixins.py#L22)
   cleans input, validates, saves and returns serializer data with 201.
2. [SalesOrderShipmentAllocationItemSerializer](../../../src/backend/InvenTree/order/serializers.py#L1757)
   verifies line ownership, requires positive quantity, enforces available stock and
   serialized quantity of 1, and checks required stock tests when configured.
   [SalesOrderShipmentAllocationSerializer](../../../src/backend/InvenTree/order/serializers.py#L1995)
   rejects an empty list, checks that a supplied shipment belongs to the order and is
   pending, then locks each stock row inside an atomic save and runs `full_clean`.
3. [SalesOrderAllocation.clean](../../../src/backend/InvenTree/order/models.py#L3292)
   checks part compatibility (including variants), total allocation across build,
   sales and transfer orders, positivity, serialized quantity and shipment ownership.
   The allocation write creates reservation rows. [StockItem.unallocated_quantity](../../../src/backend/InvenTree/stock/models.py#L1810)
   subtracts allocations from physical quantity and floors at zero.
   [StockItem.lock_quantity](../../../src/backend/InvenTree/stock/models.py#L3227)
   locks and reloads physical quantity for the model validation.

## Completion write and worker

1. [SalesOrderShipmentComplete.post](../../../src/backend/InvenTree/order/api.py#L1594)
   uses the shipment row lock, fetches the shipment, validates a partial request
   and returns the task serializer's HTTP status. [SalesOrderShipmentCompleteSerializer](../../../src/backend/InvenTree/order/serializers.py#L1724)
   calls [SalesOrderShipment.check_can_complete](../../../src/backend/InvenTree/order/models.py#L2950),
   which rejects a dated shipment, an empty shipment or an unchecked shipment when checking is required.
2. [SalesOrderShipment.complete_shipment](../../../src/backend/InvenTree/order/models.py#L3198)
   rechecks, saves metadata, and calls [offload_task](../../../src/backend/InvenTree/InvenTree/tasks.py#L373)
   with the shipment and actor IDs, dates and group `sales_order`. Offload checks for a
   duplicate when enabled, submits an `AsyncTask` when the worker is available and
   otherwise has a synchronous path. The [worker configuration](../../../src/backend/InvenTree/InvenTree/setting/worker.py#L75)
   uses the default database as its ORM broker. [TaskDetailSerializer.from_task](../../../src/backend/InvenTree/common/serializers.py#L636)
   checks Django-Q success/failure/task rows, then the queue. The detail GET uses the
   same serializer and status selection. See the [audit](openapi-audit.md) for the branches.
3. [invoke worker](../../../tasks.py#L1738) launches Django-Q2's `qcluster`.
   [complete_sales_order_shipment](../../../src/backend/InvenTree/order/tasks.py#L241)
   locks the shipment in a transaction, skips it if already complete, calls
   [complete_allocations](../../../src/backend/InvenTree/order/models.py#L2981),
   then stamps shipment/delivery dates and actor before saving. The bulk allocator locks
   affected stock and order lines, splits partial stock at line 3052, assigns shipped
   stock to the customer and order with no location, increments line shipped at line
   3086, and saves stock, line and allocation linkage at lines 3161–3176. The API rejects
   repeats once dated. Duplicate job execution has a separate guard inside the worker.

## Read-back source

- [SalesOrderShipmentDetail](../../../src/backend/InvenTree/order/api.py#L1590) and
  [SalesOrderShipmentSerializer](../../../src/backend/InvenTree/order/serializers.py#L1464).
- [SalesOrderAllocationList](../../../src/backend/InvenTree/order/api.py#L1447),
  [SalesOrderAllocationFilter](../../../src/backend/InvenTree/order/api.py#L1318) and
  [SalesOrderAllocationSerializer](../../../src/backend/InvenTree/order/serializers.py#L1612).
- [SalesOrderLineItemDetail](../../../src/backend/InvenTree/order/api.py#L1158)
  and [SalesOrderLineItemSerializer](../../../src/backend/InvenTree/order/serializers.py#L1278).
- [StockList](../../../src/backend/InvenTree/stock/api.py#L1129),
  [StockFilter.part](../../../src/backend/InvenTree/stock/api.py#L655) and
  [StockItemSerializer](../../../src/backend/InvenTree/stock/serializers.py#L312).
- [BackgroundTaskDetail](../../../src/backend/InvenTree/common/api.py#L701)
  and [background-task URL registration](../../../src/backend/InvenTree/common/api.py#L2046).
- [MeUserDetail.get](../../../src/backend/InvenTree/users/api.py#L278) and
  [current-user URL registration](../../../src/backend/InvenTree/users/api.py#L664).
