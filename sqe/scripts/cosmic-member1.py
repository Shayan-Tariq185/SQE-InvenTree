"""Reproducible Cosmic Ray run on isolated copies of the declared business functions."""

import argparse
import ast
import hashlib
import importlib.metadata
import json
import os
import re
import shlex
import shutil
import subprocess
import sys
import time
from collections import Counter
from pathlib import Path

from cosmic_ray.work_db import WorkDB

parser = argparse.ArgumentParser()
parser.add_argument('mode', choices=['prepare', 'execute'])
parser.add_argument('label')
args = parser.parse_args()
if not re.fullmatch(r'[A-Za-z0-9_-]+', args.label):
    raise SystemExit('Safe run label required')
root = Path('/home/inventree')
output = Path('/sqe-data') / args.label
work = output / 'work'
config = output / 'cosmic.toml'
tool = '/sqe-data/team-standard-tools/bin/cosmic-ray'
environment = dict(os.environ)
environment.update({
    'PYTHONPATH': f'/sqe-data/team-standard-tools:/sqe-data/team-test-deps:{work}:/home/inventree/src/backend/InvenTree:/home/inventree',
    'PATH': '/sqe-data/team-standard-tools/bin:' + os.environ['PATH'],
    'DJANGO_SETTINGS_MODULE': 'sqe_cosmic_settings',
    'TESTING': '1',
    'PYTHONDONTWRITEBYTECODE': '1',
})
targets = {
    'order/models.py': {
        'SalesOrderAllocation': ['clean', 'complete_allocation'],
        'SalesOrderShipment': [
            'complete_shipment',
            'is_complete',
            'check_can_complete',
            'complete_allocations',
        ],
    },
    'stock/models.py': {'StockItem': ['allocation_count', 'unallocated_quantity']},
}
operator_pattern = re.compile(
    r'^core/ReplaceComparisonOperator_(Gt_GtE|GtE_Gt|Lt_LtE|LtE_Lt|Eq_NotEq|NotEq_Eq|Is_IsNot|IsNot_Is)$'
)


def run(command, name, timeout=1800):
    """Preserve every command's complete output and actual exit status."""
    started = time.monotonic()
    result = subprocess.run(
        command,
        cwd=work,
        env=environment,
        capture_output=True,
        text=True,
        timeout=timeout,
        check=False,
    )
    (output / f'{name}.stdout').write_text(result.stdout)
    (output / f'{name}.stderr').write_text(result.stderr)
    (output / f'{name}.json').write_text(
        json.dumps(
            {
                'command': command,
                'exitCode': result.returncode,
                'durationSeconds': time.monotonic() - started,
            },
            indent=2,
        )
    )
    print(
        f'{name}: exit {result.returncode}, {time.monotonic() - started:.1f}s',
        flush=True,
    )
    if result.returncode:
        raise RuntimeError(f'{name} failed; original output retained')


def mutation_record(item):
    """Serialize the actual tool's mutation identity and position."""
    return {
        'jobId': item.job_id,
        'mutations': [
            {
                'module': str(m.module_path),
                'operator': m.operator_name,
                'occurrence': m.occurrence,
                'start': m.start_pos,
                'end': m.end_pos,
                'definition': m.definition_name,
            }
            for m in item.mutations
        ],
    }


