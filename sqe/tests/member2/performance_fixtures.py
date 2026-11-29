"""Batch the team scenario commands inside the existing SQE server container."""

import json
import sys
from decimal import Decimal

from test_m2_api import team_fixture


def emit(value):
    print(json.dumps(value), flush=True)


def batch(action, names):
    for name in names:
        try:
            if action == 'seed':
                fixture = team_fixture('seed', name)
                state = team_fixture('snapshot', name)
                assert not state['allocations']
                assert len(state['orders']) == len(state['shipments']) == len(state['lines']) == len(state['stock']) == 1
                assert state['orders'][0]['status'] == 10
                assert state['shipments'][0]['checked_by_id'] and state['shipments'][0]['shipment_date'] is None
                assert Decimal(state['lines'][0]['quantity']) == 4
                assert Decimal(state['lines'][0]['shipped']) == 0
                assert Decimal(state['stock'][0]['quantity']) == 10
                assert state['stock'][0]['location_id'] == fixture['location']
                assert all(state['stock'][0][key] is None for key in ('parent_id', 'sales_order_id', 'customer_id'))
                emit({'fixture': fixture, 'before': state})
            else:
                emit({'name': name, action: team_fixture(action, name)})
        except (Exception, SystemExit) as error:
            # Exception text from the runtime can contain connection settings.
            emit({'name': name, 'error_type': type(error).__name__})
            if action != 'cleanup':
                return 1
    return 0


def main():
    for request in sys.stdin:
        command = json.loads(request)
        action = command['action']
        if action not in ('seed', 'snapshot', 'cleanup'):
            raise ValueError('Unknown fixture action')
        emit({'done': batch(action, command['names'])})


if __name__ == '__main__':
    main()
