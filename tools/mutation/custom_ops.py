"""Custom mutation operators for the InvenTree SQE project.

Operators:
  CO-1: BoundaryShift   - swap >/>=, </<=, and ±1 on quantity comparisons (BR-1)
  CO-2: GuardWeaken     - replace `or` with `and`, or drop one operand (BR-2, BR-4)
  CO-3: StateUpdateDel  - delete state-changing assignments in complete_shipment (BR-3)

Usage:
  python tools/mutation/custom_ops.py <source_file.py> --operator CO-1 --index 0
  (The harness below is used by run_mutation.sh)

Design principle:
  - Each operator is an ast.NodeTransformer.
  - A dry-run (target_index=-1) counts sites.
  - For each site index, the transformer applies the mutation at that index only.
  - The harness: parse → transform → unparse → write temp copy → run tests → restore.
  - Always restore in a finally block; never leave a mutated file committed.
"""

import ast
import json
import subprocess
from pathlib import Path

# ─── Helpers ─────────────────────────────────────────────────────────────────

QTY_NAMES = {'quantity', 'available', 'unallocated', 'qty', 'outstanding'}


def _mentions_qty(node: ast.AST) -> bool:
    """Return True if any sub-node's unparsed name overlaps with quantity-related names."""
    for n in ast.walk(node):
        if isinstance(n, (ast.Name, ast.Attribute)):
            name = (n.id if isinstance(n, ast.Name) else n.attr).lower()
            if any(q in name for q in QTY_NAMES):
                return True
    return False


# ─── CO-1: BoundaryShift ─────────────────────────────────────────────────────


class BoundaryShift(ast.NodeTransformer):
    """CO-1: Swap comparison operators (>/>=, </<=) in quantity-related comparisons.

    Realistic fault model: off-by-one in boundary conditions leads to
    allowing allocation of exactly 'available' units when it should be
    forbidden, or vice versa.

    Business rule: BR-1 (quantity ≤ available)
    Expected killer: BVA tests UT-BR1-02 (at limit) and UT-BR1-03 (above limit).
    """

    SWAP = {ast.Gt: ast.GtE, ast.GtE: ast.Gt, ast.Lt: ast.LtE, ast.LtE: ast.Lt}

    def __init__(self, target_index: int = 0):
        """Choose the legacy candidate site and mode."""
        self._site_count = 0
        self._target = target_index
        self.applied = False

    def visit_Compare(self, node: ast.Compare) -> ast.AST:
        """Mutate the selected legacy candidate."""
        self.generic_visit(node)
        if _mentions_qty(node) and node.ops and type(node.ops[0]) in self.SWAP:
            if self._site_count == self._target:
                node.ops[0] = self.SWAP[type(node.ops[0])]()
                self.applied = True
            self._site_count += 1
        return node

    @property
    def site_count(self) -> int:
        """Return the number of visited candidate sites."""
        return self._site_count


# ─── CO-2: GuardWeaken ───────────────────────────────────────────────────────


class GuardWeaken(ast.NodeTransformer):
    """CO-2: Weaken validation guard conditions.

    Mode 'flip':       replace `or` with `and` in BoolOp nodes
    Mode 'drop_left':  drop the left operand (turn `A or B` into `B`)
    Mode 'drop_right': drop the right operand (turn `A or B` into `A`)

    Business rule: BR-2 (part match AND shipment-order match) and BR-4
    (is_complete OR no_allocations guard).
    Expected killer: MC/DC tests (UT-D1-R5 for A, UT-D1-R3 for B, etc.)
    """

    def __init__(self, target_index: int = 0, mode: str = 'flip'):
        """Choose the legacy candidate site and mode."""
        self._site_count = 0
        self._target = target_index
        self.mode = mode
        self.applied = False

    def visit_BoolOp(self, node: ast.BoolOp) -> ast.AST:
        """Mutate the selected legacy candidate."""
        self.generic_visit(node)
        # Only operate on `or` nodes used as validation guards
        if isinstance(node.op, ast.Or):
            if self._site_count == self._target:
                if self.mode == 'flip':
                    node.op = ast.And()
                    self.applied = True
                elif self.mode == 'drop_left' and len(node.values) >= 2:
                    result = ast.BoolOp(op=node.op, values=node.values[1:])
                    ast.copy_location(result, node)
                    self.applied = True
                    self._site_count += 1
                    return result
                elif self.mode == 'drop_right' and len(node.values) >= 2:
                    result = ast.BoolOp(op=node.op, values=node.values[:-1])
                    ast.copy_location(result, node)
                    self.applied = True
                    self._site_count += 1
                    return result
            self._site_count += 1
        return node

    @property
    def site_count(self) -> int:
        """Return the number of visited candidate sites."""
        return self._site_count


# ─── CO-3: StateUpdateDel ────────────────────────────────────────────────────


