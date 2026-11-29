# Findings discovered during team integration

## INT-M1-01: missing-part allocation validation crashes

- Requirement: allocation must reject a line without a part; shared FR02/P01 and M1 BR-2.
- Severity: medium; priority high for the selected business-logic validation scope.
- Trigger: SalesOrderLineItem.part is nullable. A line whose part was removed can have
  `part=None`. Calling SalesOrderAllocation.clean() dereferences `get_descendants()` on
  None instead of reporting a ValidationError. The model method's docstring explicitly
  requires rejection of a line without a part.
- Evidence: `../evidence/member1/m1-corrected-03/execution.log`, 39 tests / 1 error,
  exact AttributeError at order/models.py:3314. This proves the model-layer crash;
  no claim is made that the public allocation API necessarily permits this request.
- Root cause: exception handling catches a missing related Part object, whereas the
  valid nullable foreign-key state returns None without raising Part.DoesNotExist.
- Impact: callers of this model validator can receive an uncontrolled exception;
  exact public endpoint impact remains to be checked. The failing test persists no
  allocation row.
- Fix: handle a null line part explicitly, accumulate the existing line validation
  error, and preserve the existing exception handler for a dangling in-memory FK.
- Verification: `test_line_without_part_rejected`, `test_missing_part_foreign_key_rejected`
  and the full 44-test `m1-nullpart-fix-04` run passed. Record exact source hashes from
  that run. Backend changes still need the final integrated regression and human review.
- Lifecycle: locally reproduced -> local fix -> unit regression passed. No GitHub issue
  or PR was created by the assistant; no merge-blocking or deployment proof claimed.

## INT-M1-02: shipment tests assume immediate completion and mask errors

- Requirement: prove persisted stock and shipment postconditions; shared FR06-FR08/P02.
- Severity: medium test-quality defect; priority high before mutation/CI acceptance.
- Evidence: original 30-test `m1-discoverrunner-02` run failed the repeated-completion
  assertion. Several other tests accepted broad quantity ranges or arbitrary exceptions.
- Root cause: complete_shipment may offload work, and its current Python object may
  remain stale after a real background operation. Loose assertions can pass without
  demonstrating the promised stock transition.
- Correction: unit tests force only worker availability false, executing the actual
  business task synchronously inside the isolated test transaction; refresh the model
  before the repeat attempt; assert exact physical quantities, retained allocation,
  customer, sales order and empty location. Full browser tests retain real worker behavior.
- Verification: broad catches and loose bounds were corrected. The final pytest run
  `m1-final-07` passed 51 tests plus 12 subtests. Exact persisted-state tests also
  detected custom state-write mutations. Real browser/worker behavior is separately tested.

## INT-M1-03: checking actions expose an unusable form to read-only users

- Requirement: FR09/FR12, meaningful two-role UI behavior; risk P04.
- Severity: low usability/assurance defect; no demonstrated privilege escalation.
- Before evidence: `m1-preparation-01` passed nine of ten cases. The reviewer case
  timed out waiting for a write from a Check Shipment dialog containing only its header.
  The screenshot and DOM snapshot preserve the empty form and still-unchecked shipment.
- Source cause: Check and Uncheck visibility considered pending/checked state but did
  not apply the already-computed `canEdit` permission used by the adjacent Edit action.
- Fix: include `!canEdit` in both action visibility guards. Preserve server permission
  checks; the corrected test separately attempts a valid-session forged PATCH and
  requires 403, a permission response and an unchanged persisted snapshot.
- Verification: targeted `m1-check-permission-02` passed; valid-session PATCH was denied
  with 403 and persisted data unchanged. The final integrated regression is separate.
  Do not claim a server authorization bypass from the empty form.

## Evidence integrity details

The first two runner templates wrote a generic "M1 as submitted" scope string.
`m1-discoverrunner-02` is the actual submitted 30-test baseline; `m1-corrected-03`
contains integration additions. The first passing corrected source is explicitly
hashed in `m1-nullpart-fix-04/source-hashes.json`. Container log wall-clock formatting
differs from host receipt timestamps; use host ISO UTC receipt times for run chronology.
