"""Reconstruct the four published k6 results from the retained raw points."""

import argparse
import gzip
import hashlib
import json
import math
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

from run_m2_performance import verify


def load(path):
    return json.loads(path.read_text())


def ndjson(path):
    with (gzip.open(path, 'rt') if path.suffix == '.gz' else path.open()) as source:
        return [json.loads(line) for line in source]


def audit(root):
    criteria = root.parent / 'criteria.md'
    assert hashlib.sha256(criteria.read_bytes()).hexdigest() == (
        root.parent / 'criteria-initial.sha256').read_text().split()[0]
    assert 'p95 below 500 ms' in criteria.read_text() and 'below 1%' in criteria.read_text()
    environment = load(root / 'environment.json')
    script = Path(__file__).with_name('allocation.k6.js')
    assert hashlib.sha256(script.read_bytes()).hexdigest() == environment['script_sha256']
    reports = load(root / 'results.json')
    assert [run['vus'] for run in reports] == [1, 5, 1, 5]
    seen = {key: set() for key in ('name', 'order', 'shipment', 'stock', 'line')}
    rows = []
    for index, run in enumerate(reports, 1):
        target = run['vus']
        folder = root / f'run-{index:02d}-{target}vu'
        assert load(folder / 'result.json') == run and run['target_seconds'] == 75
        points = defaultdict(list)
        for entry in ndjson(folder / 'metrics.ndjson.gz'):
            if entry['type'] == 'Point':
                points[entry['metric']].append(entry['data'])

        # Preserve emission order to expose discontinuities in recorded wall time.
        samples = points['vus']
        dwell = 0.0
        anomalies = []
        for a, b in zip(samples, samples[1:]):
            if a['value'] != target or b['value'] != target:
                continue
            delta = (datetime.fromisoformat(b['time']) - datetime.fromisoformat(a['time'])).total_seconds()
            if .75 <= delta <= 1.25:
                dwell += min(delta, 1.0)
            else:
                anomalies.append({'from': a['time'], 'to': b['time'], 'delta_seconds': delta})
                dwell += min(0.0, delta)

        attempts = points['allocation_attempts']
        denominator = len(attempts)
        flags = Counter(point['value'] for point in points['unexpected_failures'])
        statuses = Counter(point['tags']['status'] for point in points['http_reqs'])
        outcomes = Counter(point['tags']['outcome'] for point in attempts)
        unexpected = denominator - outcomes['accepted']
        assert set(flags) <= {0, 1} and sum(flags.values()) == denominator and flags[1] == unexpected
        assert sum(statuses.values()) == denominator == run['attempts']
        assert statuses == Counter(point['tags']['status'] for point in attempts)
        assert all(point['tags']['method'] == 'POST' for point in points['http_reqs'])

        summary = load(folder / 'summary.json')
        seconds = summary['state']['testRunDurationMs'] / 1000
        assert math.isclose(run['measured_seconds'], seconds)
        failure_percent = 100 * unexpected / denominator
        durations = sorted(point['value'] for point in points['http_req_duration'])
        assert len(durations) == denominator and durations[0] >= 0
        lower, fraction = divmod(.95 * (denominator - 1), 1)
        lo = int(lower)
        p95 = durations[lo] + fraction * (durations[min(lo + 1, denominator - 1)] - durations[lo])
        for recorded, calculated in ((run['p95_ms'], p95),
                                     (run['unexpected_failure_percent'], failure_percent),
                                     (run['requests_per_second'], denominator / seconds)):
            assert math.isclose(recorded, calculated), (folder.name, recorded, calculated)
        assert run['thresholds']['http_req_duration']['p(95)<500']['ok'] == (p95 < 500)
        assert run['thresholds']['unexpected_failures']['rate<0.01']['ok'] == (failure_percent < 1)

        seeds, snapshots = (ndjson(folder / f'{phase}.ndjson') for phase in ('seed', 'snapshot'))
        assert len(seeds) == len(snapshots) == 40 * target
        assert len({point['tags']['fixture'] for point in attempts}) == denominator
        for seed in seeds:
            fixture, state = seed['fixture'], seed['before']
            assert not state['allocations'] and all(
                len(state[key]) == 1 for key in ('orders', 'shipments', 'lines', 'stock'))
            assert state['orders'][0]['status'] == 10
            assert state['shipments'][0]['shipment_date'] is None and state['shipments'][0]['checked_by_id']
            assert float(state['stock'][0]['quantity']) == 10
            assert float(state['lines'][0]['quantity']) == 4 and float(state['lines'][0]['shipped']) == 0
            for key, values in seen.items():
                assert fixture[key] not in values
                values.add(fixture[key])
        count, violations = verify(seeds, snapshots, folder / 'metrics.ndjson.gz')
        assert count == denominator and violations == run['persistence_violations']
        timeout_writes = 0
        for point in attempts:
            idx = int(point['tags']['fixture'])
            if point['tags']['outcome'] != 'transport_error':
                continue
            seed, after = seeds[idx], snapshots[idx]['snapshot']
            fixture = seed['fixture']
            if after['allocations']:
                allocation, = after['allocations']
                assert (allocation['line_id'], allocation['shipment_id'], allocation['item_id'],
                        float(allocation['quantity'])) == (fixture['line'], fixture['shipment'], fixture['stock'], 4)
                assert all(after[k] == seed['before'][k] for k in ('orders', 'shipments', 'lines', 'stock'))
                timeout_writes += 1
        cleanup = ndjson(folder / 'cleanup.ndjson')
        assert [row['cleanup']['name'] for row in cleanup] == [row['fixture']['name'] for row in seeds]
        assert all(row['cleanup']['remaining'] == 0 for row in cleanup)
        rows.append({'run': folder.name, 'target_vus': target,
                     'k6_elapsed_seconds': seconds, 'covered_target_seconds': round(dwell, 6),
                     'target_duration_verified': dwell >= 60 and seconds >= 60,
                     'candidate_clock_discontinuities': anomalies, 'http_statuses': dict(statuses),
                     'attempts': denominator, 'unexpected': unexpected, 'unexpected_percent': failure_percent,
                     'p95_ms': p95, 'requests_per_second': denominator / seconds, 'outcomes': dict(outcomes),
                     'transport_timeouts_with_reservation': timeout_writes,
                     'fixture_cleanups': len(cleanup), 'thresholds': run['thresholds']})
    return {'environment': environment, 'runs': rows}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('recorded_batch', type=Path)
    result = audit(parser.parse_args().recorded_batch)
    print(json.dumps(result, indent=2))
    raise SystemExit(not all(row['target_duration_verified'] for row in result['runs']))
