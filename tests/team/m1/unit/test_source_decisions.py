"""Integration additions tied to actual baseline decisions, not a hypothetical OR.

AI-assisted completion by Shayan; original M1 work is retained separately in Git.
"""
from datetime import date
from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.test import TestCase

from order.models import SalesOrderAllocation
from part.models import Part
from stock.models import StockItem
from tests.team.m1.helpers.factories import SalesOrderFactory


class SourceDecisions(TestCase):
    def setUp(self):
        self.ctx = SalesOrderFactory().build()

    def allocation(self, **changes):
        values = dict(line=self.ctx.line, item=self.ctx.stock_item,
                      shipment=self.ctx.shipment, quantity=4)
        values.update(changes)
        return SalesOrderAllocation(**values)

    def test_no_shipment_is_allowed_by_model(self):
        allocation = self.allocation(shipment=None)
        allocation.full_clean()
        allocation.save()
        self.assertIsNone(SalesOrderAllocation.objects.get(pk=allocation.pk).shipment_id)

    def test_missing_stock_reference_rejected(self):
        allocation = self.allocation()
        allocation.item_id = 2147483647
        with self.assertRaisesMessage(ValidationError, 'Stock item has not been assigned'):
            allocation.clean()

    def test_line_without_part_rejected(self):
        self.ctx.line.part = None
        self.ctx.line.save()
        with self.assertRaises(ValidationError):
            self.allocation().clean()
        self.assertEqual(self.ctx.line.allocations.count(), 0)

    def test_missing_part_foreign_key_rejected(self):
        # In-memory dangling FK exercises the existing DoesNotExist defense without
        # creating an invalid persisted FK or disabling database constraints.
        self.ctx.line.part_id = 2147483647
        allocation = self.allocation()
        allocation.line = self.ctx.line
        with self.assertRaisesMessage(ValidationError, 'without a part'):
            allocation.clean()
        self.assertEqual(self.ctx.line.allocations.count(), 0)

    def test_variant_stock_is_accepted(self):
        self.ctx.part.is_template = True
        self.ctx.part.save()
        variant = Part.objects.create(name='M1 variant', salable=True,
                                      variant_of=self.ctx.part)
        item = StockItem.objects.create(part=variant, quantity=10, location=self.ctx.location)
        allocation = self.allocation(item=item)
        allocation.full_clean()
        allocation.save()
        self.assertEqual(SalesOrderAllocation.objects.get(pk=allocation.pk).item.part_id, variant.pk)

    def test_edit_excludes_its_own_reserved_quantity(self):
        allocation = self.allocation(quantity=10)
        allocation.full_clean()
        allocation.save()
        allocation.quantity = 9
        allocation.full_clean()
        allocation.save()
        self.assertEqual(self.ctx.stock_item.unallocated_quantity(), 1)

    def test_serial_condition_full_truth_table(self):
        # Actual clean() decision: bool(item.serial) AND quantity != 1.
        # Every Boolean combination is feasible. Only TT must reject.
        for serial, quantity, rejected in [('', 1, False), ('', 2, False),
                                            ('M1-SERIAL', 1, False), ('M1-SERIAL', 2, True)]:
            with self.subTest(serial=serial, quantity=quantity):
                allocation = self.allocation(quantity=quantity)
                # Set only the in-memory value to isolate this validator's decision;
                # serialized inventory construction is covered by the original ORM tests.
                allocation.item.serial = serial
                if rejected:
                    with self.assertRaises(ValidationError) as error:
                        allocation.clean()
                    self.assertIn('Quantity must be 1', str(error.exception))
                else:
                    allocation.clean()
                self.assertEqual(self.ctx.line.allocations.count(), 0)

    def test_check_required_full_truth_table(self):
        allocation = self.allocation()
        allocation.save()
        user = get_user_model().objects.create_user(username='m1-checker')
        # Actual check_can_complete decision: requires_check AND not is_checked().
        # MC/DC: FF/TF and TF/TT (requires_check, checked), plus all four MCC rows.
        for required, checked in [(False, False), (False, True), (True, False), (True, True)]:
            with self.subTest(required=required, checked=checked):
                self.ctx.shipment.checked_by = user if checked else None
                self.ctx.shipment.save()
                with patch('order.models.get_global_setting', return_value=required):
                    rejected = required and not checked
                    self.assertEqual(self.ctx.shipment.check_can_complete(raise_error=False), not rejected)
                    if rejected:
                        with self.assertRaisesMessage(ValidationError, 'must be checked'):
                            self.ctx.shipment.check_can_complete()
                    else:
                        self.assertTrue(self.ctx.shipment.check_can_complete())
                self.ctx.shipment.refresh_from_db()
                self.assertIsNone(self.ctx.shipment.shipment_date)
                self.assertEqual(self.ctx.line.allocations.count(), 1)

    def test_empty_and_already_sent_guards_return_false_or_raise(self):
        self.assertFalse(self.ctx.shipment.check_can_complete(raise_error=False))
        with self.assertRaisesMessage(ValidationError, 'no allocated stock'):
            self.ctx.shipment.check_can_complete()
        self.ctx.shipment.shipment_date = date.today()
        self.ctx.shipment.save()
        self.assertTrue(self.ctx.shipment.is_complete())
        self.assertFalse(self.ctx.shipment.check_can_complete(raise_error=False))
        with self.assertRaisesMessage(ValidationError, 'already been sent'):
            self.ctx.shipment.check_can_complete()

    def test_unallocated_quantity_clamps_legacy_overallocation_to_zero(self):
        self.allocation(quantity=11).save()  # bypass validator to exercise defensive clamp
        self.assertEqual(self.ctx.stock_item.allocation_count(), 11)
        self.assertEqual(self.ctx.stock_item.unallocated_quantity(), 0)

    def test_completion_metadata_full_quantity_and_compatibility_wrapper(self):
        allocation = self.allocation(quantity=10)
        allocation.save()
        # Compatibility wrapper executes the real bulk stock transition directly.
        allocation.complete_allocation()
        allocation.refresh_from_db()
        self.assertEqual(allocation.item_id, self.ctx.stock_item.pk)
        self.assertEqual(allocation.item.quantity, 10)
        self.assertEqual(allocation.item.customer_id, self.ctx.customer.pk)
        self.assertEqual(allocation.item.sales_order_id, self.ctx.order.pk)
        self.assertIsNone(allocation.item.location_id)
        self.ctx.line.refresh_from_db()
        self.assertEqual(self.ctx.line.shipped, 10)

    def test_real_completion_preserves_all_metadata(self):
        self.allocation().save()
        with patch('InvenTree.status.is_worker_running', return_value=False):
            self.ctx.shipment.complete_shipment(user=None, tracking_number='TRACK-M1',
                invoice_number='INV-M1', link='https://example.invalid/m1')
        self.ctx.shipment.refresh_from_db()
        self.assertEqual(self.ctx.shipment.tracking_number, 'TRACK-M1')
        self.assertEqual(self.ctx.shipment.invoice_number, 'INV-M1')
        self.assertEqual(self.ctx.shipment.link, 'https://example.invalid/m1')
        self.assertIsNotNone(self.ctx.shipment.shipment_date)

    def test_two_allocations_share_stock_and_line(self):
        first = self.allocation(quantity=4)
        first.save()
        second = self.allocation(quantity=2)
        second.save()
        self.ctx.shipment.complete_allocations(self.ctx.shipment.allocations.all())
        self.ctx.stock_item.refresh_from_db()
        self.ctx.line.refresh_from_db()
        first.refresh_from_db()
        second.refresh_from_db()
        self.assertEqual(self.ctx.stock_item.quantity, 4)
        self.assertEqual(self.ctx.line.shipped, 6)
        self.assertEqual(first.item.quantity, 4)
        self.assertEqual(second.item.quantity, 2)
        self.assertEqual(first.item.customer_id, self.ctx.customer.pk)
        self.assertEqual(second.item.customer_id, self.ctx.customer.pk)

    def test_empty_bulk_completion_does_not_change_stock(self):
        self.ctx.shipment.complete_allocations(SalesOrderAllocation.objects.none())
        self.ctx.stock_item.refresh_from_db()
        self.ctx.line.refresh_from_db()
        self.assertEqual(self.ctx.stock_item.quantity, 10)
        self.assertEqual(self.ctx.line.shipped, 0)

    def test_bulk_completion_skips_stock_deleted_after_materialization(self):
        allocation = self.allocation()
        allocation.save()
        queryset = self.ctx.shipment.allocations.all()
        stock_id = self.ctx.stock_item.pk

        class ConcurrentDelete:
            def select_related(self, *fields):
                materialized = list(queryset.select_related(*fields))
                # Deterministic interleaving at the query boundary: another operation
                # removes stock after allocation objects are read, before stock locks.
                StockItem.objects.filter(pk=stock_id).delete()
                return materialized

        self.ctx.shipment.complete_allocations(ConcurrentDelete())
        self.ctx.line.refresh_from_db()
        self.ctx.shipment.refresh_from_db()
        self.assertFalse(StockItem.objects.filter(pk=stock_id).exists())
        self.assertEqual(self.ctx.line.shipped, 0)
        self.assertIsNone(self.ctx.shipment.shipment_date)
        self.assertEqual(self.ctx.shipment.allocations.count(), 0)

    def test_wrong_shipment_identifies_both_related_fields(self):
        other = SalesOrderFactory().build()
        allocation = self.allocation(shipment=other.shipment)
        with self.assertRaises(ValidationError) as error:
            allocation.clean()
        # Users need errors on both inconsistent related selections, rather than
        # a generic rejection that leaves one selection looking valid.
        self.assertEqual(set(error.exception.message_dict), {'line', 'shipment'})
        self.assertEqual(self.ctx.line.allocations.count(), 0)

    def test_partial_compatibility_wrapper_refreshes_the_shipped_child(self):
        allocation = self.allocation(quantity=4)
        allocation.save()
        original_stock = allocation.item_id
        allocation.complete_allocation()
        # The wrapper promises a refreshed instance, so assert it before manually
        # reloading: an obsolete original stock reference must not reach callers.
        self.assertNotEqual(allocation.item_id, original_stock)
        self.assertEqual(allocation.item.quantity, 4)
        self.assertEqual(allocation.item.customer_id, self.ctx.customer.pk)
        self.assertEqual(allocation.item.parent_id, original_stock)
        persisted = SalesOrderAllocation.objects.get(pk=allocation.pk)
        self.assertEqual(persisted.item_id, allocation.item_id)

    def test_serial_mcc_with_valid_persisted_inventory(self):
        serialized = SalesOrderFactory().build(stock_quantity=1, serialized=True)
        # All four Boolean rows use valid inventory. A fractional requested quantity
        # isolates the serial rule without also exceeding its physical stock of one.
        rows = [(self.ctx, Decimal('1'), False), (self.ctx, Decimal('0.5'), False),
                (serialized, Decimal('1'), False), (serialized, Decimal('0.5'), True)]
        for context, quantity, reject in rows:
            with self.subTest(serial=bool(context.stock_item.serial), quantity=quantity):
                allocation = SalesOrderAllocation(line=context.line, item=context.stock_item,
                    shipment=context.shipment, quantity=quantity)
                if reject:
                    with self.assertRaisesMessage(ValidationError, 'Quantity must be 1 for serialized stock item'):
                        allocation.full_clean()
                else:
                    allocation.full_clean()
                self.assertEqual(context.line.allocations.count(), 0)

    def test_completion_queues_one_low_stock_check_per_touched_part(self):
        from django_q.models import OrmQ
        from django_q.signing import SignedPackage

        first, second = self.allocation(quantity=4), self.allocation(quantity=2)
        first.save()
        second.save()
        previous = set(OrmQ.objects.values_list('pk', flat=True))
        self.ctx.shipment.complete_allocations(self.ctx.shipment.allocations.all())
        jobs = [SignedPackage.loads(row.payload) for row in OrmQ.objects.exclude(pk__in=previous)]
        checks = [job for job in jobs if getattr(job['func'], '__name__', job['func']) == 'notify_low_stock_if_required']
        self.assertEqual(len(checks), 1)
        self.assertEqual(tuple(checks[0]['args']), (self.ctx.part.pk,))
        self.assertEqual(checks[0]['group'], 'notification')

    def test_completion_refreshes_quantity_changed_after_allocation_read(self):
        self.allocation().save()
        queryset = self.ctx.shipment.allocations.all()
        stock_id = self.ctx.stock_item.pk

        class StockAdjustment:
            def select_related(self, *fields):
                materialized = list(queryset.select_related(*fields))
                # Deterministic query-boundary interleaving, not a claim of thread stress.
                StockItem.objects.filter(pk=stock_id).update(quantity=8)
                return materialized

        self.ctx.shipment.complete_allocations(StockAdjustment())
        self.ctx.stock_item.refresh_from_db()
        self.ctx.line.refresh_from_db()
        self.assertEqual(self.ctx.stock_item.quantity, 4)
        self.assertEqual(self.ctx.line.shipped, 4)
        self.assertEqual(sum(StockItem.objects.filter(part=self.ctx.part).values_list('quantity', flat=True)), 8)

    def test_completion_preserves_another_shipment_increment_after_read(self):
        from order.models import SalesOrderShipment

        self.allocation().save()
        queryset = self.ctx.shipment.allocations.all()
        other = SalesOrderShipment.objects.create(order=self.ctx.order, reference='M1-OTHER')
        extra = StockItem.objects.create(part=self.ctx.part, location=self.ctx.location, quantity=1)
        extra_allocation = self.allocation(item=extra, shipment=other, quantity=1)
        extra_allocation.save()

        class OtherShipmentCompletion:
            def select_related(self, *fields):
                materialized = list(queryset.select_related(*fields))
                # Complete a real second shipment after the first allocation's line
                # object was cached but before its locking reread.
                other.complete_allocations(other.allocations.all())
                return materialized

        self.ctx.shipment.complete_allocations(OtherShipmentCompletion())
        self.ctx.line.refresh_from_db()
        self.ctx.stock_item.refresh_from_db()
        extra_allocation.refresh_from_db()
        self.assertEqual(self.ctx.line.shipped, 5)
        self.assertEqual(self.ctx.stock_item.quantity, 6)
        self.assertEqual(extra_allocation.item.customer_id, self.ctx.customer.pk)
