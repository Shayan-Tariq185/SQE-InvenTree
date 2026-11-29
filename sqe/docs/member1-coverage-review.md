# Measured business-logic coverage and unreachable defense

The eight selected functions are allocation validation, the compatibility allocation
completion wrapper, shipment completion/complete flag/readiness/bulk completion, and
stock allocation count/unallocated quantity. This includes the actual bulk state changes;
covering only the two-line compatibility wrapper would understate the critical scope.

`m1-coverage-05` passed 45 tests. Raw coverage.py 7.13.4 measurements:

| Scope | Statement coverage | Branch coverage |
|---|---:|---:|
| Eight selected functions | 136/137 = 99.27% | 55/56 = 98.21% |
| Seven functions other than allocation clean | 104/104 = 100% | 36/36 = 100% |
| SalesOrderAllocation.clean | 32/33 = 96.97% | 19/20 = 95% |

Evidence is under `../evidence/member1/m1-coverage-05/`: execution log/receipt, exact
source hashes, raw JSON/XML/HTML and `scoped-coverage.json`. Whole-module totals in the
raw report also include unrelated order/stock functionality and are not substituted
for this declared scope. No exclusions were applied to the reported raw percentages.

## Remaining unexecuted statement and branch

At order/models.py:3307, the condition is `if not self.item`, with a defensive raise at
3308. StockItem is a normal Django model, which is truthy. The required non-null item
foreign-key descriptor either returns a truthy StockItem or raises DoesNotExist; the
following exception handler is covered by a dangling in-memory FK test. Thus the false
truth-value branch cannot be constructed through the unmodified model contract. Merely
monkey-patching StockItem truthiness would change that contract to manufacture coverage.

Defend exactly statement 3308 and branch [3307,3308], retaining the raw gap. This does
not waive any other path or imply that raw coverage is 100%. If that source changes or
the relationship becomes nullable, reevaluate this justification. Human reviewer must
approve the defense. No `pragma: no cover` was added to production code.

The other defensive path, stock deletion after allocation materialization but before
stock locking, is now exercised by a deterministic interleaving at the queryset boundary.
The test performs a real deletion, checks zero shipped quantity and no completion date,
and does not disable foreign-key constraints or fake a business-operation return value.

## Genuine before/fix/after sequence

- Submitted suite: 30 tests, one failure; original evidence retained.
- Expanded suite: 39 tests, one AttributeError from a null line part.
- Null-part fix: 44 tests passed.
- Stricter assertions and interleaving: 45 tests passed, raw coverage above.
- Final pytest execution `m1-final-07`: 51 tests passed plus 12 subtests; unchanged
  raw scoped coverage 136/137 statements and 55/56 branches. Three runner warnings
  are retained in the log, not discarded. The accepted unreachable-path defense
  remains separate from the raw 100% threshold.

These are local evidence runs, not proof of GitHub required checks or a blocked PR.

## Whole-file denominator and plan deviation

The final raw XML also reports the broader instrumented order/stock package total:
3,557/14,689 statements (24.22%) and 151/2,406 branches (6.28%). This includes large
amounts of unrelated code beyond the eight declared business functions. These raw
totals stay visible and are not replaced by the scoped percentages.

The historical M1 CI narrative proposed an additional 85% file floor. That unmeasured
proposal is not claimed as passed or retained in the corrected eight-function gate.
The authoritative assignment permits a defined scope and defended unreachable paths;
the revised acceptance scope is explicit. Sonar's imported whole-file coverage has
its own source/exclusion denominator and must be read from its actual response rather
than relabelled as 99.27% or 100%. This is a reported plan deviation, not a hidden waiver.
