"""Create, inspect or remove exactly one synthetic team scenario."""

import argparse
import json
import os
import re
import sys

sys.path.insert(0, '/home/inventree/src/backend/InvenTree')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'InvenTree.settings')
import django

django.setup()

from django.conf import settings
from django.contrib.auth.models import User
from django.db import transaction

from company.models import Company
from order.models import (
    SalesOrder,
    SalesOrderAllocation,
    SalesOrderLineItem,
    SalesOrderShipment,
)
from part.models import Part
from stock.models import StockItem, StockLocation

parser = argparse.ArgumentParser()
parser.add_argument('action', choices=['seed', 'snapshot', 'cleanup'])
parser.add_argument('name')
parser.add_argument('--required', type=int, default=4)
parser.add_argument('--stock', type=int, default=10)
parser.add_argument('--unchecked', action='store_true')
args = parser.parse_args()
if not re.fullmatch(r'SQE-[a-f0-9]{24}', args.name):
    raise SystemExit('A complete SQE scenario identifier is required')
if (
    settings.DATABASES['default']['NAME'] != 'sqe'
    or settings.DATABASES['default']['HOST'] != 'db'
):
    raise SystemExit(
        'Refusing to modify a database outside the isolated SQE Compose environment'
    )

name = args.name
with transaction.atomic():
    if args.action == 'seed':
        if Part.objects.filter(name=name).exists():
            raise SystemExit('Scenario already exists; use a new unique identifier')
        if not 0 < args.required <= 100 or not 0 < args.stock <= 100:
            raise SystemExit('Synthetic quantities must be between 1 and 100')
        customer = Company.objects.create(name=name, is_customer=True)
        part = Part.objects.create(
            name=name,
            description='Synthetic SQE part',
            salable=True,
            active=True,
            virtual=False,
        )
        location = StockLocation.objects.create(name=name)
        stock = StockItem.objects.create(
            part=part, location=location, quantity=args.stock, status=10
        )
        order = SalesOrder.objects.create(
            reference=name,
            customer=customer,
            status=10,
            description='Synthetic SQE order',
        )
        line = SalesOrderLineItem.objects.create(
            order=order, part=part, quantity=args.required
        )
        shipment = SalesOrderShipment.objects.create(
            order=order,
            reference='S1',
            checked_by=None
            if args.unchecked
            else User.objects.get(username='sqe_operator'),
        )
        result = {
            'name': name,
            'customer': customer.pk,
            'part': part.pk,
            'location': location.pk,
            'stock': stock.pk,
            'order': order.pk,
            'line': line.pk,
            'shipment': shipment.pk,
            'required': args.required,
            'initial_stock': args.stock,
        }
    elif args.action == 'snapshot':
        orders = SalesOrder.objects.filter(reference=name)
        result = {
            'orders': list(orders.values('pk', 'reference', 'status')),
            'lines': list(
                SalesOrderLineItem.objects.filter(order__in=orders).values(
                    'pk', 'quantity', 'shipped'
                )
            ),
            'shipments': list(
                SalesOrderShipment.objects.filter(order__in=orders).values(
                    'pk',
                    'reference',
                    'shipment_date',
                    'checked_by_id',
                    'tracking_number',
                    'invoice_number',
                    'link',
                )
            ),
            'allocations': list(
                SalesOrderAllocation.objects.filter(line__order__in=orders).values(
                    'pk', 'line_id', 'item_id', 'shipment_id', 'quantity'
                )
            ),
            'stock': list(
                StockItem.objects.filter(part__name=name).values(
                    'pk',
                    'quantity',
                    'location_id',
                    'customer_id',
                    'sales_order_id',
                    'parent_id',
                )
            ),
        }
    else:
        orders = SalesOrder.objects.filter(reference=name)
        SalesOrderAllocation.objects.filter(line__order__in=orders).delete()
        StockItem.objects.filter(part__name=name).delete()
        orders.delete()
        Part.objects.filter(name=name).delete()
        Company.objects.filter(name=name).delete()
        StockLocation.objects.filter(name=name).delete()
        remaining = sum(
            q.count()
            for q in (
                SalesOrder.objects.filter(reference=name),
                Part.objects.filter(name=name),
                Company.objects.filter(name=name),
                StockLocation.objects.filter(name=name),
            )
        )
        if remaining:
            raise RuntimeError(f'Cleanup incomplete: {remaining} owned records remain')
        result = {'name': name, 'remaining': remaining}

print('SQE_JSON=' + json.dumps(result, default=str, sort_keys=True))
