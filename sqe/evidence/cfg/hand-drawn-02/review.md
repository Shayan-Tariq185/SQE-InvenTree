# Corrected human hand-drawn CFG photograph

Supplied by Shayan on 29 November 2026; filename time 19:13:18 PKT.
The JPEG was copied without digital image editing. SHA-256:
`d8b22403a1d8b608a043033cae9de4f778a8e5c7902579f4594d78b4a4e0184c`.

Visual review accepted the corrected C, E and O labels and the reference's A-O
control-flow structure. The drawing represents
`SalesOrderShipment.check_can_complete()` at `order/models.py:2950`.
Its 15 labelled nodes and 19 logical edges give V(G) = 19 - 15 + 2 = 6.
The edges for D/F/I share a drawn route to J but represent three source-to-handler
transfers; bends and unlabelled joining points are not counted as extra blocks.
The five binary decisions are C, E, G, H and K. Four source if statements plus
one additional short-circuit AND operand give five decisions, plus one = 6.

This graph models explicit raises entering the handler, without speculative
implicit library exception edges or an extra try-entry-to-handler branch. The
catch itself is not counted again as a decision. The actual Sonar function value
must be obtained and any counting-convention difference explained.

Provenance: human hand drawing copied from a disclosed AI-generated reference,
then corrected by the human after source-based label review. This is not a claim
of independent unaided derivation, a Sonar measurement, or a new test execution.
The initial photograph is retained in `../hand-drawn-01/`.
