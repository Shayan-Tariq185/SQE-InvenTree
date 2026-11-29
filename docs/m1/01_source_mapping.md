# Source Mapping: M1 Business Rules

> INTEGRATION REVIEW: historical proposed mapping. VERIFY placeholders, simplified
> guards and example routes below are superseded by
> [the actual source and identifier crosswalk](../../sqe/docs/team-traceability-crosswalk.md).
> Accepted unit scope is eight explicitly named functions. The tested allocation
> route is /api/order/so/{id}/allocate/; completion is
> /api/order/so/shipment/{id}/ship/. Completion uses the real asynchronous bulk path.

**Commit SHA:** `<fill in from docs/BASELINE_COMMIT.txt>`
**File paths are relative to `src/backend/InvenTree/`**

> **VERIFY INSTRUCTIONS**: Before finalising this document, run:
> ```bash
> grep -rn "def complete_shipment\|def complete_allocation\|class SalesOrderAllocation\|class SalesOrderShipment" src/backend/
> grep -rn "raise ValidationError" src/backend/InvenTree/order/models.py | grep -i "alloc\|ship"
> ```
> and update line numbers and function names to match your pinned commit.

---

## Coverage Scope (Defined per function)

**In scope:**
- `order/models.py` → `SalesOrderAllocation.clean`, `SalesOrderAllocation.complete_allocation`
- `order/models.py` → `SalesOrderShipment.complete_shipment`, `SalesOrderShipment.is_complete`
- `stock/models.py` → `StockItem.unallocated_quantity`, `StockItem.allocation_count`
- Serializer `validate*()` methods for allocate and complete (VERIFY exact names in `order/serializers.py`)

**Out of scope (justified):**
- Unrelated Sales Order features: returns, pricing, exports, notifications internals
- Third-party library code
- Migrations and admin classes
- Order creation, deletion, cancel flows (not part of Workflow 1 or 2)

---

## Business Rule Source Mapping Table

| Rule | File | Function / Method | Lines (at commit `<sha>`) | Conditions / Branches | Reads | Writes | Test IDs |
|------|------|-------------------|---------------------------|-----------------------|-------|--------|----------|
| **BR-1** | `order/models.py` | `SalesOrderAllocation.clean` | VERIFY | `quantity <= 0`, `quantity > available_qty` | `StockItem.quantity`, `allocation_count()` | none | UT-BR1-01 … UT-BR1-07 |
| **BR-2** | `order/models.py` | `SalesOrderAllocation.clean` | VERIFY | `item.part != line.part`, `shipment.order != line.order`, `serialized and qty != 1` | `item.part`, `line.part`, `shipment.order` | none | UT-BR2-01 … UT-BR2-05 |
| **BR-3** | `order/models.py` | `SalesOrderShipment.complete_shipment` | VERIFY | — (state transition, no guard) | allocations set, stock item qty | `shipment_date`, allocation consumed, stock qty | UT-BR3-01 … UT-BR3-05 |
| **BR-4** | `order/models.py` | `SalesOrderShipment.complete_shipment` | VERIFY | `is_complete()`, `allocations.count() == 0` | `SalesOrderShipment.shipped_date` | — | UT-BR4-01 … UT-BR4-04 |

### BR-1: Quantity Limit

**Rule**: Allocated quantity must be > 0 and ≤ the stock item's unallocated quantity.

**Location (VERIFY)**: `SalesOrderAllocation.clean()` in `order/models.py`

**Branches**:
1. `quantity <= 0` → raise `ValidationError`
2. `quantity > item.unallocated_quantity()` → raise `ValidationError`
3. All conditions false → allocation valid

---

### BR-2: Part Match and Shipment Ownership

**Rule**: Allocation is valid only if:
- `stock_item.part == line.part` (or is a variant)
- `shipment.order == line.order`
- If serialized: `quantity == 1`

**Location (VERIFY)**: `SalesOrderAllocation.clean()` in `order/models.py`

**Branches**: Part mismatch; order mismatch; serialized + qty != 1

---

### BR-3: State Change on Shipment Completion

**Rule**: `complete_shipment()` must:
- Set `shipment_date` (VERIFY exact field name)
- Consume all allocations (reduce stock / mark items as shipped)
- Optionally store tracking number, invoice number

**Location (VERIFY)**: `SalesOrderShipment.complete_shipment()` in `order/models.py`

---

### BR-4: Completion Guards

**Rule**:
- Cannot complete an already-completed shipment
- Cannot complete a shipment with no allocations

**Location (VERIFY)**: `SalesOrderShipment.complete_shipment()` or
`SalesOrderShipmentCompleteSerializer.validate()` in `order/serializers.py`

---

## Call Chain (Workflow 1: Allocate Stock)

```
UI/API: POST /api/order/so-allocation/
  → SalesOrderAllocationSerializer.validate() / perform_create()
    → SalesOrderAllocation.full_clean()
      → SalesOrderAllocation.clean()   ← BR-1, BR-2
        → StockItem.unallocated_quantity()
  → SalesOrderAllocation.save()
```

## Call Chain (Workflow 2: Complete Shipment)

```
UI/API: POST /api/order/so-shipment/<pk>/ship/
  → SalesOrderShipmentCompleteSerializer.validate()   ← BR-4
  → SalesOrderShipment.complete_shipment()            ← BR-3, BR-4
    → SalesOrderAllocation.complete_allocation()      ← BR-3
      → StockItem.splitStock() / .move()              ← BR-3 (stock side-effect)
```

---

*Last updated by M1. VERIFY all locations against pinned commit before submission.*
