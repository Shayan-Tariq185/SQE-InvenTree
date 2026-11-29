"""
Test helpers / data factories for M1 unit and browser tests.

Usage:
    from tests.team.m1.helpers.factories import SalesOrderFactory

All factories extend Django's TestCase setup. They create a minimal
but realistic dataset matching the plan's example:
  - 1 Part (salable, non-serialized), quantity = 10
  - 1 Customer (Company)
  - 1 StockLocation
  - 1 StockItem (quantity = 10)
  - 1 SalesOrder (pending/in-progress)
  - 1 SalesOrderLineItem (qty = 10)
  - 1 SalesOrderShipment (not shipped)

A second Part is also created for BR-2 wrong-part tests.
"""

import uuid


def unique_name(prefix: str) -> str:
    """Generate a unique name to avoid collisions between test runs."""
    return f"{prefix}-{uuid.uuid4().hex[:8]}"


class SalesOrderFactory:
    """
    Creates a complete, minimal sales-order fixture in the database.

    Usage inside a Django TestCase:
        factory = SalesOrderFactory()
        ctx = factory.build()
        # ctx.order, ctx.shipment, ctx.stock_item, ctx.line, ctx.part, ctx.wrong_part
    """

    def build(
        self,
        stock_quantity: int = 10,
        line_quantity: int = 10,
        serialized: bool = False,
    ):
        """
        Build the fixture and return a context object.

        Returns:
            SimpleNamespace with attributes:
                .part          – the main Part (salable, non-serialized unless serialized=True)
                .wrong_part    – a second Part for wrong-part tests
                .customer      – Company (is_customer=True)
                .location      – StockLocation
                .stock_item    – StockItem (quantity = stock_quantity)
                .order         – SalesOrder (status = IN_PROGRESS)
                .line          – SalesOrderLineItem (quantity = line_quantity)
                .shipment      – SalesOrderShipment (not shipped)
        """
        from types import SimpleNamespace

        # Lazy imports so the module can be imported without Django being configured
        from company.models import Company
        from part.models import Part
        from stock.models import StockItem, StockLocation
        from order.models import SalesOrder, SalesOrderLineItem, SalesOrderShipment
        from order.status_codes import SalesOrderStatusGroups
        import order.status_codes as sc

        uid = unique_name("M1")

        # ── Company (customer) ──────────────────────────────────────────────
        customer = Company.objects.create(
            name=unique_name("Customer"),
            is_customer=True,
        )

        # ── Parts ──────────────────────────────────────────────────────────
        part = Part.objects.create(
            name=unique_name("PartA"),
            description="Test part for M1",
            salable=True,
            trackable=serialized,
            is_template=False,
        )
        wrong_part = Part.objects.create(
            name=unique_name("PartB"),
            description="Wrong part for BR-2 tests",
            salable=True,
        )

        # ── Stock ──────────────────────────────────────────────────────────
        location = StockLocation.objects.create(
            name=unique_name("Warehouse"),
        )
        stock_item = StockItem.objects.create(
            part=part,
            location=location,
            quantity=stock_quantity,
            serial=("SN-001" if serialized else None),
        )

        # ── Sales Order ────────────────────────────────────────────────────
        # SalesOrder status 10 = PENDING, 20 = IN_PROGRESS (verify against your commit)
        order = SalesOrder.objects.create(
            customer=customer,
            reference=unique_name("SO"),
            status=sc.SalesOrderStatus.IN_PROGRESS.value,
        )

        line = SalesOrderLineItem.objects.create(
            order=order,
            part=part,
            quantity=line_quantity,
        )

        shipment = SalesOrderShipment.objects.create(
            order=order,
            reference=unique_name("SHP"),
        )

        return SimpleNamespace(
            part=part,
            wrong_part=wrong_part,
            customer=customer,
            location=location,
            stock_item=stock_item,
            order=order,
            line=line,
            shipment=shipment,
        )
