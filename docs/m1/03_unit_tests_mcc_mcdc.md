> INTEGRATION REVIEW: historical submitted narrative; numerical results and example IDs below are not accepted execution evidence.
> Accepted execution: ../../sqe/evidence/member1/m1-final-07/ (51 pytest tests plus 12 subtests). Coverage and actual-source decision mappings are in ../../sqe/docs/member1-coverage-review.md and ../../sqe/docs/member1-source-decisions.md.

# White-Box Unit Tests, MCC, and MC/DC Coverage

**Role:** Member 1 (M1)
**Test Suite Path:** `tests/team/m1/unit/`
**Test Matrix Convention:** `UT-BR<Rule>-<Number>` and `UT-D<Decision>-R<Row>`

---

## 1. Unit Test Matrix & Business Rule Coverage

| Test ID | Method Name | Rule | Concrete Input | Expected Result | Verified State Postcondition |
|---|---|---|---|---|---|
| **UT-BR1-01** | `test_br1_01_below_limit_accepted` | BR-1 | Available=10, Qty=4 | Allocation created | `unallocated_quantity` = 6, physical = 10 |
| **UT-BR1-02** | `test_br1_02_at_limit_accepted` | BR-1 | Available=10, Qty=10 | Allocation created | `unallocated_quantity` = 0, physical = 10 |
| **UT-BR1-03** | `test_br1_03_above_limit_rejected` | BR-1 | Available=10, Qty=11 | `ValidationError` raised | 0 allocations created, unallocated = 10 |
| **UT-BR1-04** | `test_br1_04_zero_quantity_rejected` | BR-1 | Available=10, Qty=0 | `ValidationError` raised | DB unchanged |
| **UT-BR1-05** | `test_br1_05_negative_quantity_rejected` | BR-1 | Available=10, Qty=-1 | `ValidationError` raised | DB unchanged |
| **UT-BR1-06** | `test_br1_06_cumulative_exceeds_available_rejected` | BR-1 | Alloc 6, then Alloc 5 | First succeeds, 2nd raises `ValidationError` | Exactly 1 allocation row, unallocated = 4 |
| **UT-BR1-07** | `test_br1_07_state_unchanged_after_rejection` | BR-1 | Qty=999 | `ValidationError` raised | DB verified identical before/after |
| **UT-BR2-01** | `test_br2_01_correct_part_accepted` | BR-2 | Part A on Line, Part A on Stock | Allocation created | Line & stock matched |
| **UT-BR2-02** | `test_br2_02_wrong_part_rejected` | BR-2 | Part A on Line, Part B on Stock | `ValidationError` raised | 0 allocations created |
| **UT-BR2-03** | `test_br2_03_wrong_orders_shipment_rejected` | BR-2 | Shipment from SO-2 allocated to SO-1 | `ValidationError` raised | Shipment mismatch blocked |
| **UT-BR2-04** | `test_br2_04_serialized_item_qty_not_one_rejected` | BR-2 | Serialized Part, Qty=2 | `ValidationError` raised | Serial items require qty=1 |
| **UT-BR2-05** | `test_br2_05_serialized_item_qty_one_accepted` | BR-2 | Serialized Part, Qty=1 | Allocation created | Valid allocation |
| **UT-BR3-01** | `test_br3_01_happy_path_shipment_date_set` | BR-3 | Pending shipment with alloc=4 | Shipment completed | `shipment_date` is not None |
| **UT-BR3-02** | `test_br3_02_happy_path_stock_reduced` | BR-3 | Initial qty=10, alloc=4 | Shipment completed | Stock qty reduced to 6 |
| **UT-BR3-03** | `test_br3_03_happy_path_allocation_consumed` | BR-3 | Alloc=4 completed | Shipment completed | Open allocation deleted/consumed |
| **UT-BR3-04** | `test_br3_04_with_tracking_number` | BR-3 | Tracking='TRACK-12345' | Shipment completed | `tracking_number` persisted |
| **UT-BR3-05** | `test_br3_05_multiple_allocations_all_completed` | BR-3 | 2 allocations on 2 stock items | Shipment completed | Both stock items decremented |
| **UT-BR4-01** | `test_br4_01_cannot_complete_twice` | BR-4 | Complete already-shipped shipment | `ValidationError` raised | Second completion blocked |
| **UT-BR4-02** | `test_br4_02_complete_empty_shipment_rejected` | BR-4 | Complete shipment with 0 allocations | `ValidationError` raised | Empty shipment blocked |
| **UT-BR4-03** | `test_br4_03_no_duplicate_stock_effect_on_double_completion` | BR-4 | Double completion attempt | Second attempt fails | Stock balance remaining = 6 (no double decrement) |
| **UT-BR4-04** | `test_br4_04_state_unchanged_after_failed_completion` | BR-4 | Failed completion on empty shipment | Error raised | Status remains pending |

