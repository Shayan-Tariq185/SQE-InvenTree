"""
Unit tests for BR-1: Quantity limit validation on SalesOrderAllocation.

Rule: Allocated quantity must be > 0 and ≤ the stock item's unallocated quantity.

Coverage scope:
  - SalesOrderAllocation.clean()
  - StockItem.unallocated_quantity()
  - SalesOrderAllocation (model save path)

Test IDs follow convention: UT-BR1-<nn>

VERIFY before running: import paths, field names, and status codes may differ
in your pinned commit. Run grep in the repo to confirm.
"""

from django.test import TestCase
from django.core.exceptions import ValidationError

from tests.team.m1.helpers.factories import SalesOrderFactory


def _make_allocation(line, item, shipment, quantity):
    """
    Helper: create a SalesOrderAllocation and call full_clean() (which calls clean()).
    Returns the saved allocation on success; raises ValidationError on failure.
    """
    from order.models import SalesOrderAllocation

    alloc = SalesOrderAllocation(
        line=line,
        item=item,
        shipment=shipment,
        quantity=quantity,
    )
    alloc.full_clean()   # triggers clean()
    alloc.save()
    return alloc


def _allocation_count(line):
    """Return the number of allocations for a given line item."""
    from order.models import SalesOrderAllocation
    return SalesOrderAllocation.objects.filter(line=line).count()


class TestBR1QuantityLimits(TestCase):
    """
    BR-1: Quantity must be > 0 and ≤ unallocated quantity.

    Seed: 10-unit stock item, line for 10, one shipment.
    """

    def setUp(self):
        self.ctx = SalesOrderFactory().build(stock_quantity=10)

    # ── Happy-path cases ──────────────────────────────────────────────────

    def test_br1_01_below_limit_accepted(self):
        """
        UT-BR1-01 | BR-1 | Allocate 4 of 10 → succeeds.
        Branch: quantity > 0, quantity ≤ available.
        """
        alloc = _make_allocation(
            self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=4
        )
        self.assertEqual(alloc.quantity, 4)
        self.assertEqual(self.ctx.stock_item.unallocated_quantity(), 6)
        self.assertEqual(self.ctx.stock_item.quantity, 10)  # physical unchanged

    def test_br1_02_at_limit_accepted(self):
        """
        UT-BR1-02 | BR-1 | Allocate exactly 10 (all available) → succeeds.
        Branch: quantity == unallocated (boundary).
        """
        alloc = _make_allocation(
            self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=10
        )
        self.assertEqual(alloc.quantity, 10)
        self.assertEqual(self.ctx.stock_item.unallocated_quantity(), 0)

    # ── Rejection cases ───────────────────────────────────────────────────

    def test_br1_03_above_limit_rejected(self):
        """
        UT-BR1-03 | BR-1 | Allocate 11 of 10 → ValidationError, no DB row.
        Branch: quantity > available → raise.
        """
        before = _allocation_count(self.ctx.line)
        with self.assertRaises(ValidationError):
            _make_allocation(
                self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=11
            )
        self.assertEqual(_allocation_count(self.ctx.line), before)
        self.assertEqual(self.ctx.stock_item.unallocated_quantity(), 10)

    def test_br1_04_zero_quantity_rejected(self):
        """
        UT-BR1-04 | BR-1 | Allocate qty=0 → ValidationError.
        Branch: quantity <= 0 → raise.
        """
        before = _allocation_count(self.ctx.line)
        with self.assertRaises(ValidationError):
            _make_allocation(
                self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=0
            )
        self.assertEqual(_allocation_count(self.ctx.line), before)

    def test_br1_05_negative_quantity_rejected(self):
        """
        UT-BR1-05 | BR-1 | Allocate qty=-1 → ValidationError.
        Branch: quantity <= 0 → raise (negative value path).
        """
        before = _allocation_count(self.ctx.line)
        with self.assertRaises(ValidationError):
            _make_allocation(
                self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=-1
            )
        self.assertEqual(_allocation_count(self.ctx.line), before)

    def test_br1_06_cumulative_exceeds_available_rejected(self):
        """
        UT-BR1-06 | BR-1 | Allocate 6, then try 5 → second rejected (only 4 left).
        Verifies running-total check.
        """
        _make_allocation(
            self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=6
        )
        self.assertEqual(self.ctx.stock_item.unallocated_quantity(), 4)

        with self.assertRaises(ValidationError):
            _make_allocation(
                self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=5
            )
        # Still only one allocation row
        self.assertEqual(_allocation_count(self.ctx.line), 1)
        self.assertEqual(self.ctx.stock_item.unallocated_quantity(), 4)

    def test_br1_07_state_unchanged_after_rejection(self):
        """
        UT-BR1-07 | BR-1 | After any rejection, DB state is identical to before.
        Verifies no partial writes on failure.
        """
        qty_before = self.ctx.stock_item.unallocated_quantity()
        count_before = _allocation_count(self.ctx.line)

        with self.assertRaises(ValidationError):
            _make_allocation(
                self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=999
            )

        self.ctx.stock_item.refresh_from_db()
        self.assertEqual(self.ctx.stock_item.unallocated_quantity(), qty_before)
        self.assertEqual(_allocation_count(self.ctx.line), count_before)