class StateUpdateDel(ast.NodeTransformer):
    """CO-3: Delete state-updating assignments in complete_shipment.

    Targets assignments to: shipment_date, status, tracking_number,
    shipped_date, completed.

    Business rule: BR-3 (state-change must happen on completion).
    Expected killer: UT-BR3-01 (shipment_date set), UT-BR3-02 (stock reduced).
    """

    STATE_FIELDS = {
        'shipment_date',
        'shipped_date',
        'status',
        'tracking_number',
        'completed',
        'complete',
    }

    def __init__(self, target_index: int = 0):
        """Choose the legacy candidate site and mode."""
        self._site_count = 0
        self._target = target_index
        self.applied = False

    def visit_Assign(self, node: ast.Assign) -> ast.AST | None:
        """Mutate the selected legacy candidate."""
        self.generic_visit(node)
        for t in node.targets:
            if isinstance(t, ast.Attribute) and t.attr in self.STATE_FIELDS:
                if self._site_count == self._target:
                    self.applied = True
                    self._site_count += 1
                    # Replace with Pass to delete the assignment
                    return ast.Pass()
                self._site_count += 1
        return node

    @property
    def site_count(self) -> int:
        """Return the number of visited candidate sites."""
        return self._site_count


# ─── Harness ──────────────────────────────────────────────────────────────────

OPERATORS = {'CO-1': BoundaryShift, 'CO-2': GuardWeaken, 'CO-3': StateUpdateDel}


def count_sites(source_path: str, op_class, **kwargs) -> int:
    """Parse source and count mutation sites (dry run, target_index=-999)."""
    tree = ast.parse(Path(source_path).read_text(encoding='utf-8'))
    op = op_class(target_index=-999, **kwargs)
    op.visit(tree)
    return op.site_count


def apply_mutation(source_path: str, op_class, index: int, **kwargs) -> str:
    """Apply mutation at site `index`.

    Returns the mutated source as a string, or raises ValueError if not applied.
    """
    source = Path(source_path).read_text(encoding='utf-8')
    tree = ast.parse(source)
    op = op_class(target_index=index, **kwargs)
    new_tree = op.visit(tree)
    ast.fix_missing_locations(new_tree)
    if not op.applied:
        raise ValueError(f'No site {index} found for {op_class.__name__}')
    return ast.unparse(new_tree)


def run_harness(source_path: str, test_command: str, results_path: str):
    """Run all custom operators over all sites.

    Records results as JSON: list of {id, operator, file, site, killed, test_output}.
    """
    results = []
    mutant_id = 0

    for op_name, op_class in OPERATORS.items():
        kwargs = {}
        modes = ['flip', 'drop_left', 'drop_right'] if op_name == 'CO-2' else [None]

        for mode in modes:
            if mode:
                kwargs = {'mode': mode}
            n_sites = count_sites(source_path, op_class, **kwargs)
            print(f'{op_name} mode={mode}: {n_sites} sites', flush=True)

            for idx in range(n_sites):
                mutant_id += 1
                mid = f'M-CO-{mutant_id:03d}'
                try:
                    mutated = apply_mutation(source_path, op_class, idx, **kwargs)
                except ValueError as e:
                    print(f'  {mid}: SKIP ({e})')
                    continue

                # Write mutated file to a temp file, then overwrite source temporarily
                orig_source = Path(source_path).read_text(encoding='utf-8')
                try:
                    Path(source_path).write_text(mutated, encoding='utf-8')
                    result = subprocess.run(
                        test_command,
                        shell=True,
                        capture_output=True,
                        text=True,
                        timeout=90,
                        check=False,
                    )
                    killed = result.returncode != 0
                    status = 'killed' if killed else 'survived'
                    print(f'  {mid} ({op_name} site={idx}): {status}')
                    results.append({
                        'id': mid,
                        'operator': op_name,
                        'mode': mode,
                        'file': source_path,
                        'site': idx,
                        'killed': killed,
                        'returncode': result.returncode,
                        'stdout': result.stdout[-500:],
                        'stderr': result.stderr[-500:],
                    })
                except subprocess.TimeoutExpired:
                    print(f'  {mid}: TIMEOUT')
                    results.append({
                        'id': mid,
                        'operator': op_name,
                        'mode': mode,
                        'file': source_path,
                        'site': idx,
                        'killed': False,
                        'status': 'timeout',
                    })
                finally:
                    Path(source_path).write_text(orig_source, encoding='utf-8')

    Path(results_path).write_text(json.dumps(results, indent=2), encoding='utf-8')
    total = len(results)
    killed = sum(1 for r in results if r.get('killed'))
    score = 100.0 * killed / total if total else 0.0
    print(f'\nCustom operator results: {killed}/{total} killed  score={score:.1f}%')
    print(f'Results saved to: {results_path}')
    return score


if __name__ == '__main__':
    raise SystemExit(
        'Legacy source-overwriting draft CLI is disabled. Use sqe/scripts/run-member1-mutation.mjs or sqe/scripts/run-cosmic-member1.mjs.'
    )
