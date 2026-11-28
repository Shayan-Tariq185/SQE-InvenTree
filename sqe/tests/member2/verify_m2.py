"""Check historical contract evidence, generated vectors, and selected live results."""

import argparse
import base64
import hashlib
import json
from pathlib import Path
from urllib.parse import urlsplit

from jsonschema import Draft7Validator, FormatChecker

from generate import ALLOC, SHIP, build, resolve

ROOT = Path('sqe')
EVIDENCE = ROOT / 'evidence/member2'
RUN = EVIDENCE / 'm2-steps23'
SPEC = ROOT / 'docs/member2/workflow.openapi.json'
FORMATS = FormatChecker()


@FORMATS.checks('uri', raises=ValueError)
def fixture_uri(value):
    # The generated scenarios use absolute HTTPS links with an authority.
    if not isinstance(value, str):
        return True
    parsed = urlsplit(value)
    return bool(parsed.scheme and parsed.netloc and not any(c.isspace() for c in value))


def load(path):
    return json.loads(path.read_bytes())


def convert(node):
    if isinstance(node, list):
        return [convert(value) for value in node]
    if not isinstance(node, dict):
        return node
    converted = {key: convert(value) for key, value in node.items()}
    if converted.pop('nullable', False):
        converted['type'] = [converted['type'], 'null']
    return converted


def valid(spec, schema, value):
    validator = Draft7Validator(
        {**convert(schema), 'components': convert(spec['components'])},
        format_checker=FORMATS,
    )
    return validator.is_valid(value)


def request(spec, route, body):
    operation = spec['paths'][route]['post']
    wrapper = operation['requestBody']
    if body is None:
        return not wrapper.get('required', False)
    return valid(spec, wrapper['content']['application/json']['schema'], body)


def response(spec, route, status, body):
    schema = spec['paths'][route]['post']['responses'][str(status)]['content']['application/json']['schema']
    return valid(spec, schema, body)


def verify_step1(spec):
    raw = load(EVIDENCE / 'm2-step1-01/openapi.raw.json')
    assert raw['openapi'] == spec['openapi']
    assert set(raw['paths'][ALLOC]['post']['responses']) == {'201'}
    assert set(raw['paths'][SHIP]['post']['responses']) == {'200'}
    assert not spec['paths'][SHIP]['post']['requestBody'].get('required', False)
    assert request(spec, SHIP, {})
    counts = {}
    for label in ('m2-step1-01', 'm2-step1-02'):
        events = load(EVIDENCE / label / 'workflow.json')['events']
        writes = [event for event in events if event.get('method') == 'POST']
        for event in writes:
            route = SHIP if event['route'].endswith('/ship/') else ALLOC
            assert response(spec, route, event['status'], event['response']), event['case']
            expected = event['case'] not in ('empty-items', 'zero')
            assert request(spec, route, event['request']) == expected, event['case']
            if event['case'] in ('zero', 'over-available'):
                assert isinstance(event['response']['items']['0']['quantity'], list)
        counts[label] = len(writes)
    return counts


def bind_static(value):
    if isinstance(value, dict):
        return {key: bind_static(item) for key, item in value.items()}
    if isinstance(value, list):
        return [bind_static(item) for item in value]
    return 42 if isinstance(value, str) and value.startswith('$') else value


def verify_manifest(spec, manifest):
    assert manifest['cases'] == build(spec, manifest['fixture'])
    for case in manifest['cases']:
        route = case['route']
        if case['field'] == 'id':
            parameter, = spec['paths'][route]['post']['parameters']
            observed = valid(spec, resolve(spec, parameter['schema']), bind_static(case['path_id']))
        else:
            observed = request(spec, route, bind_static(case['body']))
        # Existence and quantity availability are resolved outside OpenAPI syntax.
        expected = case['valid'] or case['class'] in ('unknown', 'available-above')
        assert observed == expected, case['id']


def verify_live(spec, files, cases):
    latest = {}
    for file in files:
        run = load(file)
        for row in run['tests']:
            latest[row['test']] = row
            if row['outcome'] not in ('pass', 'skip'):
                continue
            events = row['events']
            if row['outcome'] == 'skip':
                assert not events and row['reason']
                continue
            fixtures = {event['fixture']['name'] for event in events if 'fixture' in event}
            cleanups = {event['cleanup']['name'] for event in events if 'cleanup' in event}
            assert fixtures and fixtures == cleanups, row['test']
            assert all(event['cleanup']['remaining'] == 0 for event in events if 'cleanup' in event)
            for event in events:
                if event.get('method') != 'POST':
                    continue
                if row['test'].endswith('id-wrong-type'):
                    continue  # Django URL converter returns route-level HTML 404.
                route = SHIP if event['route'].endswith('/ship/') else ALLOC
                assert response(spec, route, event['status'], event['response']), (row['test'], event['case'])
    collection = load(RUN / 'collection.json')
    assert {f"test_{case['id']}" for case in cases} <= set(collection['tests'])
    assert set(latest) == set(collection['tests'])
    counts = {outcome: sum(row['outcome'] == outcome for row in latest.values())
              for outcome in ('pass', 'fail', 'error', 'skip')}
    assert counts['fail'] == counts['error'] == 0, counts
    return counts


def privacy():
    accounts = load(ROOT / '.runtime/accounts.json')
    files = [*EVIDENCE.rglob('*.json'), *EVIDENCE.rglob('*.md'), *EVIDENCE.rglob('*.diff'),
             *(ROOT / 'docs/member2').glob('*')]
    for account in accounts.values():
        basic = base64.b64encode(f"{account['username']}:{account['password']}".encode())
        values = [account['username'].encode(), account['password'].encode(), basic]
        for file in files:
            assert not any(value in file.read_bytes() for value in values), str(file)
    return len(files)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('live', type=Path, nargs='*', help='Chronological live runs for latest-case verification')
    args = parser.parse_args()
    spec = load(SPEC)
    manifest = load(RUN / 'generated.json')
    assert manifest['spec_sha256'] == hashlib.sha256(SPEC.read_bytes()).hexdigest()
    steps = {'step1_write_counts': verify_step1(spec)}
    verify_manifest(spec, manifest)
    after = RUN / 'simulated/after.simulated.openapi.json'
    verify_manifest(load(after), load(RUN / 'simulated/after.generated.json'))
    assert load(RUN / 'simulated/before.generated.json') == manifest
    assert (RUN / 'simulated/before.openapi.json').read_bytes() == SPEC.read_bytes()
    steps['generated'] = len(manifest['cases'])
    steps['simulated_changed'] = len(load(RUN / 'simulated/boundary-diff.json')['changes'])
    if args.live:
        steps['live_latest'] = verify_live(spec, args.live, manifest['cases'])
        steps['privacy_files_checked'] = privacy()
    print(json.dumps(steps, indent=2))


if __name__ == '__main__':
    main()
