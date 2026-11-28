"""Verify rollback and retry through the pinned allocation view in one SQE process."""

import base64
import json
from unittest.mock import patch
from uuid import uuid4

import m2_step1 as step
from generate import ALLOC
from test_m2_api import Workflow, team_fixture


def run(case, data):
    from django.urls import resolve
    from order.models import SalesOrderAllocation
    from rest_framework.test import APIRequestFactory
    from stock.models import StockItem

    route = ALLOC.format(id=data['order'])
    view = resolve(route)
    account = step.ACCOUNTS['operator']
    auth = base64.b64encode(f"{account['username']}:{account['password']}".encode()).decode()
    second_stock = StockItem.objects.create(
        part_id=data['part'], location_id=data['location'], quantity=10, status=10,
    )
    step.record(second_stock=second_stock.pk)
    body = {
        'shipment': data['shipment'],
        'items': [step.allocation(data, '1'),
                  step.allocation({**data, 'stock': second_stock.pk}, '3')],
    }

    def post(label):
        request = APIRequestFactory().post(route, body, format='json',
                                           HTTP_AUTHORIZATION='Basic ' + auth)
        response = view.func(request, **view.kwargs)
        step.record(case=label, method='POST', route=route, request=body,
                    status=response.status_code, response=response.data)
        return response

    original = StockItem.lock_quantity
    calls = []

    def fail_second_lock(item):
        if item.pk in (data['stock'], second_stock.pk):
            calls.append(item.pk)
        if item.pk == second_stock.pk:
            case.assertEqual(calls, [data['stock'], second_stock.pk])
            rows = list(SalesOrderAllocation.objects.filter(
                line_id=data['line']).values('pk', 'line_id', 'item_id', 'shipment_id', 'quantity'))
            step.record(fault='StockItem.lock_quantity returned False for the second stock row',
                        lock_order=list(calls), uncommitted_allocations=rows)
            case.assertEqual(len(rows), 1)
            case.assertEqual(rows[0]['quantity'], 1)
            case.assertEqual(rows[0]['item_id'], data['stock'])
            return False
        return original(item)

    before = case.state('before', data)
    case.assertEqual(before['allocations'], [])
    case.assertEqual(len(before['stock']), 2)
    with patch.object(StockItem, 'lock_quantity', fail_second_lock):
        failed = post('faulted-request')
    after_failure = case.state('after-failure', data)
    case.assertEqual(len(calls), 2)
    case.assertEqual(failed.status_code, 400)
    case.assertEqual(str(failed.data['stock_item']), 'Stock item no longer exists')
    case.assertEqual(after_failure, before)

    case.assertIs(StockItem.lock_quantity, original)
    retried = post('retry')
    after_retry = case.state('after-retry', data)
    case.assertEqual(retried.status_code, 201)
    case.check_reservation(before, after_retry, body, retried.data)
    rolled_back_pk = next(event['uncommitted_allocations'][0]['pk']
                          for event in step.EVENTS if 'fault' in event)
    case.assertNotIn(rolled_back_pk, {row['pk'] for row in after_retry['allocations']})


def main():
    step.fixture = team_fixture
    case = Workflow()
    case.step = step
    name = 'SQE-' + uuid4().hex[:24]
    step.record(seed_started=name)
    try:
        data = team_fixture('seed', name)
        step.record(fixture=data)
        run(case, data)
        step.record(outcome='pass')
    except Exception as error:
        step.record(outcome='error', type=type(error).__name__, detail=str(error))
        raise
    finally:
        try:
            step.record(cleanup=team_fixture('cleanup', name))
        finally:
            output = json.dumps(step.EVENTS, default=str, indent=2)
            for account in step.ACCOUNTS.values():
                basic = base64.b64encode(f"{account['username']}:{account['password']}".encode()).decode()
                for value in (account['username'], account['password'], basic):
                    output = output.replace(value, '[redacted]')
            print(output)


if __name__ == '__main__':
    main()
