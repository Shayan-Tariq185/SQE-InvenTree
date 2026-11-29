"""
MCC (Multiple Condition Coverage) and MC/DC tests for the critical decision
in SalesOrderAllocation.clean():

Decision D1 (allocation validation):
  A = part mismatch  (stock_item.part != line.part)
  B = qty <= 0
  C = qty > available (unallocated_quantity)
  D = A ∨ B ∨ C  → reject allocation

Short-circuit note: Python evaluates A first; if True, B and C are skipped.
The full logical table is still built per MCC requirements.

MCC truth table:
  Row | A | B | C | D (reject?) | Feasible? | Test ID
  ----+---+---+---+-------------+-----------+---------
  R1  | F | F | F | F           | yes       | UT-D1-R1
  R2  | F | F | T | T           | yes       | UT-D1-R2
  R3  | F | T | F | T           | yes       | UT-D1-R3
  R4  | F | T | T | T           | NO (qty≤0 and qty>avail≥0 impossible) | justified
  R5  | T | F | F | T           | yes       | UT-D1-R5
  R6  | T | F | T | T           | yes       | UT-D1-R6
  R7  | T | T | F | T           | yes       | UT-D1-R7
  R8  | T | T | T | T           | NO        | justified

MC/DC independence pairs:
  A: (R1, R5)  – only A changes F→T, D changes F→T
  B: (R1, R3)  – only B changes F→T, D changes F→T
  C: (R1, R2)  – only C changes F→T, D changes F→T
Minimal MC/DC set = {R1, R2, R3, R5}  (n+1 = 4 tests)

Test IDs: UT-D1-R<row>
"""

from django.test import TestCase
from django.core.exceptions import ValidationError
from parameterized import parameterized

from tests.team.m1.helpers.factories import SalesOrderFactory


def _attempt_alloc(line, item, shipment, quantity):
    """Try to create and validate an allocation. Returns (success, allocation|None)."""
    from order.models import SalesOrderAllocation

    alloc = SalesOrderAllocation(line=line, item=item, shipment=shipment, quantity=quantity)
    try:
        alloc.full_clean()
        alloc.save()
        return True, alloc
    except ValidationError:
        return False, None


class TestMccAllocationDecision(TestCase):
    """
    MCC table for the combined allocation-validation decision in SalesOrderAllocation.clean().

    Each test row maps to a unique combination of atomic conditions A, B, C.

    VERIFY: The exact conditions in your commit may differ (e.g., serialized-qty check,
            shipment-order check). Extend this table when you find additional conditions.
    """

    def setUp(self):
        self.ctx = SalesOrderFactory().build(stock_quantity=10)

    def _build(self, wrong_part: bool, nonpositive: bool, over_limit: bool):
        """
        Translate Boolean flags into concrete inputs:
          wrong_part  → use self.ctx.wrong_part's stock item (part mismatch)
          nonpositive → qty = 0
          over_limit  → qty = 11 (exceeds 10 available)
        """
        from stock.models import StockItem

        if wrong_part:
            item = StockItem.objects.create(
                part=self.ctx.wrong_part,
                location=self.ctx.location,
                quantity=15,
            )
        else:
            item = self.ctx.stock_item

        if nonpositive:
            qty = 0
        elif over_limit:
            qty = 11
        else:
            qty = 4  # valid: 0 < 4 ≤ 10

        return item, qty

    # ── MCC parameterized tests ───────────────────────────────────────────

    @parameterized.expand([
        # (row_id,  wrong_part, nonpositive, over_limit, expect_reject)
        ("UT-D1-R1", False,      False,       False,      False),   # all F → accept
        ("UT-D1-R2", False,      False,       True,       True),    # C=T  → reject
        ("UT-D1-R3", False,      True,        False,      True),    # B=T  → reject
        # R4: F,T,T → infeasible (qty≤0 AND qty>10 impossible)
        ("UT-D1-R5", True,       False,       False,      True),    # A=T  → reject
        ("UT-D1-R6", True,       False,       True,       True),    # A,C=T → reject
        ("UT-D1-R7", True,       True,        False,      True),    # A,B=T → reject
        # R8: T,T,T → infeasible
    ])
    def test_decision(self, row_id, wrong_part, nonpositive, over_limit, expect_reject):
        """
        {row_id} | MCC row | Tests atomic conditions A={wrong_part} B={nonpositive} C={over_limit}
        """
        item, qty = self._build(wrong_part, nonpositive, over_limit)
        count_before = self._alloc_count()

        success, alloc = _attempt_alloc(self.ctx.line, item, self.ctx.shipment, qty)

        if expect_reject:
            self.assertFalse(success, f"{row_id}: Expected rejection but got success")
            # State must be unchanged
            self.assertEqual(self._alloc_count(), count_before,
                             f"{row_id}: Allocation row was written despite rejection")
            self.assertEqual(
                self.ctx.stock_item.unallocated_quantity(), 10,
                f"{row_id}: unallocated_quantity changed despite rejection"
            )
        else:
            self.assertTrue(success, f"{row_id}: Expected acceptance but got rejection")
            self.assertIsNotNone(alloc)
            self.assertEqual(alloc.quantity, qty)
            self.assertEqual(self.ctx.stock_item.unallocated_quantity(), 10 - qty)

    def _alloc_count(self):
        from order.models import SalesOrderAllocation
        return SalesOrderAllocation.objects.filter(line=self.ctx.line).count()


