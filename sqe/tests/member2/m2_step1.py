"""Capture M2 workflow HTTP and database evidence from the SQE server container."""

import argparse
import base64
import json
import re
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, build_opener, HTTPRedirectHandler
from uuid import uuid4


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


ACCOUNTS = json.loads(Path('sqe/.runtime/accounts.json').read_text())
BASE = 'http://localhost:8000'
OPENER = build_opener(NoRedirect())
EVENTS = []
KINDS = ('main', 'shipment-omitted', 'shipment-null', 'empty-shipment', 'unchecked', 'reviewer')


def record(**event):
    EVENTS.append(event)


def require(condition, message):
    if not condition:
        raise AssertionError(message)


def fixture(action, name, *options):
    result = subprocess.run(
        [sys.executable, 'sqe/scripts/scenario.py', action, name, *options],
        capture_output=True, text=True, timeout=120,
    )
    require(result.returncode == 0, f'Fixture {action} failed (exit {result.returncode})')
    return json.loads(next(line[9:] for line in result.stdout.splitlines()
                           if line.startswith('SQE_JSON=')))


def http(case, route, body=None, role='operator'):
    account = ACCOUNTS[role]
    auth = base64.b64encode(f"{account['username']}:{account['password']}".encode()).decode()
    method = 'GET' if body is None else 'POST'
    request = Request(BASE + route, method=method,
                      data=None if body is None else json.dumps(body).encode(),
                      headers={'Authorization': 'Basic ' + auth,
                               'Accept': 'application/json', 'Content-Type': 'application/json'})
    try:
        response = OPENER.open(request, timeout=10)
    except HTTPError as error:
        response = error
    with response:
        status = response.code
        raw = response.read()
        try:
            payload = json.loads(raw)
        except ValueError:
            payload = None if not raw else {'non_json_bytes': len(raw)}
    record(case=case, role=role, method=method, route=route,
           request=body, status=status, response=payload)
    return status, payload


def snapshot(case, data):
    state = fixture('snapshot', data['name'])
    for rows in state.values():
        rows.sort(key=lambda row: row['pk'])
    record(case=case, persisted=state)
    return state


def allocation(data, quantity):
    return {'line_item': data['line'], 'stock_item': data['stock'], 'quantity': quantity}


def allocate(case, data, body, role='operator'):
    return http(case, f"/api/order/so/{data['order']}/allocate/", body, role)


def ship(case, data, role='operator'):
    return http(case, f"/api/order/so/shipment/{data['shipment']}/ship/", {}, role)


def read_back(case, data, role='operator'):
    routes = {
        'shipment': f"/api/order/so/shipment/{data['shipment']}/",
        'allocations': f"/api/order/so-allocation/?shipment={data['shipment']}",
        'line': f"/api/order/so-line/{data['line']}/",
        'stock': f"/api/stock/?part={data['part']}",
    }
    result = {}
    for key, route in routes.items():
        status, body = http(case, route, role=role)
        require(status == 200, f'{case}: {key} read failed')
        result[key] = body
    return result


def rows(response):
    return response['results'] if isinstance(response, dict) else response


