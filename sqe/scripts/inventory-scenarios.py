"""Read-only inventory of the isolated database's exact synthetic scenario names."""

import json
import os
import sys

sys.path.insert(0, '/home/inventree/src/backend/InvenTree')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'InvenTree.settings')
import django

django.setup()
from django.conf import settings

from order.models import SalesOrder
from part.models import Part

if (
    settings.DATABASES['default']['NAME'] != 'sqe'
    or settings.DATABASES['default']['HOST'] != 'db'
):
    raise SystemExit('Inventory is restricted to the isolated SQE database')
pattern = r'^SQE-[a-f0-9]{24}$'
result = {
    'orders': list(
        SalesOrder.objects.filter(reference__regex=pattern).values('pk', 'reference')
    ),
    'parts': list(Part.objects.filter(name__regex=pattern).values('pk', 'name')),
}
print('SQE_JSON=' + json.dumps(result, sort_keys=True))
