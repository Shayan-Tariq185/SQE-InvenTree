"""Collect contract-generated API tests and pinned workflow decision tests."""

import argparse
import base64
import contextlib
import hashlib
import io
import json
import re
import runpy
import sys
import time
import unittest
from decimal import Decimal
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request
from uuid import uuid4

from generate import ALLOC, SHIP

ROOT = Path('sqe')
SPEC = ROOT / 'docs/member2/workflow.openapi.json'
DATA = ROOT / 'evidence/member2/m2-steps23/generated.json'
MANIFEST = json.loads(DATA.read_bytes())
if MANIFEST['spec_sha256'] != hashlib.sha256(SPEC.read_bytes()).hexdigest():
    raise RuntimeError('Regenerate cases from the original contract before collection')


def team_fixture(action, name, *options):
    # Reuse the exact team script in one process to avoid repeated Django startup.
    original = sys.argv
    out = io.StringIO()
    try:
        sys.argv = ['scenario.py', action, name, *options]
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(io.StringIO()):
            runpy.run_path(str(ROOT / 'scripts/scenario.py'))
    finally:
        sys.argv = original
    return json.loads(next(line[9:] for line in out.getvalue().splitlines()
                           if line.startswith('SQE_JSON=')))


def write_http(step, label, method, route, body, role):
    account = step.ACCOUNTS[role]
    auth = base64.b64encode(f"{account['username']}:{account['password']}".encode()).decode()
    request = Request(step.BASE + route, method=method,
                      data=json.dumps(body).encode() if body is not None else None,
                      headers={'Authorization': 'Basic ' + auth, 'Accept': 'application/json',
                               'Content-Type': 'application/json'})
    try:
        response = step.OPENER.open(request, timeout=25)
    except HTTPError as error:
        response = error
    with response:
        status = response.code
        raw = response.read()
        try:
            payload = json.loads(raw)
        except ValueError:
            payload = None if not raw else {'non_json_bytes': len(raw)}
    step.record(case=label, method=method, route=route, role=role, request=body, status=status, response=payload)
    return status, payload


