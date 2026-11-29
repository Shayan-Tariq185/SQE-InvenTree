# Original human hand-drawn CFG photograph

Received from Shayan on 29 November 2026, filename time 19:09:16 PKT.
`original.jpeg` is copied without image editing from the supplied photograph.
SHA-256: `30e4ea2f21d875e8fdc35f9e95fc19cf8070cc5c930622b67f4d1100752c2359`.

This is a human drawing based on the disclosed AI-generated shipment-readiness
reference, not an independently generated Sonar result. Nodes A through O and the
main branching/exception structure follow the reference. The written calculation
is 19 - 15 + 2(1) = 6 under the explicit-raise CFG convention.

Review: awaiting small handwritten label corrections and an updated photograph:

- C should ask "Shipment already sent?" rather than whether it already exists.
  The actual source checks `self.shipment_date`.
- E should ask "Allocation count == 0?"; the comparison is missing in the photo.
- O should read "Unified exit", rather than "Unified text".

No redraw of the entire graph is requested. Preserve this original when the revised
photo is supplied. An actual function-level Sonar comparison is still pending.
