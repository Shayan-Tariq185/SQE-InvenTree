# Mutation survivor review

This replaces acceptance of the unsupported 84-mutant / 92.3% narrative in the original
M1 document. The new harness inventories 62 compiled mutants across eight actual
business-logic functions, changing comparisons, Boolean guards, state writes and calls.
Each candidate is compiled and installed only in the test process. Source files remain
unchanged; a passing baseline is required before execution and after restoration.
Initial testing uses the four corrected submitted test files. Final testing adds the
source-decision/persisted-state tests. Production source and the inventory remain the
same between phases; this is a test-strength comparison, not two different programs.

Every mutant runs real Django ORM tests on the isolated test database. Raw assertion
failures, unexpected exceptions, survivors and compilation errors stay separate. A
fault-induced exception in a previously passing positive test is a detected mutation;
infrastructure/import/database-connection errors must not count as kills. The review
script retains both raw and classified reports. No equivalents are subtracted from
the denominator automatically. The predeclared threshold remains M1's original 80%.

## At least fifteen initially surviving mutants

The following were observed surviving during the initial run. Executed final outcomes
are recorded below; planned tests alone are not counted as kills.

| Mutant | Surviving change and root cause | Review / stronger final test |
|---|---|---|
| MI-002 | Delete physical-quantity error assignment; later total-allocation check overwrites/recreates the quantity error | Likely redundant for nonnegative allocation counts; keep in denominator unless formally approved |
| MI-010 | Delete serial quantity error; original qty=2 fixture also exceeds its one-unit stock | Four-row serial decision isolates valid stock quantity from invalid serialized quantity |
| MI-013 | Drop shipment-presence guard; original cases always supply a shipment | Legitimate allocation with shipment=None must still validate |
| MI-014 | Delete line-field ownership error; shipment-field error still rejects | New wrong-order test checks both error keys, so both selections are identified to the user |
| MI-015 | Delete shipment-field ownership error; line-field error still rejects | Same two-field diagnostic assertion |
| MI-016 | Change len(errors)>0 to >=0; full_clean can absorb an empty error dictionary | Direct clean() positive cases detect an unexpected empty ValidationError |
| MI-018 | Delete new null-part error; original tests have no nullable-part case | Real null-part regression asserts a controlled ValidationError and no new row |
| MI-019 | Delete missing-part exception error; original fixtures have valid FKs | In-memory dangling-part test verifies the separate exception-handler path |
| MI-025 | Delete compatibility wrapper's real bulk call; wrapper never exercised originally | Full and partial wrapper tests assert persisted customer/quantity/line outcomes |
| MI-026 | Delete wrapper refresh; original suite never calls it | Partial wrapper checks the returned instance already points to the child before an explicit reload |
| MI-030 | Delete invoice assignment; original completion tests check only tracking | Real completion test checks exact invoice value after database reload |
| MI-031 | Delete logistics-link assignment; original suite omits that metadata | Real completion test checks exact link after reload |
| MI-035 | Remove checked-state operand from requires-check decision; original fixture/default policy misses this distinction | Full policy/checked truth table includes required-and-already-checked success |
| MI-037 | Remove low-stock notification scheduling; original tests check stock movement only | Residual notification side effect; do not equate a stock-state assertion with notification verification |
| MI-042 | Remove shipped-total increment; original suite never asserts exact line.shipped | Final partial/full/multiple-allocation tests assert exact saved line totals |
| MI-043 | Remove seen_lines registration; stock can move while line shipped total is not saved | Same exact line-total assertions identify the lost persisted update |
| MI-045 | Delete replacement of split tuple with returned bulk-created object | PostgreSQL bulk_create populates IDs on original instances; may be equivalent on this backend, not claimed universally |
| MI-046 | Delete allocation repointing to split child; original loose quantity assertions miss the link | Assert retained allocation points to the actual shipped child/customer, with correct parent |
| MI-050 | Drop canonical seen-stock reuse for repeated draws from the same item | Two allocations sharing one stock item must leave exactly four available and ship six |

This is an execution-derived survivor analysis, not a fabricated final score. Read the
complete initial/final JSON and reviewed summaries for final counts and outcomes. If a
planned killer does not kill its mutant, retain that result and investigate it.

## Completed execution and remaining survivors

The initial reviewed run detected 37/62 (59.68%): 18 assertion failures and 19 reviewed
fault-induced exceptions; 25 survived. The full final run detected 55/62 (88.71%):
31 assertion failures and 24 reviewed fault-induced exceptions; seven survived.
No invalid/infrastructure outcomes or equivalent exclusions are hidden in that score.
The final full run passes the original 80% threshold. Raw assertion-only statuses and
the classifier's separate decisions remain available in the evidence directory.

Among the initial survivors listed above, MI-010, 013, 014, 015, 016, 018, 019, 025,
026, 030, 031, 035, 042, 043 and 050 are detected in the complete final run.
MI-002, 037, 045, 046, 052, 054 and 061 survived that run.

`m1-survivors-retest-01` subsequently detects MI-037, MI-052 and MI-061 by assertion
failure, with passing 51-test baselines before and after. The new checks verify one
persisted low-stock task per part, a physical quantity changed at the lock boundary,
and another shipment's saved shipped total changed after a cached read. These are
deterministic boundary tests, not a real concurrent-load claim. This is a three-mutant
targeted run, not a new full inventory execution.

Remaining contextual reviews:

- MI-002: deleting one quantity diagnostic can be masked by the later cumulative
  quantity diagnostic. Retained in the score; no universal equivalence proof claimed.
- MI-045 and MI-046: PostgreSQL bulk creation populates IDs on the input objects, so
  skipping returned-object replacement/repointing can preserve the same saved link.
  This reasoning is backend-specific; it is not evidence about the MySQL fallback.
- MI-054: removing ModelState reset did not alter covered saved outcomes. A formal
  equivalence proof is not supplied; retain the survivor and denominator.

The independent named-tool run `m1-cosmic-01/execute` used Cosmic Ray 8.9.0, pytest
9.2.0 and pytest-django 4.14.0. All 13 preselected boundary/equality/identity comparison
mutants inside the eight declared functions were killed. The selection was made
before results; 48-test pre/post baselines passed and copied source bytes were restored.
Its 13-mutant denominator overlaps the custom models and must not be added to 62.