class Workflow(unittest.TestCase):
    def setUp(self):
        import m2_step1 as step
        self.step = step
        step.fixture = team_fixture
        step.EVENTS.clear()
        self.pending = set()

    def seed(self, unchecked=False):
        name = 'SQE-' + uuid4().hex[:24]
        self.step.record(seed_started=name)
        args = ['--stock', MANIFEST['fixture']['physical'],
                '--required', MANIFEST['fixture']['order_quantity']]
        if unchecked:
            args.append('--unchecked')
        data = team_fixture('seed', name, *args)
        self.step.record(fixture=data)
        self.addCleanup(self.remove, name)
        return data

    def remove(self, name):
        if name in self.pending:
            self.step.record(cleanup_deferred=name)
            self.fail('Task outcome unresolved. Cleanup deferred.')
        cleanup = team_fixture('cleanup', name)
        self.step.record(cleanup=cleanup)
        self.assertEqual(cleanup['remaining'], 0)

    def state(self, label, data):
        state = self.step.snapshot(label, data)
        from order.models import SalesOrderShipment
        metadata = SalesOrderShipment.objects.filter(pk=data['shipment']).values(
            'delivery_date', 'link').get()
        extra = json.loads(json.dumps(metadata, default=str))
        state['shipments'][0].update(extra)
        return state

    def send(self, label, route, body, role='operator', method='POST'):
        return write_http(self.step, label, method, route, body, role)

    def reserve(self, data, body, label='reserve'):
        before = self.state(label + '-before', data)
        status, response = self.send(label, ALLOC.format(id=data['order']), body)
        after = self.state(label + '-after', data)
        self.assertEqual(status, 201)
        self.check_reservation(before, after, body, response)

    def check_reservation(self, before, after, body, response):
        for field in ('orders', 'lines', 'shipments', 'stock'):
            self.assertEqual(after[field], before[field])
        consumed = [(row['line_item'], row['stock_item'], body.get('shipment'), Decimal(row['quantity']))
                    for row in body['items']]
        existing = {row['pk'] for row in before['allocations']}
        self.assertEqual([row for row in after['allocations'] if row['pk'] in existing],
                         before['allocations'])
        new = [(row['line_id'], row['item_id'], row['shipment_id'], Decimal(row['quantity']))
               for row in after['allocations'] if row['pk'] not in existing]
        self.assertCountEqual(consumed, new)
        self.assertEqual(response['shipment'], body.get('shipment'))
        self.assertEqual([Decimal(row['quantity']) for row in response['items']],
                         [Decimal(row['quantity']) for row in body['items']])

    def linked(self, data, quantity='4'):
        return {'shipment': data['shipment'], 'items': [self.step.allocation(data, quantity)]}

    def ship(self, data, body, target=None, role='operator'):
        self.pending.add(data['name'])
        status, response = self.send('ship', SHIP.format(id=target or data['shipment']), body, role)
        if status in (400, 401, 403, 404, 409) and not (isinstance(response, dict) and response.get('task_id')):
            self.pending.discard(data['name'])
        return status, response

    def completed(self, data, before, task, body):
        self.assertEqual(task['http_status'], 200)
        self.assertTrue(task['task_id'] and task['exists'])
        self.assertEqual((task['pending'], task['complete'], task['success']), (True, False, False))
        task_id = task['task_id']
        deadline = time.monotonic() + 45
        while time.monotonic() < deadline:
            poll_status, task = self.step.http('task-poll', f'/api/background-task/{task_id}/')
            if task['complete']:
                break
            time.sleep(0.5)
        self.assertEqual(poll_status, 200)
        self.assertEqual(task['task_id'], task_id)
        self.assertTrue(task['exists'] and task['complete'] and task['success'])
        self.assertFalse(task['pending'])
        self.pending.discard(data['name'])
        after = self.state('completed', data)
        shipment, = after['shipments']
        from InvenTree.helpers import current_date
        from datetime import timedelta
        if body.get('shipment_date'):
            self.assertEqual(shipment['shipment_date'], body['shipment_date'])
        else:
            self.assertIn(shipment['shipment_date'],
                          [str(current_date()), str(current_date() - timedelta(days=1))])
        self.assertEqual(shipment['delivery_date'], body.get('delivery_date', before['shipments'][0]['delivery_date']))
        self.assertEqual(shipment['pk'], data['shipment'])
        for field in ('tracking_number', 'invoice_number', 'link'):
            self.assertEqual(shipment[field], body.get(field) or before['shipments'][0][field])
        self.assertEqual(Decimal(after['lines'][0]['shipped']), 4)
        original, = [row for row in after['stock'] if row['pk'] == data['stock']]
        child, = [row for row in after['stock'] if row['pk'] != data['stock']]
        self.assertEqual((Decimal(original['quantity']), original['location_id'], original['customer_id']),
                         (Decimal(data['initial_stock']) - 4, data['location'], None))
        self.assertEqual((Decimal(child['quantity']), child['customer_id'], child['sales_order_id'],
                          child['parent_id'], child['location_id']),
                         (4, data['customer'], data['order'], data['stock'], None))
        self.assertEqual(after['allocations'], [{**before['allocations'][0], 'item_id': child['pk']}])
        return after

    def generated(self, case):
        data = self.seed()
        if case['route'] == SHIP:
            self.reserve(data, self.linked(data))
        before = self.state('generated-before', data)
        if case['route'] == ALLOC:
            self.assertEqual(Decimal(before['stock'][0]['quantity']), Decimal(MANIFEST['fixture']['physical']))
            self.assertEqual(sum(Decimal(row['quantity']) for row in before['allocations']),
                             Decimal(MANIFEST['fixture']['reserved']))
        # Unused in every relevant entity table in this dedicated fixture database.
        missing = 2147483647
        if '$missing' in json.dumps(case):
            from order.models import SalesOrder, SalesOrderLineItem, SalesOrderShipment
            from stock.models import StockItem
            self.assertFalse(any(model.objects.filter(pk=missing).exists()
                                 for model in (SalesOrder, SalesOrderLineItem, SalesOrderShipment, StockItem)))

        def bind(value):
            if isinstance(value, dict):
                return {key: bind(item) for key, item in value.items()}
            if isinstance(value, list):
                return [bind(item) for item in value]
            if isinstance(value, str) and value.startswith('$'):
                return missing if value == '$missing' else data[value[1:]]
            return value

        body = bind(case['body'])
        target = bind(case['path_id'])
        if case['route'] == SHIP:
            status, response = self.ship(data, body, target)
        else:
            status, response = self.send('generated-write', ALLOC.format(id=target), body)
        if status == 200 and case['route'] == SHIP:
            self.completed(data, before, response, body or {})
        else:
            after = self.state('generated-after', data)
            if status == 201 and case['route'] == ALLOC:
                self.check_reservation(before, after, body, response)
            else:
                self.assertEqual(after, before)
        self.assertEqual(status, case['status'])
        if status == 400:
            field = case['field'].split('.')[-1]
            if field not in ('0', 'body'):
                self.assertTrue(field in str(response) or 'non_field_errors' in response)

    def reject(self, data, route, body, status, message, role='operator'):
        before = self.state('rejection-before', data)
        actual, response = (self.ship(data, body, role=role) if route == SHIP
                            else self.send('reject', route, body, role))
        self.assertEqual(self.state('rejection-after', data), before)
        self.assertEqual(actual, status)
        self.assertIn(message, str(response))

    def test_B01_allocate_ship_repeat(self):
        data = self.seed()
        self.reject(data, ALLOC.format(id=data['order']), self.linked(data, '11'), 400, 'Available quantity')
        self.reserve(data, self.linked(data))
        read = self.step.read_back('allocated-api-readback', data)
        stock, = self.step.rows(read['stock'])
        physical, allocated = Decimal(stock['quantity']), Decimal(stock['allocated'])
        self.assertEqual((physical, allocated, physical - allocated), (10, 4, 6))
        self.step.record(physical=str(physical), reserved=str(allocated), available=str(physical - allocated))
        before = self.state('ship-before', data)
        status, task = self.ship(data, {})
        self.assertEqual(status, 200)
        final = self.completed(data, before, task, {})
        self.step.read_back('shipped-api-readback', data)
        self.reject(data, SHIP, {}, 400, 'already been sent')
        self.assertEqual(self.state('repeat-final', data), final)
        self.reject(data, ALLOC.format(id=data['order']), self.linked(data, '1'), 400, 'already been shipped')

    def test_B02_wrong_shipment_order(self):
        data, other = self.seed(), self.seed()
        other_before = self.state('other-before', other)
        self.reject(data, ALLOC.format(id=data['order']),
                    {**self.linked(data), 'shipment': other['shipment']}, 400, 'not associated')
        self.assertEqual(self.state('other-after', other), other_before)

    def test_B03_empty_and_unchecked(self):
        data = self.seed(unchecked=True)
        self.reject(data, SHIP, {}, 400, 'no allocated stock')
        self.reserve(data, self.linked(data))
        self.reject(data, SHIP, {}, 400, 'must be checked')
        before = self.state('check-before', data)
        status, actor = self.step.http('actor', '/api/user/me/')
        self.assertEqual(status, 200)
        status, _ = self.send('check', f"/api/order/so/shipment/{data['shipment']}/",
                              {'checked_by': actor['pk']}, method='PATCH')
        checked = self.state('check-after', data)
        self.assertEqual(status, 200)
        expected = {**before, 'shipments': [{**before['shipments'][0], 'checked_by_id': actor['pk']}]}
        self.assertEqual(checked, expected)
        status, task = self.ship(data, {})
        self.assertEqual(status, 200)
        self.completed(data, checked, task, {})

    def test_B04_reviewer(self):
        data = self.seed()
        self.step.read_back('reviewer-read', data, 'reviewer')
        self.reject(data, ALLOC.format(id=data['order']), self.linked(data), 403, 'permission', 'reviewer')
        self.reserve(data, self.linked(data))
        self.reject(data, SHIP, {}, 403, 'permission', 'reviewer')

    def test_B05_repeat_allocation(self):
        data = self.seed()
        body = self.linked(data)
        self.reserve(data, body, 'first-reservation')
        self.reserve(data, body, 'second-reservation')
        read = self.step.read_back('repeat-allocation-api', data)
        stock, = self.step.rows(read['stock'])
        self.assertEqual((Decimal(stock['quantity']), Decimal(stock['allocated'])), (10, 8))
        self.reject(data, ALLOC.format(id=data['order']), body, 400, 'Available quantity')

    def test_B06_checked_empty(self):
        data = self.seed()
        self.reject(data, SHIP, {}, 400, 'no allocated stock')

    def test_B07_wrong_order_line(self):
        data, other = self.seed(), self.seed()
        before = self.state('other-before', other)
        body = self.linked(data)
        body['items'][0]['line_item'] = other['line']
        self.reject(data, ALLOC.format(id=data['order']), body, 400,
                    'Line item is not associated with this order')
        self.assertEqual(self.state('other-after', other), before)

    def test_B08_fully_reserved(self):
        data = self.seed()
        self.reserve(data, self.linked(data, '10'))
        read = self.step.read_back('fully-reserved-api', data)
        stock, = self.step.rows(read['stock'])
        self.assertEqual((Decimal(stock['quantity']), Decimal(stock['allocated'])), (10, 10))
        self.reject(data, ALLOC.format(id=data['order']), self.linked(data, '0.00001'), 400,
                    'Available quantity (0)')


