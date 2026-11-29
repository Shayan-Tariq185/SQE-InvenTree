"""Measure a defined source denominator for one reproduced backend production defect."""

import ast
import hashlib
import json
from pathlib import Path

root = Path('/home/inventree/src/backend/InvenTree')
scope = {
    'order/models.py': {
        'SalesOrderAllocation': {'clean', 'complete_allocation'},
        'SalesOrderShipment': {
            'is_complete',
            'check_can_complete',
            'complete_allocations',
            'complete_shipment',
        },
    },
    'stock/models.py': {'StockItem': {'allocation_count', 'unallocated_quantity'}},
}
functions = []
hashes = {}
for file, classes in scope.items():
    raw = (root / file).read_bytes()
    text = raw.decode('utf-8')
    hashes[file] = hashlib.sha256(raw).hexdigest()
    lines = text.splitlines()
    tree = ast.parse(text)
    for cls in tree.body:
        if not isinstance(cls, ast.ClassDef) or cls.name not in classes:
            continue
        for node in cls.body:
            if (
                not isinstance(node, ast.FunctionDef)
                or node.name not in classes[cls.name]
            ):
                continue
            start = min([node.lineno, *[d.lineno for d in node.decorator_list]])
            excluded = set()
            if ast.get_docstring(node, clean=False) is not None:
                doc = node.body[0]
                excluded.update(range(doc.lineno, doc.end_lineno + 1))
            counted = [
                number
                for number in range(start, node.end_lineno + 1)
                if number not in excluded
                and lines[number - 1].strip()
                and not lines[number - 1].lstrip().startswith('#')
            ]
            functions.append({
                'function': f'{cls.name}.{node.name}',
                'file': file,
                'start': start,
                'end': node.end_lineno,
                'physical_source_lines': len(counted),
                'counted_line_numbers': counted,
            })
if len(functions) != 8:
    raise SystemExit('Declared eight-function scope no longer matches source')
denominator = sum(item['physical_source_lines'] for item in functions)
report = {
    'metric': 'Observed reproduced backend production defects per 1,000 scoped physical source lines',
    'numerator': 1,
    'numerator_basis': 'INT-M1-01 nullable-part model validator crash, reproduced in m1-corrected-03. Test-quality issues, UI findings, tool alerts and unproven vulnerabilities are outside this numerator.',
    'denominator_definition': 'Current eight-function physical source lines including definitions/decorators, excluding blank/comment-only lines and function docstrings. This is a declared local measure, not a Sonar LOC value.',
    'denominator': denominator,
    'defects_per_kloc': 1000 / denominator,
    'functions': functions,
    'source_sha256': hashes,
    'limits': 'Discovered-defect density over the observed work, including the locally fixed defect; not residual open-defect density, all-project density, GitHub lifecycle data or an estimate of undiscovered defects. Small, deliberately selected scope; human review pending.',
}
print(json.dumps(report, indent=2))
