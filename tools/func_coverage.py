#!/usr/bin/env python3
"""tools/func_coverage.py.

Per-function coverage checker.

Usage:
    python tools/func_coverage.py coverage.json docs/m1/coverage_scope.yml

scope.yml format:
  targets:
    - file: order/models.py
      functions:
        - SalesOrderAllocation.clean
        - SalesOrderShipment.complete_shipment
  justified_uncovered:
    "order/models.py:123": "defensive branch unreachable via public API"

Exits 0 if all scoped functions hit 100% stmt+branch; exits 1 otherwise.
Prints a summary table to stdout.

VERIFY: JSON keys (executed_lines, missing_lines, missing_branches) in
        your coverage.py version (7.x with branch=True).
"""

import ast
import json
import sys
from pathlib import Path

try:
    import yaml
except ImportError:
    print('ERROR: PyYAML not installed. Run: pip install pyyaml', file=sys.stderr)
    sys.exit(2)


def find_function_ranges(
    source_path: str, wanted: set[str]
) -> dict[str, tuple[int, int]]:
    """Find source ranges for the requested qualified function names.

    Supports:
      - top-level functions:  "func_name"
      - class methods:        "ClassName.method_name"
    """
    source = Path(source_path).read_text(encoding='utf-8')
    tree = ast.parse(source)
    out: dict[str, tuple[int, int]] = {}

    def visit(node: ast.AST, prefix: str = '') -> None:
        for child in ast.iter_child_nodes(node):
            if isinstance(child, ast.ClassDef):
                visit(child, prefix + child.name + '.')
            elif isinstance(child, (ast.FunctionDef, ast.AsyncFunctionDef)):
                name = prefix + child.name
                if name in wanted:
                    out[name] = (child.lineno, child.end_lineno)
                # Also recurse for nested classes inside methods (rare but possible)
                visit(child, prefix)

    visit(tree)
    return out


def check_coverage(
    cov_data: dict, file_key: str, functions: list[str], justified: set[str]
) -> list[dict]:
    """For each function, compute statement and branch coverage.

    Returns a list of result dicts.
    """
    if file_key not in cov_data.get('files', {}):
        print(
            f"WARNING: '{file_key}' not found in coverage data. Available keys:",
            file=sys.stderr,
        )
        for k in list(cov_data['files'].keys())[:10]:
            print(f'  {k}', file=sys.stderr)
        return [{'fn': fn, 'error': 'file not found in coverage'} for fn in functions]

    file_data = cov_data['files'][file_key]
    executed = set(file_data.get('executed_lines', []))
    missing_lines = set(file_data.get('missing_lines', []))
    missing_branches = file_data.get('missing_branches', [])  # list of [from, to] pairs

    rng = find_function_ranges(file_key, set(functions))
    results = []

    for fn in functions:
        if fn not in rng:
            results.append({'fn': fn, 'error': 'not found in AST'})
            continue

        start, end = rng[fn]

        fn_executed = [l for l in executed if start <= l <= end]
        fn_missing = [
            l
            for l in missing_lines
            if start <= l <= end and f'{file_key}:{l}' not in justified
        ]
        fn_missing_br = [
            br
            for br in missing_branches
            if start <= br[0] <= end and f'{file_key}:{br[0]}' not in justified
        ]

        total_stmts = len(fn_executed) + len(fn_missing)
        stmt_pct = 100.0 * len(fn_executed) / total_stmts if total_stmts else 100.0

        results.append({
            'fn': fn,
            'file': file_key,
            'lines': (start, end),
            'stmt_pct': stmt_pct,
            'missing_lines': fn_missing,
            'missing_branches': fn_missing_br,
            'ok': len(fn_missing) == 0 and len(fn_missing_br) == 0,
        })

    return results


def main() -> int:
    """Report the legacy per-function coverage calculation."""
    if len(sys.argv) != 3:
        print('Usage: func_coverage.py coverage.json scope.yml', file=sys.stderr)
        return 2

    cov_path, scope_path = sys.argv[1], sys.argv[2]

    try:
        cov_data = json.loads(Path(cov_path).read_text(encoding='utf-8'))
    except FileNotFoundError:
        print(f'ERROR: coverage file not found: {cov_path}', file=sys.stderr)
        return 2

    try:
        scope = yaml.safe_load(Path(scope_path).read_text(encoding='utf-8'))
    except FileNotFoundError:
        print(f'ERROR: scope file not found: {scope_path}', file=sys.stderr)
        return 2

    justified: set[str] = set(scope.get('justified_uncovered', {}).keys())

    all_ok = True
    print(
        f'\n{"File / Function":<55} {"Stmt%":>6}  {"Missing lines":<20}  Missing branches'
    )
    print('-' * 110)

    for target in scope.get('targets', []):
        file_key = target['file']
        functions = target['functions']
        results = check_coverage(cov_data, file_key, functions, justified)

        for r in results:
            if 'error' in r:
                print(f'  {file_key}::{r["fn"]:<48}  ERROR: {r["error"]}')
                all_ok = False
                continue

            status = '✓' if r['ok'] else '✗'
            ml = str(r['missing_lines']) if r['missing_lines'] else '-'
            mb = str(r['missing_branches']) if r['missing_branches'] else '-'
            print(
                f'  {status} {file_key}::{r["fn"]:<48}  {r["stmt_pct"]:>5.1f}%  {ml:<20}  {mb}'
            )
            if not r['ok']:
                all_ok = False

    print('-' * 110)

    # List missing functions
    for target in scope.get('targets', []):
        for r in check_coverage(
            cov_data, target['file'], target['functions'], justified
        ):
            if r.get('error') == 'not found in AST':
                print(
                    f'NOT FOUND IN SOURCE: {target["file"]}::{r["fn"]}', file=sys.stderr
                )
                all_ok = False

    if all_ok:
        print('\n✓ All scoped functions reach 100% statement + branch coverage.')
        return 0
    else:
        print(
            '\n✗ Coverage gaps found (see table above). Fix tests or add justified_uncovered entries.',
            file=sys.stderr,
        )
        return 1


if __name__ == '__main__':
    sys.exit(main())