def parameterize(case):
    def test(self):
        if not case['live']:
            self.skipTest(case['source'])
        self.generated(case)
    return test


for vector in MANIFEST['cases']:
    setattr(Workflow, 'test_' + vector['id'], parameterize(vector))


class Results(unittest.TextTestResult):
    def __init__(self, *args):
        super().__init__(*args)
        self.records = []

    def startTest(self, test):
        if hasattr(test, 'step'):
            test.step.EVENTS.clear()
        self.entry = {'test': test._testMethodName, 'outcome': None}
        super().startTest(test)

    def addSuccess(self, test):
        self.entry['outcome'] = 'pass'
        super().addSuccess(test)

    def addSkip(self, test, reason):
        self.entry.update(outcome='skip', reason=reason)
        super().addSkip(test, reason)

    def addFailure(self, test, error):
        self.entry.update(outcome='fail', reason=str(error[1]))
        super().addFailure(test, error)

    def addError(self, test, error):
        self.entry.update(outcome='error', reason=str(error[1]))
        super().addError(test, error)

    def stopTest(self, test):
        self.entry['events'] = list(test.step.EVENTS) if hasattr(test, 'step') else []
        self.records.append(self.entry)
        super().stopTest(test)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--collect', action='store_true')
    parser.add_argument('--match', help='Only run test IDs matching this regular expression')
    args = parser.parse_args()
    methods = unittest.defaultTestLoader.getTestCaseNames(Workflow)
    if args.match:
        methods = [name for name in methods if re.search(args.match, name)]
    if not methods:
        parser.error('No tests selected')
    if args.collect:
        print(json.dumps({'count': len(methods), 'tests': methods}, indent=2))
        return 0
    import m2_step1 as step
    stream = io.StringIO()
    with contextlib.redirect_stdout(stream), contextlib.redirect_stderr(stream):
        result = unittest.TextTestRunner(stream=stream, resultclass=Results).run(
            unittest.TestSuite(Workflow(name) for name in methods))
    counts = {key: sum(row['outcome'] == key for row in result.records)
              for key in ('pass', 'fail', 'error', 'skip')}
    output = json.dumps({'collected': len(methods), 'counts': counts, 'tests': result.records}, indent=2)
    for account in step.ACCOUNTS.values():
        basic = base64.b64encode(f"{account['username']}:{account['password']}".encode()).decode()
        for value in (account['username'], account['password'], basic):
            output = output.replace(value, '[redacted]')
    print(output)
    return not result.wasSuccessful()


if __name__ == '__main__':
    sys.exit(main())
