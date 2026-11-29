> INTEGRATION REVIEW: historical submitted narrative; numerical results and example IDs below are not accepted execution evidence.
> Historical duplicate goals are superseded by ../../sqe/docs/member1-use-cases.md and sqe/tests/member1. Use execution evidence rather than this document to determine passing status.

# Browser Use-Case Specifications & Playwright Implementation

**Role:** Member 1 (M1)
**Automated Suite:** Playwright (`tests/team/m1/browser/`)
**Scope:** Workflow 1 (Stock Allocation) and Workflow 2 (Shipment Completion)

---

## 1. UC-M1-1: Allocate Stock to a Pending Shipment

| Field | Description |
|---|---|
| **Actor** | Sales user with order editing and stock allocation permissions |
| **Preconditions** | - Part `P` exists with 1 Stock Item having `quantity = 10`<br>- Sales Order `SO-1` is in progress with line item requesting `10 × P`<br>- Pending shipment `SHP-1` exists on `SO-1` |
| **Trigger** | User navigates to `SO-1` line items and clicks **"Allocate Stock"** |
| **Main Flow** | 1. Open Sales Order `SO-1` details page.<br>2. Click **"Allocate stock"** button for line item `P`.<br>3. In the allocation dialog, select stock item `P`, input `quantity = 4`, select shipment `SHP-1`.<br>4. Click **"Submit"**.<br>5. **Visible Result:** Success confirmation toast appears; line item table shows 4 units allocated.<br>6. **State Assertion:** API read-back verifies allocation of 4 units exists; stock item physical balance remains 10; unallocated quantity is 6. |
| **Alternative A1** | **Multi-step Allocation:** User allocates 4 units, then repeats flow to allocate remaining 6 units. Both allocations show in table; total allocated reaches 10; unallocated drops to 0. |
| **Alternative A2** | **Edit Allocation Quantity:** User selects existing allocation and updates quantity from 4 to 5. Row updates in UI; API confirms quantity = 5; stock unallocated = 5. |
| **Exception E1** | **Quantity Above Available:** User enters `quantity = 11`. Inline error message states quantity exceeds available stock; form submission blocked; DB records 0 allocations. |
| **Exception E2** | **Zero / Negative Quantity:** User enters `quantity = 0` or `-1`. Form validates with error; no allocation created; inventory unchanged. |
| **Postconditions** | Allocation records created only on valid inputs; verified by dual UI toast verification and backend API GET requests. |

---

## 2. UC-M1-2: Complete a Shipment and Verify Stock Deduction

| Field | Description |
|---|---|
| **Actor** | Logistics / Warehouse user with shipment dispatch permissions |
| **Preconditions** | - Sales Order `SO-1` has pending shipment `SHP-1`<br>- 4 units of Part `P` are allocated to `SHP-1` |
| **Trigger** | User navigates to Shipments tab and clicks **"Complete Shipment"** |
| **Main Flow** | 1. Navigate to `SO-1` shipments view.<br>2. Click **"Complete Shipment"** button for `SHP-1`.<br>3. Confirm completion in confirmation dialog.<br>4. **Visible Result:** Shipment status badge updates to **"Shipped"** with timestamp.<br>5. **State Assertion:** API read-back verifies `shipment_date` is non-null; physical inventory for `P` is decremented from 10 to 6; allocation is closed out. |
| **Alternative A1** | **Completion with Tracking Number:** User enters tracking code `TRACK-XYZ-999` before completing. Shipment details display tracking code; API confirms `tracking_number` persisted. |
| **Exception E1** | **Shipment Has No Allocations:** User attempts to complete an empty shipment. Action is blocked or returns an error message: *"Cannot complete shipment with no allocated stock"*; shipment remains pending. |
| **Exception E2** | **Shipment Already Completed:** User attempts to trigger completion on an already shipped shipment. Action is disabled or returns error; stock is **not** decremented a second time (prevents double-spending). |
| **Postconditions** | Physical inventory accurately decremented; shipment timestamp recorded; duplicate completion attempts prevented. |

---

## 3. Automated Playwright Test Mapping

| Use Case Flow | Playwright Test File | Test Method Name | Visual UI Assertion | Backend API Read-Back Assertion |
|---|---|---|---|---|
| **UC-M1-1.main** | `test_uc_m1_1_allocate.spec.ts` | `UC-M1-1.main: Allocate 4 units...` | `expect(page.getByText('allocated')).toBeVisible()` | `GET /api/order/so-allocation/?order=...` $\to$ qty == 4 |
| **UC-M1-1.alt1** | `test_uc_m1_1_allocate.spec.ts` | `UC-M1-1.alt1: Multi-step allocation` | Success confirmation toast | Total allocated quantity summed over line == 10 |
| **UC-M1-1.alt2** | `test_uc_m1_1_allocate.spec.ts` | `UC-M1-1.alt2: Edit existing allocation` | Updated quantity in table row | `GET /api/order/so-allocation/<id>/` $\to$ qty == 5 |
| **UC-M1-1.exc1** | `test_uc_m1_1_allocate.spec.ts` | `UC-M1-1.exc1: Reject qty > available` | `expect(page.getByText(/greater than/i)).toBeVisible()` | `GET /api/order/so-allocation/` $\to$ count == 0 |
| **UC-M1-1.exc2** | `test_uc_m1_1_allocate.spec.ts` | `UC-M1-1.exc2: Reject qty <= 0` | `expect(page.getByText(/must be greater than zero/i)).toBeVisible()` | `GET /api/order/so-allocation/` $\to$ count == 0 |
| **UC-M1-2.main** | `test_uc_m1_2_complete_shipment.spec.ts` | `UC-M1-2.main: Complete shipment...` | `expect(page.getByText('Shipped')).toBeVisible()` | `GET /api/stock/<id>/` $\to$ qty == 6 |
| **UC-M1-2.alt1** | `test_uc_m1_2_complete_shipment.spec.ts` | `UC-M1-2.alt1: Complete with tracking` | Tracking code in table | `GET /api/order/so/shipment/<id>/` $\to$ tracking number match |
| **UC-M1-2.exc1** | `test_uc_m1_2_complete_shipment.spec.ts` | `UC-M1-2.exc1: Block empty shipment` | `expect(page.getByText(/no allocations/i)).toBeVisible()` | `GET /api/stock/<id>/` $\to$ qty == 10 (untouched) |
| **UC-M1-2.exc2** | `test_uc_m1_2_complete_shipment.spec.ts` | `UC-M1-2.exc2: Prevent double completion` | Error toast / disabled button | `GET /api/stock/<id>/` $\to$ qty == 6 (no double deduction) |
