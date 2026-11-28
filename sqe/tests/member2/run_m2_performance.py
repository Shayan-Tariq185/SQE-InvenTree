"""Run sequential local allocation loads and audit each fixture outside k6."""

import argparse
import gzip
import hashlib
import json
import os
import platform
import shutil
import subprocess
import sys
import time
from datetime import datetime, timezone
from decimal import Decimal
from pathlib import Path
from uuid import uuid4

COMPOSE = ['docker', 'compose', '-f', 'sqe/compose.yml']
SUITE = Path(__file__).resolve().parent
SCRIPT = SUITE / 'allocation.k6.js'
PIN = '7933454b8916574c4bda2c1323dfe0b8f6fccb5b'


def dump(path, value):
    path.write_text(json.dumps(value, indent=2) + '\n')


def utc():
    return datetime.now(timezone.utc).isoformat()


def fixture_batch(process, action, names, folder):
    process.stdin.write(json.dumps({'action': action, 'names': names}) + '\n')
    process.stdin.flush()
    rows = []
    with (folder / f'{action}.ndjson').open('w') as output:
        for line in process.stdout:
            row = json.loads(line)
            if 'done' in row:
                if not row['done'] and len(rows) == len(names) and all('error_type' not in r for r in rows):
                    return rows
                break
            output.write(line)
            rows.append(row)
    raise RuntimeError(f'{action} did not finish for the entire fixture set')


def verify(fixture_rows, snapshots, raw):
    attempts = {}
    with gzip.open(raw, 'rt') as points:
        for line in points:
            row = json.loads(line)
            if row['type'] == 'Point' and row['metric'] == 'allocation_attempts':
                tags = row['data']['tags']
                index = int(tags['fixture'])
                if index in attempts or not 0 <= index < len(fixture_rows):
                    raise ValueError('Attempt reused a fixture or named an invalid fixture')
                attempts[index] = tags
    violations = []
    for index, (seed, snapshot) in enumerate(zip(fixture_rows, snapshots, strict=True)):
        data, before = seed['fixture'], seed['before']
        after = snapshot['snapshot']
        tag = attempts.get(index, {})
        allocations = after['allocations']
        expected = tag.get('outcome') == 'accepted'
        if (snapshot['name'] != data['name'] or
                any(after[key] != before[key] for key in ('orders', 'shipments', 'lines', 'stock')) or
                len(allocations) != int(expected) or
                expected and any(
                    row['line_id'] != data['line'] or row['shipment_id'] != data['shipment'] or
                    row['item_id'] != data['stock'] or Decimal(row['quantity']) != 4
                    for row in allocations)):
            violations.append(data['name'])
    return len(attempts), violations


