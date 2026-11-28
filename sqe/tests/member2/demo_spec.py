"""Save simulated contract changes and verify the affected boundary vectors."""

import argparse
import hashlib
import json
from pathlib import Path

from generate import build


def dump(path, value):
    path.write_text(json.dumps(value, indent=2) + '\n')


def focused(case):
    field = case['field']
    measurement = ({'quantity': case['body']['items'][0]['quantity']}
                   if field.endswith('.quantity') else {'length': len(case['body'][field])})
    return {'id': case['id'], **measurement, 'valid': case['valid'],
            'expected_status': case['status']}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('spec', type=Path)
    parser.add_argument('fixture', type=Path)
    parser.add_argument('out', type=Path)
    args = parser.parse_args()
    args.out.mkdir()
    original = args.spec.read_bytes()
    fixture = json.loads(args.fixture.read_bytes())
    before = args.out / 'before.openapi.json'
    before.write_bytes(original)
    updated = json.loads(original)
    schemas = updated['components']['schemas']
    quantity = schemas['SalesOrderShipmentAllocationItem']['properties']['quantity']
    tracking = schemas['SalesOrderShipmentComplete']['properties']['tracking_number']
    assert '{1,5}' in quantity['pattern'] and tracking['maxLength'] == 100
    quantity['pattern'] = quantity['pattern'].replace('{1,5}', '{1,4}')
    tracking['maxLength'] = 12
    after = args.out / 'after.simulated.openapi.json'
    dump(after, updated)
    generated = {}
    for label, spec in [('before', before), ('after', after)]:
        raw = spec.read_bytes()
        vectors = build(json.loads(raw), fixture)
        dump(args.out / f'{label}.generated.json',
             {'spec_sha256': hashlib.sha256(raw).hexdigest(), 'fixture': fixture, 'cases': vectors})
        generated[label] = {case['id']: case for case in vectors}

    changes = []
    for case_id, previous in generated['before'].items():
        current = generated['after'][case_id]
        if current != previous:
            changes.append({'before': focused(previous), 'after': focused(current)})
    labels = ('positive-at', 'positive-above', 'available-below', 'available-above',
              'fraction--1', 'fraction-+0', 'fraction-+1')
    expected = {f'A-items.0.quantity-{label}' for label in labels}
    expected |= {f'S-tracking_number-maxLength-{offset:+}' for offset in (-1, 0, 1)}
    assert set(generated['before']) == set(generated['after'])
    assert {row['before']['id'] for row in changes} == expected
    assert [row['after']['quantity'] for row in changes if 'quantity' in row['after']] == [
        '0.0001', '0.0002', '9.9999', '10.0001', '0.001', '0.0001', '0.00001']
    assert [row['after']['length'] for row in changes if 'length' in row['after']] == [11, 12, 13]
    assert all(row['before']['valid'] == row['after']['valid'] for row in changes)
    dump(args.out / 'boundary-diff.json', {'simulated': True, 'changes': changes})


if __name__ == '__main__':
    main()