class TestMcDcPairs(TestCase):
    """
    Demonstrates MC/DC independence pairs from the MCC table.
    Each method shows that flipping one condition changes the decision
    while the others remain fixed.

    MC/DC pair for A: (R1 vs R5): B=F, C=F, A varies → D varies
    MC/DC pair for B: (R1 vs R3): A=F, C=F, B varies → D varies
    MC/DC pair for C: (R1 vs R2): A=F, B=F, C varies → D varies
    """

    def setUp(self):
        self.ctx = SalesOrderFactory().build(stock_quantity=10)

    def test_mcdc_A_independence(self):
        """
        MC/DC pair for condition A (part mismatch).
        R1 (A=F,B=F,C=F) → accept  vs  R5 (A=T,B=F,C=F) → reject.
        Only A changes; D changes. Proves A independently affects D.
        """
        from stock.models import StockItem

        # R1: correct part, qty=4 → accept
        success1, _ = _attempt_alloc(
            self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=4
        )
        self.assertTrue(success1, "MC/DC A: R1 should accept")

        # Reset allocation count
        from order.models import SalesOrderAllocation
        SalesOrderAllocation.objects.filter(line=self.ctx.line).delete()

        # R5: wrong part, qty=4 → reject
        wrong_item = StockItem.objects.create(
            part=self.ctx.wrong_part, location=self.ctx.location, quantity=15
        )
        success5, _ = _attempt_alloc(
            self.ctx.line, wrong_item, self.ctx.shipment, quantity=4
        )
        self.assertFalse(success5, "MC/DC A: R5 should reject")

    def test_mcdc_B_independence(self):
        """
        MC/DC pair for condition B (qty <= 0).
        R1 (A=F,B=F,C=F) → accept  vs  R3 (A=F,B=T,C=F) → reject.
        """
        # R1: qty=4 → accept
        success1, _ = _attempt_alloc(
            self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=4
        )
        self.assertTrue(success1, "MC/DC B: R1 should accept")

        from order.models import SalesOrderAllocation
        SalesOrderAllocation.objects.filter(line=self.ctx.line).delete()

        # R3: qty=0 → reject
        success3, _ = _attempt_alloc(
            self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=0
        )
        self.assertFalse(success3, "MC/DC B: R3 should reject")

    def test_mcdc_C_independence(self):
        """
        MC/DC pair for condition C (qty > available).
        R1 (A=F,B=F,C=F) → accept  vs  R2 (A=F,B=F,C=T) → reject.
        """
        # R1: qty=4 → accept
        success1, _ = _attempt_alloc(
            self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=4
        )
        self.assertTrue(success1, "MC/DC C: R1 should accept")

        from order.models import SalesOrderAllocation
        SalesOrderAllocation.objects.filter(line=self.ctx.line).delete()

        # R2: qty=11 (exceeds 10) → reject
        success2, _ = _attempt_alloc(
            self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=11
        )
        self.assertFalse(success2, "MC/DC C: R2 should reject")
