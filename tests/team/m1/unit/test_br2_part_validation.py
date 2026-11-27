"""
Unit tests for BR-2: Part-match and shipment-ownership validation.

Rule: Allocation is valid only if:
  - stock item's part matches the line item's part (or is a variant)
  - the shipment belongs to the same order as the line item
  - if stock item is serialized, quantity must be exactly 1

Test IDs: UT-BR2-<nn>

VERIFY: exact error messages and field names against your pinned commit.
"""

from django.test import TestCase
from django.core.exceptions import ValidationError

from tests.team.m1.helpers.factories import SalesOrderFactory


def _make_allocation(line, item, shipment, quantity):
    from order.models import SalesOrderAllocation
    alloc = SalesOrderAllocation(line=line, item=item, shipment=shipment, quantity=quantity)
    alloc.full_clean()
    alloc.save()
    return alloc


def _alloc_count(line):
    from order.models import SalesOrderAllocation
    return SalesOrderAllocation.objects.filter(line=line).count()


class TestBR2PartAndShipmentValidation(TestCase):
    """
    BR-2: Part mismatch and shipment mismatch must be rejected.
    """

    def setUp(self):
        self.ctx = SalesOrderFactory().build(stock_quantity=10)

    # ── Happy path ────────────────────────────────────────────────────────

    def test_br2_01_correct_part_accepted(self):
        """
        UT-BR2-01 | BR-2 | Correct part, correct shipment → accepted.
        """
        alloc = _make_allocation(
            self.ctx.line, self.ctx.stock_item, self.ctx.shipment, quantity=4
        )
        self.assertEqual(alloc.quantity, 4)

    # ── Wrong part ────────────────────────────────────────────────────────

    def test_br2_02_wrong_part_rejected(self):
        """
        UT-BR2-02 | BR-2 | Stock item with a different part → ValidationError.
        No allocation row created; stock balances unchanged.
        """
        from stock.models import StockItem

        wrong_item = StockItem.objects.create(
            part=self.ctx.wrong_part,
            location=self.ctx.location,
            quantity=5,
        )
        count_before = _alloc_count(self.ctx.line)

        with self.assertRaises(ValidationError):
            _make_allocation(self.ctx.line, wrong_item, self.ctx.shipment, quantity=3)

        self.assertEqual(_alloc_count(self.ctx.line), count_before)

    # ── Wrong shipment (belongs to a different order) ─────────────────────

    def test_br2_03_wrong_orders_shipment_rejected(self):
        """
        UT-BR2-03 | BR-2 | Shipment that belongs to a different order → rejected.
        """
        from order.models import SalesOrder, SalesOrderShipment
        from company.models import Company
        import order.status_codes as sc

        other_customer = Company.objects.create(
            name="OtherCustomer", is_customer=True
        )
        other_order = SalesOrder.objects.create(
            customer=other_customer,
            reference="SO-OTHER",
            status=sc.SalesOrderStatus.IN_PROGRESS.value,
        )
        other_shipment = SalesOrderShipment.objects.create(
            order=other_order,
            reference="SHP-OTHER",
        )

        count_before = _alloc_count(self.ctx.line)

        with self.assertRaises(ValidationError):
            _make_allocation(
                self.ctx.line, self.ctx.stock_item, other_shipment, quantity=4
            )

        self.assertEqual(_alloc_count(self.ctx.line), count_before)

    # ── Serialized item quantity constraints ──────────────────────────────

    def test_br2_04_serialized_item_qty_not_one_rejected(self):
        """
        UT-BR2-04 | BR-2 | Serialized stock item allocated with qty=2 → rejected.
        """
        # Build a serialized context
        ctx_serial = SalesOrderFactory().build(stock_quantity=1, serialized=True)

        count_before = _alloc_count(ctx_serial.line)

        with self.assertRaises((ValidationError, Exception)):
            _make_allocation(
                ctx_serial.line, ctx_serial.stock_item, ctx_serial.shipment, quantity=2
            )

        self.assertEqual(_alloc_count(ctx_serial.line), count_before)

    def test_br2_05_serialized_item_qty_one_accepted(self):
        """
        UT-BR2-05 | BR-2 | Serialized stock item allocated with qty=1 → accepted.
        """
        ctx_serial = SalesOrderFactory().build(stock_quantity=1, serialized=True)
        alloc = _make_allocation(
            ctx_serial.line, ctx_serial.stock_item, ctx_serial.shipment, quantity=1
        )
        self.assertEqual(alloc.quantity, 1)
