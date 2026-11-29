"""Deterministically generate one-variable cases for the M2 JSON operations."""

import argparse
import copy
import hashlib
import json
import re
from decimal import Decimal
from pathlib import Path

OMIT = object()
ALLOC = '/api/order/so/{id}/allocate/'
SHIP = '/api/order/so/shipment/{id}/ship/'
SEED = {
    'line_item': '$line', 'stock_item': '$stock',
    'items': [{'line_item': '$line', 'stock_item': '$stock', 'quantity': '1'}],
    'shipment': '$shipment', 'shipment_date': '2026-01-15', 'delivery_date': '2026-01-16',
    'tracking_number': 'TRACK', 'invoice_number': 'INV', 'link': 'https://example.invalid/',
}


def resolve(spec, node):
    seen = set()
    while '$ref' in node:
        ref = node['$ref']
        if not ref.startswith('#/') or ref in seen:
            raise ValueError(f'Unsupported reference {ref}')
        seen.add(ref)
        node = spec
        for key in ref[2:].split('/'):
            node = node[key.replace('~1', '/').replace('~0', '~')]
    return node


def decimal_cases(node, fixture):
    pattern = node['pattern']
    digits = re.findall(r'\[0-9\]\{\d+,(\d+)\}', pattern)
    if len(digits) != 2 or not node.get('x-inventree-quantity-rule'):
        raise ValueError('Unsupported M2 decimal pattern or bound source')
    whole, fraction = map(int, digits)
    step = Decimal(1).scaleb(-fraction)
    stock = Decimal(fixture['physical']) - Decimal(fixture['reserved'])
    if stock <= step or Decimal('1') > stock or fixture['serialized']:
        raise ValueError('Use a non-serialized fixture with available stock >= 1')
    for label, origin, values in [
        ('positive', 'smallest positive decimal from pattern', (0, step, step * 2)),
        ('available', f'physical {fixture["physical"]} minus reserved {fixture["reserved"]}',
         (stock - step, stock, stock + step)),
    ]:
        for side, value in zip(('below', 'at', 'above'), values):
            yield f'{label}-{side}', format(value, 'f'), value > 0 and value <= stock, origin, True
    yield 'negative', '-1', False, 'positive-value class', True
    yield 'malformed', 'abc', False, 'decimal pattern', True
    yield 'wrong-type', {}, False, 'decimal string type', True
    for n in (fraction - 1, fraction, fraction + 1):
        value = format(Decimal(1).scaleb(-n), 'f')
        yield f'fraction-{n-fraction:+}', value, n <= fraction, f'pattern fractional digits <= {fraction}', True
    for n in (whole - 1, whole, whole + 1):
        yield (f'integer-digits-{n-whole:+}', '9' * n, n <= whole,
               f'pattern integer digits <= {whole}; fixture stock cannot isolate this limit', False)
    yield 'json-number', 1, False, 'DRF coercion accepts this; canonical contract is string', False


def field_cases(spec, field, node, required, fixture):
    node = resolve(spec, node)
    key = field[-1]
    if key != 'id':
        yield 'omitted', OMIT, not required, 'required membership', True
    if key == 'id':
        yield 'existing', '$order', True, 'existing fixture PK; identifier has no ordered boundary', True
        yield 'unknown', '$missing', False, 'absent PK verified in the isolated database', True
        yield 'wrong-type', 'not-an-id', False, 'integer URL converter', True
        return
    yield 'null', None, node.get('nullable', False), 'nullable', True
    kind = node.get('type')
    if kind == 'integer':
        yield 'valid', SEED[key], True, 'existing fixture PK; identifier has no ordered boundary', True
        yield 'unknown', '$missing', False, 'absent PK verified in the isolated database', True
        yield 'wrong-type', {}, False, 'integer PK', True
    elif kind == 'array':
        for limit, comparison in [('minItems', lambda n, k: n >= k), ('maxItems', lambda n, k: n <= k)]:
            if limit in node:
                k = node[limit]
                for offset in (-1, 0, 1):
                    if k + offset >= 0:
                        yield f'{limit}-{offset:+}', SEED[key] * (k + offset), comparison(k + offset, k), f'{limit}={k}', True
        yield 'wrong-type', {}, False, 'array type', True
    elif node.get('format') == 'decimal':
        yield from decimal_cases(node, fixture)
    elif node.get('format') == 'date':
        yield 'valid', SEED[key], True, 'calendar date; no minimum or maximum date', True
        yield 'bad-date', '2026-02-30', False, 'invalid calendar day', True
        yield 'wrong-type', {}, False, 'date string', True
    else:
        branches = [resolve(spec, branch) for branch in node.get('oneOf', [node])]
        yield 'wrong-type', {}, False, 'string type', True
        yield 'valid', SEED[key], True, 'string/URI class', True
        if all('maxLength' in branch and 'minLength' not in branch for branch in branches):
            yield 'blank', '', True, 'empty string allowed', True
        for branch in branches:
            prefix = SEED[key] if branch.get('format') == 'uri' else ''
            if branch.get('format') == 'uri':
                yield 'bad-uri', 'invalid-url', False, 'URI format', True
            for limit in ('minLength', 'maxLength'):
                if limit not in branch:
                    continue
                k = branch[limit]
                label = ('uri-' if prefix else 'blank-') + limit if len(branches) > 1 else limit
                for offset in (-1, 0, 1):
                    n = k + offset
                    if n < 0:
                        continue
                    if not prefix and k == 0 and n > 0 and len(branches) > 1:
                        continue  # Nonblank values belong to the separate URI branch.
                    if prefix and n < len(prefix):
                        yield f'{label}-{offset:+}', 'x' * n, n == 0, 'URI syntax dominates short lengths; blank branch accepts zero', False
                        continue
                    value = prefix + 'x' * (n - len(prefix))
                    yield f'{label}-{offset:+}', value, (n >= k if limit == 'minLength' else n <= k), f'{limit}={k}', True


