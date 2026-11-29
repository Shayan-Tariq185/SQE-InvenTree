"""Verify the single final regression and scan the new evidence for credentials."""

import argparse
import base64
import gzip
import json
import re
from collections import Counter
from decimal import Decimal
from pathlib import Path

import verify_m2

HISTORICAL = Path('sqe/evidence/member2/m2-steps23')


def regression(evidence):
    collection = verify_m2.load(evidence / 'collection.json')
    run = verify_m2.load(evidence / 'regression.json')
    tests = run['tests']
    assert len(tests) == run['collected'] == collection['count'] == 97
    assert [row['test'] for row in tests] == collection['tests']
    assert len(set(collection['tests'])) == 97
    manifest = verify_m2.load(HISTORICAL / 'generated.json')
    skips = {
        'test_' + row['id']: row['source']
        for row in manifest['cases'] if not row['live']
    }
    assert {row['test']: row['reason'] for row in tests if row['outcome'] == 'skip'} == skips
    events = [event for row in tests for event in row['events']]
    seeded = sorted(event['seed_started'] for event in events if 'seed_started' in event)
    cleaned = sorted(event['cleanup']['name'] for event in events if 'cleanup' in event)
    assert seeded == cleaned and len(set(seeded)) == len(seeded)
    assert all(event['cleanup']['remaining'] == 0 for event in events if 'cleanup' in event)
    print(json.dumps({'ordered_case_ids_match': True, 'collected': 97, 'counts': run['counts'],
                      'fixture_cleanups': len(cleaned), 'remaining': 0, 'skips': skips}, indent=2))


def performance(root):
    from run_m2_performance import verify

    results = verify_m2.load(root / 'results.json')
    assert [row['vus'] for row in results] == [1, 5, 1, 5]

    def ndjson(path):
        return [json.loads(line) for line in path.read_text().splitlines()]

    records = []
    for index, result in enumerate(results, start=1):
        vus = result['vus']
        folder = root / f'run-{index:02d}-{vus}vu'
        assert verify_m2.load(folder / 'result.json') == result
        assert result['target_seconds'] == 75 and result['measured_seconds'] >= 60
        assert result['outcome'] in ('pass', 'fail')
        summary = verify_m2.load(folder / 'summary.json')
        assert abs(summary['state']['testRunDurationMs'] / 1000 - result['measured_seconds']) < 0.001
        assert result['thresholds']['http_req_duration']['p(95)<500']['ok'] == (result['p95_ms'] < 500)
        assert result['thresholds']['unexpected_failures']['rate<0.01']['ok'] == (
            result['unexpected_failure_percent'] < 1)
        volume = folder / 'metrics.ndjson.gz'
        seeds = ndjson(folder / 'seed.ndjson')
        snapshots = ndjson(folder / 'snapshot.ndjson')
        attempts, violations = verify(seeds, snapshots, volume)
        assert attempts == result['attempts'] and violations == result['persistence_violations']
        targets = Counter()
        classifications = Counter()
        outcomes = {}
        negative_duration = 0
        with gzip.open(volume, 'rt') as source:
            for line in source:
                item = json.loads(line)
                if item['type'] != 'Point':
                    continue
                data = item['data']
                if item['metric'] == 'vus':
                    targets[data['value']] += 1
                elif item['metric'] == 'allocation_attempts':
                    tags = data['tags']
                    classifications[tags['outcome']] += 1
                    outcomes[int(tags['fixture'])] = tags['outcome']
                elif item['metric'] == 'http_req_duration' and data['value'] < 0:
                    negative_duration += 1
        assert max(targets) == vus and targets[vus] >= 60
        assert abs((1 - classifications['accepted'] / attempts) * 100 -
                   result['unexpected_failure_percent']) < 0.000001
        cleanup = [row['cleanup'] for row in ndjson(folder / 'cleanup.ndjson')]
        assert [row['name'] for row in cleanup] == verify_m2.load(folder / 'names.json')
        assert len(cleanup) == result['fixtures'] == 40 * vus
        assert all(row['remaining'] == 0 for row in cleanup)
        discrepancies = []
        for fixture_index, seed in enumerate(seeds):
            data, before = seed['fixture'], seed['before']
            if data['name'] not in violations:
                continue
            after = snapshots[fixture_index]['snapshot']
            rows = after['allocations']
            correct_write = (
                len(rows) == 1
                and rows[0]['line_id'] == data['line']
                and rows[0]['item_id'] == data['stock']
                and rows[0]['shipment_id'] == data['shipment']
                and Decimal(rows[0]['quantity']) == 4
                and all(after[key] == before[key] for key in ('orders', 'shipments', 'lines', 'stock'))
            )
            discrepancies.append({'fixture_index': fixture_index, 'name': data['name'],
                                  'client_outcome': outcomes.get(fixture_index, 'unused'),
                                  'one_correct_reservation': correct_write})
        records.append({'run': folder.name, 'target_vu_samples': targets[vus],
                        'classifications': dict(classifications),
                        'negative_request_durations': negative_duration,
                        'persistence_discrepancies': discrepancies, 'fixture_cleanups': len(cleanup)})
    print(json.dumps(records, indent=2))


def privacy(evidence):
    accounts = verify_m2.load(Path('sqe/.runtime/accounts.json'))
    needles = []
    for account in accounts.values():
        pair = f"{account['username']}:{account['password']}".encode()
        needles.extend([account['username'].encode(), account['password'].encode(),
                        base64.b64encode(pair)])
    compose = Path('sqe/compose.yml').read_bytes()
    needles.extend(re.findall(rb'^\s*(?:INVENTREE_DB_PASSWORD|POSTGRES_PASSWORD): (\S+)',
                              compose, re.MULTILINE))
    files = [path for path in evidence.rglob('*') if path.is_file()]
    for path in files:
        if path.suffix == '.gz':
            with gzip.open(path, 'rb') as compressed:
                data = compressed.read()
        else:
            data = path.read_bytes()
        assert not any(needle in data for needle in needles), f'Credential match in {path.name}'
    print(json.dumps({'credential_matches': 0, 'files_scanned': len(files),
                      'compressed_content_scanned': True}))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('evidence', type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--privacy', action='store_true')
    mode.add_argument('--performance', action='store_true')
    args = parser.parse_args()
    if args.privacy:
        privacy(args.evidence)
    elif args.performance:
        performance(args.evidence)
    else:
        regression(args.evidence)