def run(process, k6, path, vus, warmup, operator):
    path.mkdir()
    names = ['SQE-' + uuid4().hex[:24] for _ in range((4 if warmup else 40) * vus)]
    dump(path / 'names.json', names)
    raw = path / 'metrics.ndjson.gz'
    summary = path / 'summary.json'
    report = {'vus': vus, 'warmup': warmup, 'target_seconds': 5 if warmup else 75,
              'minimum_measured_seconds': 0 if warmup else 60,
              'fixtures': len(names), 'outcome': 'invalid'}
    try:
        seeded = fixture_batch(process, 'seed', names, path)
        dump(path / 'fixtures.json', [row['fixture'] for row in seeded])
        env = {}
        env.update(M2_FIXTURES=str(path / 'fixtures.json'), M2_VUS=str(vus),
                   M2_WARMUP=str(int(warmup)), M2_OPERATOR=operator, M2_SUMMARY=str(summary))
        command = [k6, 'run', '--include-system-env-vars', '--quiet', '--no-color', '--no-usage-report',
                   '--out', f'json={raw}', str(SCRIPT)]
        report['started_utc'] = utc()
        with (path / 'k6.stdout').open('w') as out, (path / 'k6.stderr').open('w') as err:
            report['k6_exit'] = subprocess.run(command, env=env, stdout=out, stderr=err).returncode
        report['ended_utc'] = utc()
        if 'Request Failed' in (path / 'k6.stderr').read_text():
            # A client timeout does not cancel a server-side transaction.
            report['transport_settle_seconds'] = 35
            time.sleep(report['transport_settle_seconds'])
        snapshots = fixture_batch(process, 'snapshot', names, path)
        report['attempts'], report['persistence_violations'] = verify(seeded, snapshots, raw)
        metrics = json.loads(summary.read_text())['metrics']
        report.update(
            p95_ms=metrics['http_req_duration']['values']['p(95)'],
            requests_per_second=metrics['http_reqs']['values']['rate'],
            unexpected_failure_percent=100 * metrics['unexpected_failures']['values']['rate'],
            thresholds={name: metrics[name].get('thresholds', {})
                        for name in ('http_req_duration', 'unexpected_failures')},
            measured_seconds=metrics['http_reqs']['values']['count'] / metrics['http_reqs']['values']['rate'],
        )
        valid = (
            not report['k6_exit'] and not report['persistence_violations']
            and metrics['http_reqs']['values']['count'] == report['attempts'] > 0
            and report['measured_seconds'] >= report['minimum_measured_seconds']
            and (not warmup or report['unexpected_failure_percent'] == 0)
            and all(check['ok'] for threshold in report['thresholds'].values()
                    for check in threshold.values())
        )
        if 'Fixture supply exhausted.' in (path / 'k6.stderr').read_text():
            report['error'] = 'Fixture supply exhausted. Workload invalid.'
        elif report['measured_seconds'] < report['minimum_measured_seconds']:
            report['error'] = 'Measured time below 60 seconds. Workload invalid.'
        else:
            report['outcome'] = 'pass' if valid else 'fail'
    except (Exception, KeyboardInterrupt) as error:
        report['error'] = str(error)
    finally:
        try:
            cleanup = fixture_batch(process, 'cleanup', names, path)
            report['cleanup_remaining'] = sum(row['cleanup']['remaining'] for row in cleanup)
            report['cleanup_count'] = len(cleanup)
            if report['cleanup_remaining']:
                report['outcome'] = 'invalid'
        except Exception as error:
            report['cleanup_error'] = str(error)
            report['outcome'] = 'invalid'
        dump(path / 'result.json', report)
    print(f"{path.name}: {report['outcome']}", flush=True)
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('evidence', type=Path)
    parser.add_argument('--k6', default='k6')
    args = parser.parse_args()
    root = args.evidence.resolve()
    root.mkdir()
    k6 = shutil.which(args.k6)
    if not k6:
        parser.error('k6 binary is required')
    subprocess.run(['git', 'diff', '--exit-code', PIN, '--', 'src/backend', 'tasks.py'], check=True)
    container = subprocess.check_output([*COMPOSE, 'ps', '-q', 'server'], text=True).strip()
    image = subprocess.check_output(['docker', 'inspect', '--format', '{{.Image}}', container], text=True).strip()
    dump(root / 'environment.json', {
        'upstream_pin': PIN, 'container': container, 'image': image,
        'platform': platform.platform(), 'logical_cpus': os.cpu_count(),
        'k6': subprocess.check_output([k6, 'version'], text=True).strip(),
        'script_sha256': hashlib.sha256(SCRIPT.read_bytes()).hexdigest(),
    })
    account = json.loads(Path('sqe/.runtime/accounts.json').read_text())['operator']
    operator = f"{account['username']}:{account['password']}"
    with subprocess.Popen(
        [*COMPOSE, 'exec', '-T', 'server', 'python', 'sqe/tests/member2/performance_fixtures.py'],
        stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True,
    ) as process:
        try:
            return run_workloads(process, k6, root, operator)
        finally:
            process.stdin.close()


def run_workloads(process, k6, root, operator):
    if run(process, k6, root / 'warmup', 5, True, operator)['outcome'] != 'pass':
        return 1
    results = []
    for iteration, vus in enumerate((1, 5, 1, 5), start=1):
        results.append(run(process, k6, root / f'run-{iteration:02d}-{vus}vu', vus, False, operator))
        dump(root / 'results.json', results)
    return int(any(report['outcome'] != 'pass' for report in results))



if __name__ == '__main__':
    sys.exit(main())