def build(spec, fixture):
    cases = []
    # The live harness seeds unreserved, non-serialized stock using the team script.
    if (fixture['reserved'] != '0' or fixture['serialized']
            or any(not fixture[key].isdigit() or not 1 <= int(fixture[key]) <= 100
                   for key in ('physical', 'order_quantity'))):
        raise ValueError('Unsupported team fixture')
    for route, path in spec['paths'].items():
        op = path['post']
        prefix = {ALLOC: 'A', SHIP: 'S'}[route]
        body_schema = resolve(spec, op['requestBody']['content']['application/json']['schema'])
        baseline = {key: copy.deepcopy(SEED[key]) for key in body_schema['properties']
                    if key in body_schema.get('required', []) or key == 'shipment'}
        id_field, = [p for p in op['parameters'] if p['in'] == 'path']

        def add(field, label, value, valid, source, live=True):
            body = copy.deepcopy(baseline)
            target = '$order' if route == ALLOC else '$shipment'
            if field == ('id',):
                target = target if value == '$order' else value
            elif field == ('body',):
                body = value
            else:
                parent = body
                for key in field[:-1]:
                    parent = parent[key]
                key = field[-1]
                if value is OMIT:
                    parent.pop(key, None)
                else:
                    parent[key] = value
            expected = (201 if route == ALLOC else 200) if valid else (404 if field == ('id',) else 400)
            cases.append({
                'id': '-'.join([prefix, '.'.join(map(str, field)), label]), 'route': route,
                'field': '.'.join(map(str, field)), 'class': label, 'valid': valid, 'source': source,
                'path_id': target, 'body': body, 'status': expected, 'live': live,
                'requirements': (['FR02', 'FR03', 'FR04', 'FR05', 'BR01'] if field[-1] == 'quantity'
                                 else ['FR02', 'BR02'] if field == ('shipment',)
                                 else ['FR02', 'FR05'] if route == ALLOC else ['FR06']),
            })

        def walk(schema, field=()):
            schema = resolve(spec, schema)
            for key, node in schema.get('properties', {}).items():
                child = (*field, key)
                required = key in schema.get('required', [])
                for args in field_cases(spec, child, node, required, fixture):
                    add(child, *args)
                resolved = resolve(spec, node)
                if resolved.get('type') == 'array':
                    item = resolve(spec, resolved['items'])
                    add((*child, 0), 'wrong-type', [], False, 'array element object type')
                    walk(item, (*child, 0))

        for args in field_cases(spec, ('id',), id_field['schema'], id_field['required'], fixture):
            add(('id',), *args)
        required_body = op['requestBody'].get('required', False)
        add(('body',), 'absent', None, not required_body, 'requestBody.required')
        add(('body',), 'empty-object', {}, not body_schema.get('required'), 'required body properties')
        if route == SHIP:
            add(('body',), 'wrong-type', [], False, 'body object type')
        walk(body_schema)
    assert len({c['id'] for c in cases}) == len(cases)
    return cases


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('spec', type=Path)
    parser.add_argument('fixture', type=Path)
    args = parser.parse_args()
    spec = args.spec.read_bytes()
    fixture = json.loads(args.fixture.read_bytes())
    print(json.dumps({'spec_sha256': hashlib.sha256(spec).hexdigest(),
                      'fixture': fixture, 'cases': build(json.loads(spec), fixture)}, indent=2))


if __name__ == '__main__':
    main()
