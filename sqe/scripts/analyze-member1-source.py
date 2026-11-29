"""Record actual source decisions; these are AST counts, not invented Sonar measures."""

import ast
import hashlib
import json
from pathlib import Path

root = Path('/home/inventree')
source_path = root / 'src/backend/InvenTree/order/models.py'
source = source_path.read_text()
tree = ast.parse(source)
allocation = next(
    n
    for n in tree.body
    if isinstance(n, ast.ClassDef) and n.name == 'SalesOrderAllocation'
)
method = next(
    n for n in allocation.body if isinstance(n, ast.FunctionDef) and n.name == 'clean'
)
conditions = []
for node in ast.walk(method):
    if isinstance(node, ast.If):
        conditions.append({
            'line': node.lineno,
            'kind': 'if/elif',
            'predicate': ast.unparse(node.test),
            'weight': 1,
        })
    elif isinstance(node, ast.BoolOp):
        conditions.append({
            'line': node.lineno,
            'kind': 'short-circuit',
            'predicate': ast.unparse(node),
            'weight': len(node.values) - 1,
        })
    elif isinstance(node, ast.ExceptHandler):
        conditions.append({
            'line': node.lineno,
            'kind': 'exception handler',
            'predicate': ast.unparse(node.type),
            'weight': 1,
        })
report = {
    'source': 'src/backend/InvenTree/order/models.py',
    'sha256': hashlib.sha256(source.encode()).hexdigest(),
    'function': 'SalesOrderAllocation.clean',
    'start': method.lineno,
    'end': method.end_lineno,
    'convention': '1 + if/elif + extra short-circuit operands + exception handlers',
    'complexity': 1 + sum(n['weight'] for n in conditions),
    'conditions': sorted(conditions, key=lambda n: n['line']),
    'sonarFunctionMeasurement': None,
}
print(json.dumps(report, indent=2))
