"""
Unit tests for BR-3 and BR-4: Shipment completion rules.

BR-3 (State change): Completing a shipment:
  - Sets shipment_date (not None)
  - Finalises each allocation (stock item is split/assigned to customer)
  - Reduces effective stock quantity

BR-4 (Guard): A shipment that is already completed cannot be completed again;
              a shipment with no allocations cannot be completed.

Test IDs: UT-BR3-<nn>, UT-BR4-<nn>

VERIFY: exact status codes, field names (shipment_date vs shipped_date),
and whether complete_shipment() raises ValidationError or a different exception
in your pinned commit.
"""

from django.test import TestCase
from django.core.exceptions import ValidationError
from django.utils import timezone
from unittest.mock import patch

from tests.team.m1.helpers.factories import SalesOrderFactory


def _make_allocation(line, item, shipment, quantity):
    from order.models import SalesOrderAllocation
    alloc = SalesOrderAllocation(
        line=line, item=item, shipment=shipment, quantity=quantity
    )
    alloc.full_clean()
    alloc.save()
    return alloc


class TestBR3ShipmentComplete(TestCase):
    """
    BR-3: Completing a shipment performs all required state transitions.
    """

    def setUp(self):
        worker = patch('InvenTree.status.is_worker_running', return_value=False)
        worker.start()
        self.addCleanup(worker.stop)
        self.ctx = SalesOrderFactory().build(stock_quantity=10)
        # Pre-create an allocation of 4 units
        self.alloc = _make_allocation(
            self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=4
        )

    def test_br3_01_happy_path_shipment_date_set(self):
        """
        UT-BR3-01 | BR-3 | Complete shipment → shipment_date is populated.
        """
        self.ctx.shipment.complete_shipment(user=None)
        self.ctx.shipment.refresh_from_db()

        # shipment_date must be set (VERIFY field name against commit)
        shipment_date = getattr(self.ctx.shipment, 'shipment_date', None) or \
                        getattr(self.ctx.shipment, 'shipped_date', None)
        self.assertIsNotNone(shipment_date)

    def test_br3_02_happy_path_stock_reduced(self):
        """
        UT-BR3-02 | BR-3 | Complete shipment → physical stock reduces from 10 to 6
                            (or the item is split; unallocated_quantity = 6).
        """
        self.ctx.shipment.complete_shipment(user=None)
        self.ctx.stock_item.refresh_from_db()

        # After completion the customer holds 4; physical balance = 6
        # (or unallocated stays at 6 and 4 are marked shipped – verify exact behaviour)
        remaining = self.ctx.stock_item.quantity
        self.assertEqual(remaining, 6)

    def test_br3_03_happy_path_allocation_consumed(self):
        """
        UT-BR3-03 | BR-3 | Completed allocation no longer appears as open.
        """
        from order.models import SalesOrderAllocation
        self.ctx.shipment.complete_shipment(user=None)
        # Active allocations on this shipment should now be zero (consumed)
        remaining = SalesOrderAllocation.objects.filter(
            shipment=self.ctx.shipment
        ).count()
        # Either deleted or marked shipped; the unallocated quantity must be restored
        # to 6 (meaning 4 were consumed). Accept either: count==0 or stock reflects it.
        self.ctx.stock_item.refresh_from_db()
        # Net check: unallocated or physical quantity decreased
        self.assertEqual(remaining, 1)  # allocation is retained and repointed to shipped child
        self.alloc.refresh_from_db()
        self.assertEqual(self.alloc.item.quantity, 4)
        self.assertEqual(self.alloc.item.customer_id, self.ctx.customer.pk)
        self.assertEqual(self.alloc.item.sales_order_id, self.ctx.order.pk)
        self.assertIsNone(self.alloc.item.location_id)
        self.assertEqual(self.ctx.stock_item.quantity, 6)

    def test_br3_04_with_tracking_number(self):
        """
        UT-BR3-04 | BR-3 | Optional tracking number is stored after completion.
        """
        tracking = "TRACK-12345"
        self.ctx.shipment.complete_shipment(user=None, tracking_number=tracking)
        self.ctx.shipment.refresh_from_db()
        self.assertEqual(self.ctx.shipment.tracking_number, tracking)

    def test_br3_05_multiple_allocations_all_completed(self):
        """
        UT-BR3-05 | BR-3 | Shipment with two allocations from two stock items:
                            both are consumed on completion.
        """
        from order.models import SalesOrderAllocation
        from stock.models import StockItem

        # Second stock item, same part
        stock2 = StockItem.objects.create(
            part=self.ctx.part,
            location=self.ctx.location,
            quantity=5,
        )
        alloc2 = _make_allocation(self.ctx.line, stock2, self.ctx.shipment, quantity=2)

        self.ctx.shipment.complete_shipment(user=None)

        # Both stock items must have been reduced / allocations consumed
        self.ctx.stock_item.refresh_from_db()
        stock2.refresh_from_db()
        total_remaining = self.ctx.stock_item.quantity + stock2.quantity
        self.assertEqual(total_remaining, 9)


class TestBR4ShipmentGuards(TestCase):
    """
    BR-4: Guard conditions on complete_shipment().
    """

    def setUp(self):
        worker = patch('InvenTree.status.is_worker_running', return_value=False)
        worker.start()
        self.addCleanup(worker.stop)
        self.ctx = SalesOrderFactory().build(stock_quantity=10)

    def test_br4_01_cannot_complete_twice(self):
        """
        UT-BR4-01 | BR-4 | Completing an already-completed shipment raises error.
        """
        # Allocate and complete once
        _make_allocation(self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=4)
        self.ctx.shipment.complete_shipment(user=None)

        # Second completion must fail
        self.ctx.shipment.refresh_from_db()
        with self.assertRaises(ValidationError):
            self.ctx.shipment.complete_shipment(user=None)

    def test_br4_02_complete_empty_shipment_rejected(self):
        """
        UT-BR4-02 | BR-4 | Completing a shipment with zero allocations raises error.
        """
        # No allocation was made
        with self.assertRaises(ValidationError):
            self.ctx.shipment.complete_shipment(user=None)

    def test_br4_03_no_duplicate_stock_effect_on_double_completion(self):
        """
        UT-BR4-03 | BR-4 | Even if the guard fails silently, stock must not be
                            decremented a second time (no double-spend).
        """
        _make_allocation(self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=4)
        self.ctx.shipment.complete_shipment(user=None)
        self.ctx.stock_item.refresh_from_db()
        stock_after_first = self.ctx.stock_item.quantity

        self.ctx.shipment.refresh_from_db()
        with self.assertRaises(ValidationError):
            self.ctx.shipment.complete_shipment(user=None)

        self.ctx.stock_item.refresh_from_db()
        self.assertEqual(self.ctx.stock_item.quantity, stock_after_first)

    def test_br4_04_state_unchanged_after_failed_completion(self):
        """
        UT-BR4-04 | BR-4 | After a rejected completion, shipment status is unchanged.
        """
        # Attempt to complete with no allocations
        with self.assertRaises(ValidationError):
            self.ctx.shipment.complete_shipment(user=None)

        self.ctx.shipment.refresh_from_db()
        # Shipment must NOT be marked complete
        is_complete = getattr(self.ctx.shipment, 'is_complete', lambda: False)
        if callable(is_complete):
            self.assertFalse(is_complete())
        else:
            self.assertFalse(is_complete)