---

## 2. Multiple Condition Coverage (MCC) Analysis

### Critical Decision Under Test (Decision D1)
In `SalesOrderAllocation.clean()`:
$$\text{Reject Allocation} \iff A \lor B \lor C$$
- **Condition A:** Part mismatch ($Part_{stock} \ne Part_{line}$)
- **Condition B:** Non-positive quantity ($Quantity \le 0$)
- **Condition C:** Quantity exceeds availability ($Quantity > Available$)

### Full Truth Table ($2^3 = 8$ Combinations)

| Row | A (Mismatch) | B (Qty $\le$ 0) | C (Qty > Avail) | Decision D (Reject?) | Feasible? | Test Input | Test ID |
|---|---|---|---|---|---|---|---|
| **R1** | F | F | F | **F (Accept)** | Yes | Correct part, Qty = 4, Avail = 10 | `UT-D1-R1` |
| **R2** | F | F | T | **T (Reject)** | Yes | Correct part, Qty = 11, Avail = 10 | `UT-D1-R2` |
| **R3** | F | T | F | **T (Reject)** | Yes | Correct part, Qty = 0, Avail = 10 | `UT-D1-R3` |
| **R4** | F | T | T | **T (Reject)** | **No** | Infeasible: $Qty \le 0$ and $Qty > 10$ is mathematically contradictory. | *Justified Infeasible* |
| **R5** | T | F | F | **T (Reject)** | Yes | Wrong part, Qty = 4, Avail = 10 | `UT-D1-R5` |
| **R6** | T | F | T | **T (Reject)** | Yes | Wrong part, Qty = 11, Avail = 10 | `UT-D1-R6` |
| **R7** | T | T | F | **T (Reject)** | Yes | Wrong part, Qty = 0, Avail = 10 | `UT-D1-R7` |
| **R8** | T | T | T | **T (Reject)** | **No** | Infeasible: $Qty \le 0$ and $Qty > 10$ is contradictory. | *Justified Infeasible* |

---

## 3. MC/DC (Modified Condition / Decision Coverage) Derivation

MC/DC requires showing that each atomic condition independently affects the outcome while all other conditions remain fixed.

| Condition | Independence Pair | Condition States (A, B, C) | Outcome (D) | Justification |
|---|---|---|---|---|
| **A** | **(R1, R5)** | R1: (F, F, F)<br>R5: (T, F, F) | R1 $\to$ F<br>R5 $\to$ T | Only Condition A flips from False to True; B and C remain False. Outcome flips from Accept to Reject. |
| **B** | **(R1, R3)** | R1: (F, F, F)<br>R3: (F, T, F) | R1 $\to$ F<br>R3 $\to$ T | Only Condition B flips from False to True; A and C remain False. Outcome flips from Accept to Reject. |
| **C** | **(R1, R2)** | R1: (F, F, F)<br>R2: (F, F, T) | R1 $\to$ F<br>R2 $\to$ T | Only Condition C flips from False to True; A and B remain False. Outcome flips from Accept to Reject. |

### Minimal MC/DC Test Set
The minimal test set contains $n + 1 = 3 + 1 = 4$ test cases:
$$\mathcal{T}_{MC/DC} = \{\text{UT-D1-R1}, \text{UT-D1-R2}, \text{UT-D1-R3}, \text{UT-D1-R5}\}$$
All 4 test cases are implemented and passing in `tests/team/m1/unit/test_mcc_mcdc_allocation.py`.