if args.mode == 'prepare':
    output.mkdir(exist_ok=False)
    work.mkdir()
    for package in ['order', 'stock']:
        shutil.copytree(
            root / 'src/backend/InvenTree' / package,
            work / package,
            ignore=shutil.ignore_patterns('__pycache__', '*.pyc'),
        )
    shutil.copytree(root / 'tests/team', work / 'tests/team')
    (work / 'tests/__init__.py').write_text('')
    (work / 'sqe_cosmic_settings.py').write_text(
        'from InvenTree.settings import *\n'
        'import copy\n'
        'DATABASES = copy.deepcopy(DATABASES)\n'
        'DATABASES["default"].setdefault("TEST", {})["NAME"] = "test_sqe_cosmic_member1"\n'
        'TEST_RUNNER = "django.test.runner.DiscoverRunner"\n'
    )
    # A runtime witness prevents an unnoticed import of the unmutated original modules.
    (work / 'conftest.py').write_text(
        'import hashlib, importlib, json\nfrom pathlib import Path\n'
        'def pytest_sessionstart(session):\n'
        '    values = {}\n'
        '    for name in ["order", "stock"]:\n'
        '        module = importlib.import_module(name + ".models")\n'
        '        actual = Path(module.__file__).resolve()\n'
        '        expected = Path(__file__).parent / name / "models.py"\n'
        '        assert actual == expected.resolve(), (actual, expected)\n'
        '        values[name] = {"path": str(actual), "sha256": hashlib.sha256(actual.read_bytes()).hexdigest()}\n'
        '    print("SQE_MUTATION_SOURCE=" + json.dumps(values))\n'
    )
    test_command = [
        sys.executable,
        '-m',
        'pytest',
        str(work / 'tests/team/m1/unit'),
        '--ds=sqe_cosmic_settings',
        '--reuse-db',
        '-p',
        'no:cacheprovider',
        f'--rootdir={work}',
        '-q',
        '--tb=short',
    ]
    config.write_text(
        '[cosmic-ray]\nmodule-path = '
        + json.dumps([str(work / file) for file in targets])
        + '\ntimeout = 300.0\nexcluded-modules = []\ntest-command = '
        + json.dumps(shlex.join(test_command))
        + '\n\n[cosmic-ray.distributor]\nname = "local"\n'
    )
    versions = {
        name: importlib.metadata.version(name)
        for name in ['cosmic-ray', 'pytest', 'pytest-django']
    }
    (output / 'versions.json').write_text(json.dumps(versions, indent=2))
    hashes = {
        file: hashlib.sha256((work / file).read_bytes()).hexdigest() for file in targets
    }
    (output / 'source-hashes.json').write_text(json.dumps(hashes, indent=2))
    (output / 'test-command.json').write_text(json.dumps(test_command))
    run([tool, 'init', str(config), str(output / 'all-session.sqlite')], 'init')
    ranges = []
    for file, classes in targets.items():
        tree = ast.parse((work / file).read_text())
        for cls in tree.body:
            if not isinstance(cls, ast.ClassDef) or cls.name not in classes:
                continue
            for method in cls.body:
                if (
                    isinstance(method, ast.FunctionDef)
                    and method.name in classes[cls.name]
                ):
                    ranges.append({
                        'file': str(work / file),
                        'name': f'{cls.name}.{method.name}',
                        'start': method.lineno,
                        'end': method.end_lineno,
                    })
    original = WorkDB(output / 'all-session.sqlite', WorkDB.Mode.open)
    selected, excluded = [], []
    try:
        if original.num_results:
            raise RuntimeError(
                'Scope selection must occur before any observed outcomes'
            )
        for item in original.work_items:
            mutation = item.mutations[0]
            scope = next(
                (
                    r
                    for r in ranges
                    if str(mutation.module_path) == r['file']
                    and r['start'] <= mutation.start_pos[0] <= r['end']
                ),
                None,
            )
            record = mutation_record(item)
            if scope and operator_pattern.fullmatch(mutation.operator_name):
                selected.append(item)
            else:
                excluded.append({
                    **record,
                    'reason': 'Outside declared function scope'
                    if not scope
                    else 'Outside predeclared boundary/equality/identity operator families',
                })
        total = original.num_work_items
    finally:
        original.close()
    if not selected:
        raise RuntimeError('No scoped mutants selected')
    scoped = WorkDB(output / 'scoped-session.sqlite', WorkDB.Mode.create)
    scoped.add_work_items(selected)
    scoped.close()
    (output / 'scope.json').write_text(
        json.dumps(
            {
                'selectionBeforeExecution': True,
                'functions': ranges,
                'operatorAllowPattern': operator_pattern.pattern,
                'totalInitialized': total,
                'selectedCount': len(selected),
                'selected': [mutation_record(item) for item in selected],
                'excluded': excluded,
                'equivalenceExclusions': [],
                'note': 'All matching comparison mutants in the declared scope are run; no score-based selection.',
            },
            indent=2,
        )
    )
    print(
        json.dumps({
            'prepared': True,
            'initialized': total,
            'selected': len(selected),
            'versions': versions,
        }),
        flush=True,
    )
else:
    if not (output / 'scope.json').exists() or (output / 'summary.json').exists():
        raise RuntimeError('Require a prepared, not previously completed session')
    tests = json.loads((output / 'test-command.json').read_text())
    run([*tests, f'--junitxml={output}/pytest-baseline.xml'], 'pytest-baseline', 900)
    run(
        [
            tool,
            'baseline',
            str(config),
            '--session-file',
            str(output / 'baseline-session.sqlite'),
        ],
        'cosmic-baseline',
        600,
    )
    run(
        [tool, 'exec', str(config), str(output / 'scoped-session.sqlite')],
        'cosmic-exec',
        10800,
    )
    run([*tests, f'--junitxml={output}/pytest-restored.xml'], 'pytest-restored', 600)
    before = json.loads((output / 'source-hashes.json').read_text())
    restored = all(
        hashlib.sha256((work / file).read_bytes()).hexdigest() == value
        for file, value in before.items()
    )
    database = WorkDB(output / 'scoped-session.sqlite', WorkDB.Mode.open)
    records = []
    try:
        for item, result in database.completed_work_items:
            records.append({
                **mutation_record(item),
                'workerOutcome': result.worker_outcome.value,
                'testOutcome': result.test_outcome.value
                if result.test_outcome
                else None,
                'output': result.output,
                'diff': result.diff,
            })
        expected = database.num_work_items
    finally:
        database.close()
    counts = Counter(record['testOutcome'] for record in records)
    valid = counts['killed'] + counts['survived']
    score = 100 * counts['killed'] / valid if valid else 0
    summary = {
        'tool': 'Cosmic Ray',
        'versions': json.loads((output / 'versions.json').read_text()),
        'selected': expected,
        'completed': len(records),
        'counts': dict(counts),
        'score': score,
        'threshold': 80,
        'sourcesRestored': restored,
        'passed': bool(
            valid
            and len(records) == expected
            and score >= 80
            and restored
            and counts['incompetent'] == 0
            and all(r['workerOutcome'] == 'normal' for r in records)
        ),
        'scope': 'All boundary/equality/identity comparison mutants within the eight declared functions; distinct from the four custom-operator inventory',
    }
    (output / 'results.json').write_text(json.dumps(records, indent=2))
    (output / 'summary.json').write_text(json.dumps(summary, indent=2))
    print(json.dumps(summary), flush=True)
    raise SystemExit(0 if summary['passed'] else 1)
