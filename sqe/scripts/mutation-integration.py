"""Execute real ORM tests against one in-memory AST mutant at a time.

Source files are never overwritten. Baseline must pass. Syntax/setup failures and test
errors are retained separately from assertion kills. No equivalent mutants are waived.
"""

import argparse
import ast
import copy
import hashlib
import inspect
import io
import json
import os
import sys
import textwrap
import time
import types
import unittest
from pathlib import Path

sys.path[:0] = ['/home/inventree', '/home/inventree/src/backend/InvenTree']
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'InvenTree.settings')
os.environ['TESTING'] = '1'
import django

django.setup()
from django.core.cache import cache
from django.db import transaction
from django.test.runner import DiscoverRunner

from order.models import SalesOrderAllocation, SalesOrderShipment
from stock.models import StockItem

parser = argparse.ArgumentParser()
parser.add_argument('phase', choices=['initial', 'final', 'list'])
parser.add_argument('output')
parser.add_argument('--limit', type=int)
parser.add_argument(
    '--only',
    nargs='+',
    help='Explicit targeted survivor IDs; never a complete-inventory score',
)
args = parser.parse_args()
destination = Path(args.output)
destination.mkdir(parents=True, exist_ok=False)

targets = [
    (SalesOrderAllocation, 'clean'),
    (SalesOrderAllocation, 'complete_allocation'),
    (SalesOrderShipment, 'complete_shipment'),
    (SalesOrderShipment, 'is_complete'),
    (SalesOrderShipment, 'check_can_complete'),
    (SalesOrderShipment, 'complete_allocations'),
    (StockItem, 'allocation_count'),
    (StockItem, 'unallocated_quantity'),
]


def candidates(tree):
    """Generate four custom fault models.

    Yields:
        tuple: Source-node index, fault-model identifier and replacement expression.
    """
    for index, node in enumerate(ast.walk(tree)):
        if isinstance(node, ast.Compare) and len(node.ops) == 1:
            swaps = {
                ast.Gt: ast.GtE,
                ast.GtE: ast.Gt,
                ast.Lt: ast.LtE,
                ast.LtE: ast.Lt,
                ast.Eq: ast.NotEq,
                ast.NotEq: ast.Eq,
                ast.Is: ast.IsNot,
                ast.IsNot: ast.Is,
                ast.In: ast.NotIn,  # codespell:ignore notin
                ast.NotIn: ast.In,  # codespell:ignore notin
            }
            if type(node.ops[0]) in swaps:
                replacement = copy.deepcopy(node)
                replacement.ops = [swaps[type(node.ops[0])]()]
                yield index, 'CO1-comparison-boundary', replacement
        if isinstance(node, ast.BoolOp):
            replacement = copy.deepcopy(node)
            replacement.op = ast.Or() if isinstance(node.op, ast.And) else ast.And()
            yield index, 'CO2-guard-connective', replacement
            # A single remaining operand must be an expression, not an invalid BoolOp.
            for side, operand in [('left', node.values[0]), ('right', node.values[-1])]:
                yield index, f'CO2-guard-drop-{side}', copy.deepcopy(operand)
        if isinstance(node, (ast.Assign, ast.AugAssign, ast.AnnAssign)):
            written = node.targets if isinstance(node, ast.Assign) else [node.target]
            if any(
                isinstance(target, (ast.Attribute, ast.Subscript)) for target in written
            ):
                yield (
                    index,
                    'CO3-state-write-deletion',
                    ast.copy_location(ast.Pass(), node),
                )
        if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call):
            called = node.value.func
            if isinstance(called, ast.Attribute) and called.attr in {
                'save',
                'bulk_update',
                'complete_allocations',
                'check_can_complete',
                'refresh_from_db',
                'bulk_offload_task',
            }:
                yield (
                    index,
                    'CO4-side-effect-deletion',
                    ast.copy_location(ast.Pass(), node),
                )


def transform(tree, index, replacement):
    """Replace precisely one indexed node in a copied function tree."""
    target = list(ast.walk(tree))[index]

    class Replace(ast.NodeTransformer):
        def visit(self, node):
            if node is target:
                return ast.copy_location(copy.deepcopy(replacement), node)
            return super().visit(node)

    return ast.fix_missing_locations(Replace().visit(tree))


def compile_method(raw, tree):
    """Compile a mutant while preserving the original method's closure."""
    tree.decorator_list = []
    wrapper = ast.ClassDef(
        name='_SqeMutation',
        bases=[],
        type_params=[],
        keywords=[],
        body=[tree],
        decorator_list=[],
    )
    module = ast.fix_missing_locations(ast.Module(body=[wrapper], type_ignores=[]))
    namespace = dict(raw.__globals__)
    exec(compile(module, inspect.getsourcefile(raw), 'exec'), namespace)
    compiled = namespace[wrapper.name].__dict__[raw.__name__]
    if compiled.__code__.co_freevars != raw.__code__.co_freevars:
        raise ValueError('Mutation changed closure requirements')
    result = types.FunctionType(
        compiled.__code__,
        raw.__globals__,
        raw.__name__,
        raw.__defaults__,
        raw.__closure__,
    )
    result.__kwdefaults__ = raw.__kwdefaults__
    return result


