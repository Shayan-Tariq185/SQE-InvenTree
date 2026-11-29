# Selected smaller hand CFG: shipment readiness

At Shayan's request, the final hand-drawing choice is now
`SalesOrderShipment.check_can_complete()` in `order/models.py`, starting at line
2950. The allocation-validator diagram remains an earlier analysis; its value 15
must not be transferred to this function or presented as the selected hand CFG.

The generated reference is `output/cfg/shipment-readiness-cfg.png`, with SVG, HTML,
generator and adjacency/count JSON alongside it. It is an AI-assisted reference,
not evidence that a person has drawn the graph. Shayan's actual hand-drawing photo
is preserved unchanged in `sqe/evidence/cfg/hand-drawn-01/original.jpeg`.
The revised photograph in `sqe/evidence/cfg/hand-drawn-02/original.jpeg` corrects
C to already sent, E to count == 0, and O to unified exit. Its labelled structure
and calculation were visually reviewed and accepted. The official SonarPython 4.20.0.16410 ComplexityVisitor was actually executed
on the exact extracted function and returned 6, agreeing with the hand count.
This LGPL analyzer component run is separate from the Cloud dashboard. Neither photograph was digitally edited.

The graph models the three explicit ValidationError raises entering the catch
handler. It splits the checking-required AND not-checked expression into two
short-circuit decisions. There is no speculative exception edge from try entry,
and the handler is not counted again as an independent decision after explicitly
connecting the raises. Implicit library exception paths are outside this graph.

Nodes A through O: 15. Edges: 19. Connected components: 1.
V(G) = 19 - 15 + 2 = 6. Cross-check: five binary decisions C, E, G, H and K, plus
one = 6. Four source if statements plus the additional AND operand produce those
five decisions. Tools may count catch clauses differently; obtain the actual
Sonar result and explain its counting convention rather than inventing agreement.

Adjacency:

```text
A: B
B: C
C: D, E
D: J
E: F, G
F: J
G: H, N
H: I, N
I: J
J: K
K: L, M
L: O
M: O
N: O
O: exit
```

The business rules reject already-sent shipments, empty shipments and unchecked
shipments when checking is required. `raise_error` chooses whether rejection raises
the caught exception or returns False. Valid readiness returns True. These checks
already have real unit coverage; generating the diagram does not constitute a new
test run or a Sonar measurement.

## Executed official tool comparison

See `../evidence/member1/sonar-function-lgpl-01/README.md` for exact commands,
source extraction, Java harness, tool hashes, license manifest and genuine output.
Calibration: straight line 1, if with AND 3, catch-only 1. The selected function
returns complexity 6. Thus explicit raises are not counted twice through the handler.
No Cloud function metric or Cloud analyzer version is inferred from this offline run.