def run_case(kind, data, pending):
    before = snapshot(f'{kind}-before', data)
    require(len(before['stock']) == 1 and float(before['stock'][0]['quantity']) == 10
            and float(before['lines'][0]['quantity']) == 4 and not before['allocations']
            and before['shipments'][0]['shipment_date'] is None, 'Unexpected seed state')
    linked = {'shipment': data['shipment'], 'items': [allocation(data, '4')]}
    if kind == 'main':
        read_back('main-before', data)
        for case, items, message in [
            ('empty-items', [], 'Allocation items must be provided'),
            ('zero', [allocation(data, '0')], 'Quantity must be positive'),
            ('over-available', [allocation(data, '11')], 'Available quantity'),
        ]:
            status, body = allocate(case, data, {**linked, 'items': items})
            require(snapshot(case, data) == before, f'{case} changed persisted state')
            require(status == 400 and message in str(body), f'{case}: unexpected rejection')
        require(allocate('allocate-four', data, linked)[0] == 201, 'Allocation failed')
        reserved = snapshot('allocate-four', data)
        read = read_back('allocate-four', data)
        entry, = reserved['allocations']
        require(entry['shipment_id'] == data['shipment'] and entry['line_id'] == data['line']
                and entry['item_id'] == data['stock'] and float(entry['quantity']) == 4
                and reserved['stock'] == before['stock'] and reserved['lines'] == before['lines']
                and reserved['shipments'] == before['shipments'], 'Reservation mismatch')
        stock, = rows(read['stock'])
        require(float(stock['quantity']) == 10 and float(stock['allocated']) == 4,
                'Stock API reservation mismatch')
        record(case='allocate-four', physical=10, reserved=4, available=6)
        pending.add(data['name'])
        status, task = ship('complete', data)
        if status in (400, 401, 403, 409):
            pending.discard(data['name'])
        require(status == 200 and task['task_id'], 'Expected a background task ID')
        deadline = time.monotonic() + 45
        while not task['complete'] and time.monotonic() < deadline:
            time.sleep(0.75)
            _, task = http('complete-poll', f"/api/background-task/{task['task_id']}/")
        if task['complete']:
            pending.discard(data['name'])
        require(task['complete'] and task['success'], 'Task did not succeed within the timeout')
        complete = snapshot('complete', data)
        read_back('complete', data)
        require(re.fullmatch(r'\d{4}-\d{2}-\d{2}', complete['shipments'][0]['shipment_date'] or '')
                and float(complete['lines'][0]['shipped']) == 4, 'Shipment date or line mismatch')
        remaining, = [row for row in complete['stock'] if row['pk'] == data['stock']]
        shipped, = [row for row in complete['stock'] if row['sales_order_id'] == data['order']]
        require(len(complete['stock']) == 2 and float(remaining['quantity']) == 6
                and remaining['location_id'] == data['location'] and remaining['customer_id'] is None
                and float(shipped['quantity']) == 4 and shipped['location_id'] is None
                and shipped['customer_id'] == data['customer'] and shipped['parent_id'] == data['stock']
                and complete['allocations'] == [{**entry, 'item_id': shipped['pk']}], 'Stock split mismatch')
        status, body = ship('repeat', data)
        require(snapshot('repeat', data) == complete, 'Repeat changed persisted state')
        require(status == 400 and 'already been sent' in str(body), 'Repeat was not rejected')
    elif kind in ('shipment-omitted', 'shipment-null'):
        body = {'items': linked['items']}
        if kind == 'shipment-null':
            body['shipment'] = None
        status, _ = allocate(kind, data, body)
        state = snapshot(kind, data)
        entry, = state['allocations']
        require(status == 201 and entry['shipment_id'] is None
                and state['stock'] == before['stock'] and state['shipments'] == before['shipments'],
                'Expected unlinked allocation')
    else:
        if kind == 'reviewer':
            read_back('reviewer-read', data, 'reviewer')
            status, _ = allocate('reviewer-allocate', data, linked, 'reviewer')
            require(snapshot('reviewer-allocate', data) == before and status == 403,
                    'Reviewer allocation decision mismatch')
        if kind in ('unchecked', 'reviewer'):
            require(allocate(f'{kind}-setup', data, linked)[0] == 201, 'Setup allocation failed')
            before = snapshot(f'{kind}-setup', data)
        role = 'reviewer' if kind == 'reviewer' else 'operator'
        pending.add(data['name'])
        status, body = ship(kind, data, role)
        if status in (400, 401, 403, 409):
            pending.discard(data['name'])
        require(snapshot(kind, data) == before, f'{kind} changed persisted state')
        expected = {'empty-shipment': (400, 'no allocated stock'),
                    'unchecked': (400, 'must be checked'), 'reviewer': (403, 'permission')}
        code, message = expected[kind]
        require(status == code and message in str(body).lower(), f'{kind}: unexpected rejection')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cases', nargs='*', metavar='CASE', help=', '.join(KINDS))
    args = parser.parse_args()
    if any(case not in KINDS for case in args.cases):
        parser.error('Select cases from: ' + ', '.join(KINDS))
    record(started_utc=datetime.now(timezone.utc).isoformat(), base=BASE)
    pending = set()
    failures = []
    for kind in args.cases or KINDS:
        name = f'SQE-{uuid4().hex[:24]}'
        seeded = False
        record(case=kind, scenario_name=name, phase='seed-started')
        try:
            data = fixture('seed', name, *(['--unchecked'] if kind == 'unchecked' else []))
            seeded = True
            record(case=kind, fixture=data)
            run_case(kind, data, pending)
        except Exception as error:
            failures.append(kind)
            record(case=kind, name=name, phase='workflow' if seeded else 'seed',
                   error_type=type(error).__name__,
                   assertion=str(error) if isinstance(error, AssertionError) else None)
        finally:
            if seeded and name not in pending:
                try:
                    record(case=kind, cleanup=fixture('cleanup', name))
                except Exception as error:
                    failures.append(kind)
                    record(case=kind, cleanup_error=type(error).__name__, name=name)
            elif seeded:
                record(case=kind, cleanup_deferred=name)
    output = json.dumps({'events': EVENTS, 'failed_scenarios': failures}, indent=2)
    for account in ACCOUNTS.values():
        basic = base64.b64encode(f"{account['username']}:{account['password']}".encode()).decode()
        for value in (account['username'], account['password'], basic):
            output = output.replace(value, '[redacted]')
    print(output)
    return bool(failures)


if __name__ == '__main__':
    sys.exit(main())
