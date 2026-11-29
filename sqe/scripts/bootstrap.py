"""Prepare synthetic accounts and explicit workflow settings in the SQE database."""

import json
import os
import sys
from pathlib import Path

root = Path('/home/inventree')
sys.path.insert(0, str(root / 'src/backend/InvenTree'))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'InvenTree.settings')
import django

django.setup()

from django.conf import settings
from django.contrib.auth.models import Group, User

from allauth.account.models import EmailAddress

from common.models import InvenTreeSetting
from users.models import RuleSet, TipResult

if (
    settings.DATABASES['default']['NAME'] != 'sqe'
    or settings.DATABASES['default']['HOST'] != 'db'
):
    raise SystemExit('Bootstrap is restricted to the isolated SQE database')

accounts = json.loads((root / 'sqe/.runtime/accounts.json').read_text())
for role, account in accounts.items():
    user, _ = User.objects.get_or_create(username=account['username'])
    user.email = f'{account["username"]}@example.invalid'
    user.is_active = True
    user.is_staff = role == 'seed'
    user.is_superuser = role == 'seed'
    if not user.check_password(account['password']):
        user.set_password(account['password'])
    user.save()
    EmailAddress.objects.update_or_create(
        user=user, email=user.email, defaults={'verified': True, 'primary': True}
    )
    if role != 'seed':
        group, _ = Group.objects.get_or_create(name=f'SQE {role}')
        for name in ('sales_order', 'part', 'part_category', 'stock', 'stock_location'):
            editable = role == 'operator' and name == 'sales_order'
            RuleSet.objects.update_or_create(
                group=group,
                name=name,
                defaults={
                    'can_view': True,
                    'can_add': editable,
                    'can_change': editable,
                    'can_delete': False,
                },
            )
        user.groups.set([group])
    TipResult.objects.update_or_create(
        user=user, tip_id='org.inventree.i.tip.ftug', defaults={'finished': True}
    )

InvenTreeSetting.set_setting('SALESORDER_SHIPMENT_REQUIRES_CHECK', True)
InvenTreeSetting.set_setting('SALESORDER_DEFAULT_SHIPMENT', False)
print(
    'SQE accounts ready: two non-staff roles and a separate seed account; check-before-send enabled.'
)