inventory = []
objects = {}
for model, name in targets:
    installed = getattr(model, name)
    raw = inspect.unwrap(installed)
    source = textwrap.dedent(inspect.getsource(raw))
    tree = ast.parse(source).body[0]
    base_line = inspect.getsourcelines(raw)[1] - 1
    for index, operator, replacement in candidates(tree):
        mutant_tree = transform(copy.deepcopy(tree), index, replacement)
        identifier = f'MI-{len(inventory) + 1:03d}'
        candidate = list(ast.walk(tree))[index]
        record = {
            'id': identifier,
            'target': f'{model.__name__}.{name}',
            'operator': operator,
            'sourceFile': inspect.getsourcefile(raw),
            'sourceLine': base_line + candidate.lineno,
            'before': ast.unparse(candidate),
            'after': ast.unparse(replacement),
            'sourceSha256': hashlib.sha256(source.encode()).hexdigest(),
        }
        try:
            mutated = compile_method(raw, mutant_tree)
            # Preserve the actual transaction decorator of the bulk completion method.
            if installed is not raw:
                mutated = transaction.atomic(mutated)
            objects[identifier] = model, name, installed, mutated
            record['compileStatus'] = 'valid'
        except Exception as error:
            record['compileStatus'] = 'invalid'
            record['compileError'] = repr(error)
        inventory.append(record)

(destination / 'inventory.json').write_text(json.dumps(inventory, indent=2))
selected_inventory = inventory
if args.only:
    if set(args.only) - {record['id'] for record in inventory}:
        raise RuntimeError('Unknown targeted mutant ID')
    selected_inventory = [record for record in inventory if record['id'] in args.only]
if args.phase == 'list':
    print(json.dumps({'sites': len(inventory), 'valid': len(objects)}), flush=True)
    sys.exit(0)

labels = (
    ['tests.team.m1.unit']
    if args.phase == 'final'
    else [
        'tests.team.m1.unit.test_allocation_rules',
        'tests.team.m1.unit.test_br2_part_validation',
        'tests.team.m1.unit.test_mcc_mcdc_allocation',
        'tests.team.m1.unit.test_shipment_complete_rules',
    ]
)
runner = DiscoverRunner(verbosity=0, interactive=False, keepdb=True)
runner.setup_test_environment()
database = runner.setup_databases()
results = []


def execute():
    """Run the selected real test suite and retain its complete outcomes."""
    cache.clear()
    stream = io.StringIO()
    suite = runner.build_suite(labels)
    started = time.monotonic()
    result = unittest.TextTestRunner(stream=stream, verbosity=1, failfast=False).run(
        suite
    )
    return {
        'tests': result.testsRun,
        'failures': len(result.failures),
        'errors': len(result.errors),
        'skipped': len(result.skipped),
        'passed': result.wasSuccessful(),
        'seconds': time.monotonic() - started,
        'failedTests': [test.id() for test, _ in result.failures],
        'errorTests': [test.id() for test, _ in result.errors],
        'output': stream.getvalue(),
    }


try:
    baseline = execute()
    (destination / 'baseline.json').write_text(json.dumps(baseline, indent=2))
    if not baseline['passed'] or baseline['skipped']:
        raise RuntimeError(
            'Baseline must pass without skips before any mutant execution'
        )
    for record in selected_inventory[: args.limit]:
        if record['compileStatus'] != 'valid':
            results.append({**record, 'status': 'invalid'})
            continue
        model, name, original, mutant = objects[record['id']]
        try:
            setattr(model, name, mutant)
            execution = execute()
            # Unexpected exceptions are distinguished for review, never silently used
            # as an assertion kill or equivalent-mutant exclusion.
            status = (
                'survived'
                if execution['passed']
                else ('test-error' if execution['errors'] else 'killed')
            )
            results.append({**record, 'status': status, 'execution': execution})
        finally:
            setattr(model, name, original)
        (destination / 'results.json').write_text(json.dumps(results, indent=2))
        print(
            f'{record["id"]} {record["target"]} {status} ({execution["seconds"]:.1f}s)',
            flush=True,
        )
    verification = execute()
    (destination / 'restored-baseline.json').write_text(
        json.dumps(verification, indent=2)
    )
    counts = {
        status: sum(r['status'] == status for r in results)
        for status in ['survived', 'killed', 'test-error', 'invalid']
    }
    denominator = counts['survived'] + counts['killed'] + counts['test-error']
    summary = {
        'phase': args.phase,
        'labels': labels,
        'counts': counts,
        'total': len(results),
        'assertionKillScore': 100 * counts['killed'] / denominator
        if denominator
        else 0,
        'equivalentExclusions': [],
        'threshold': 80,
        'completeInventory': len(results) == len(inventory),
        'scopeKind': 'targeted survivor retest'
        if args.only
        else 'complete configured inventory',
        'requestedIds': args.only,
        'completeRequestedSet': len(results) == len(selected_inventory),
        'restoredBaselinePassed': verification['passed'],
        'passed': bool(
            denominator
            and 100 * counts['killed'] / denominator >= 80
            and not counts['test-error']
            and verification['passed']
        ),
    }
    (destination / 'summary.json').write_text(json.dumps(summary, indent=2))
    print(json.dumps(summary), flush=True)
finally:
    runner.teardown_databases(database)
    runner.teardown_test_environment()

sys.exit(
    0
    if summary['passed']
    and (
        summary['completeInventory']
        or (
            summary['scopeKind'] == 'targeted survivor retest'
            and summary['completeRequestedSet']
        )
    )
    else 1
)
