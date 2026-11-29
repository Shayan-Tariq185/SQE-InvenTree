# Actual control flow and condition coverage

This integration review supersedes the simplified function and unsupported Sonar
numbers in the original M1 narrative. Baseline/fixed source and raw measurements must
stay distinct. Sonar's supplied automatic repository scan does not show function-level
complexity; that comparison remains pending an actual function measurement.

## Allocation validator control flow

The real function accumulates validation errors and raises once at the end. It does
not evaluate a single `part_mismatch OR nonpositive OR over_limit` expression. Those
three fault combinations are useful input design, but are not source-level MC/DC proof.

```mermaid
flowchart TD
  A[Entry: parent clean; empty errors] --> B{Stock descriptor returns item?}
  B -->|Missing reference| X[Raise missing-item ValidationError]
  B -->|Item present| C{Line part is null?}
  C -->|Yes| D[Record line error]
  C -->|No| E{Line part differs from stock part?}
  E -->|Yes| F{Stock part is a descendant variant?}
  F -->|No| G[Record item error]
  F -->|Yes| H[Quantity checks]
  E -->|No| H
  D --> H
  G --> H
  C -. Part descriptor DoesNotExist .-> D
  H --> I{Quantity exceeds physical stock?}
  I -->|Yes| J[Record quantity error]
  I -->|No| K[Sum build, sales excluding self, transfer and requested quantity]
  J --> K
  K --> L{Total exceeds stock?}
  L -->|Yes| M[Record over-allocation error]
  L -->|No| N{Quantity is nonpositive?}
  M --> N
  N -->|Yes| O[Record nonpositive error]
  N -->|No| P{Serial present AND quantity differs from one?}
  O --> P
  P -->|Yes| Q[Record serial quantity error]
  P -->|No| R{Shipment present AND order differs?}
  Q --> R
  R -->|Yes| S[Record line and shipment errors]
  R -->|No| T{Any recorded error?}
  S --> T
  T -->|Yes| U[Raise accumulated ValidationError]
  T -->|No| V[Validation succeeds]
```

The retained truthiness defense has an unreachable false-item branch under the normal
Django model contract; see `member1-coverage-review.md`. The diagram condenses that
defense into the descriptor operation; the source-decision inventory also records it.
For the corrected function, manually count ten if/elif decisions, two extra AND operands
and two exception handlers: **1 + 10 + 2 + 2 = 15** using the stated convention. The
AST inventory independently enumerates the source locations for review. Different
tool counting conventions must be explained; do not label this AST value as Sonar's.

### Countable layout for the team's later hand drawing

The diagram above condenses paths. For a hand drawing with explicit short-circuit
conditions, separate raises/assignments and one unified exit, use the following
structured layout. Treat each explicit catch as one alternative from its try entry;
do not add speculative exception edges for every library call. This is the same
structured-decision convention as the manual 15 calculation, not a machine-level CFG.

Node meanings: A entry; B parent clean and empty errors; C stock try entry;
D item false; E1 raise for false item; E2 raise for missing related stock;
F part-validation try entry; G null part; H1 record null-part error;
H2 record caught missing-part error; I different part; J obtain variants;
K stock part outside variants; L record item error; M exceeds physical quantity;
N record physical-limit error; O sum existing allocations plus requested quantity;
P cumulative limit exceeded; Q record allocation-limit error; R nonpositive quantity;
S record positivity error; T serial present; U quantity differs from one;
V record serial error; W shipment present; X order mismatch; Y record both ownership
errors; Z errors nonempty; AA raise collected errors; AB implicit normal return;
AC unified exit.

Draw one arrow for each destination listed below (two destinations mean two arrows):

```text
A: B
B: C
C: D, E2
D: E1, F
E1: AC
E2: AC
F: G, H2
G: H1, I
H1: M
H2: M
I: J, M
J: K
K: L, M
L: M
M: N, O
N: O
O: P
P: Q, R
Q: R
R: S, T
S: T
T: U, W
U: V, W
V: W
W: X, Z
X: Y, Z
Y: Z
Z: AA, AB
AA: AC
AB: AC
AC: no outgoing edge
```

This particular layout has **N=31 nodes, E=44 arrows, P=1 connected component**:
V(G)=44-31+2=15. The fourteen binary decisions are C, D, F, G, I, K, M, P, R, T,
U, W, X and Z; 14+1=15 independently. Splitting or combining sequential blocks
changes E and N together, so another valid layout can use different counts while
retaining 15. Team members must draw, label true/false/exception arrows and recount
their actual drawing. The Sonar function measurement remains unavailable until
actual tool evidence is supplied; these numbers are not passed off as that result.

## Actual two-condition decisions

`test_serial_condition_full_truth_table` covers the real expression
`bool(item.serial) AND (quantity != 1)` using in-memory serial values on a ten-unit
fixture. That isolates the allocation decision but does not establish a valid
serialized-stock construction. The additional persisted-inventory test below supplies
the domain-valid four-row proof. The decision's truth values are:

| Serial present A | Quantity differs from one B | Reject for serial rule A AND B |
|---|---|---|
| F | F | F |
| F | T | F |
| T | F | F |
| T | T | T |

MC/DC independence pairs: FT/TT for A; TF/TT for B. Other allocation decisions are held valid.
The test uses in-memory serial values to isolate this decision; separate original ORM
tests create actual serialized inventory and validate persisted acceptance/rejection.

An additional domain-feasible MCC test uses a real one-unit serialized stock item and
requested quantities 1 and 0.5. Fractional 0.5 violates only the serial rule while staying
within physical stock, so the TT row does not depend on invalid serialized inventory.
The non-serialized pair uses the same two quantities. This supplementary test was added
after the 47-test mutation baseline was loaded; its separate regression receipt must
establish execution, and it is not retroactively counted in that mutation run.

`test_check_required_full_truth_table` covers
`requires_check AND not shipment.is_checked()`. Four rows use actual saved checked_by
values and controlled policy values. For inputs (requires_check, checked), MC/DC pairs
are FF/TF and TF/TT; the expected rejection values are F/T and T/F respectively. This
is a real policy dependency patch, not a fake completion result. Both raise and Boolean
return forms of the readiness validator are executed with unchanged persisted stock.

The third AND expression, `shipment AND line.order != shipment.order`, has three
feasible source-evaluation states: absent shipment with masked RHS; present/matching;
present/mismatching. Original wrong-order, normal and new no-shipment tests cover these.
There is no meaningful order mismatch with an absent shipment: do not invent a fourth
independently evaluated state or claim unique-cause MC/DC for an undefined RHS.

## Original aggregate fault table correction

The original six feasible rows remain input-combination tests for part/quantity faults.
Wrong-part stock was changed from quantity 15 to quantity 10, so the row labelled
"over limit" at quantity 11 actually exceeds that item's stock. The original table's
short-circuit explanation is superseded: the real validator accumulates these errors
through separate decisions. Do not claim critical-module MC/DC solely from that table.
