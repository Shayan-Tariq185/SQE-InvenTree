# INT-M3-01: repeated stock notification overwrites partial allocation quantity

- Requirement: FR02/FR05 and UC-M3-01-A1 permit reserving two of four required units.
  Risks: P01 inventory/reservation correctness and J01 reliable observed execution.
- Severity: major; priority P1. A valid requested partial reservation can become a
  larger reservation, reducing stock availability incorrectly for other work. No
  physical stock loss or unauthorized write is claimed.
- Before: `team-final-02` finished 32/33 with all roles non-staff and all 33 owned
  scenarios cleaned. The partial case expected input 2 but observed 4. Other flows,
  including all twenty M1/M2 cases, passed. The failed run remains failed.
- Further reproduction: `quantity-replacement-01` used atomic native Playwright
  `fill('2')`; its immediate input assertion passed, but the saved allocation was 4.
  This shows that merely changing the test's typing mechanism was not a sufficient
  correction. Exact DOM-to-write event timing and the submitted request body were
  not recorded in that run; the preserved snapshot proves the saved discrepancy.
- Source: `SalesOrderAllocateLineRow` in
  `src/frontend/src/forms/SalesOrderForms.tsx`. Its related-stock callback recalculates
  quantity using `max(current, required)` then `min(..., available)` each time it is
  notified. `RelatedModelField` invokes the supplied callback for autofill and related
  instance loading, as well as explicit selection. Repeated same-item notification
  therefore can replace an already edited quantity with the default required amount.
- Root correction: retain the selected stock ID in a React ref. Repeated notification
  for the same ID returns without applying another default. A genuinely changed
  selection still follows the existing available/required default logic. No quantity
  business validation is bypassed. Native `fill` remains in non-keyboard helper use;
  the keyboard main flow retains its real Tab/focus/Enter assertions.
- After: targeted `quantity-fix-02` passed the same case, with input 2 and a saved
  reservation of 2; fixture cleanup passed. Frontend TypeScript, Biome lint and
  normalized formatter comparison passed in `integration-frontend-02.json`.
- Full regression: fresh `team-final-03` passed 33/33 with no retries, all actors
  non-staff, all owned scenario records cleaned, and source/runtime identity verified.
  It is separate from both failed runs. It exercises
  partial/full/zero/excess allocation, rejection/correction, reservation edits,
  shipment completion, keyboard and both roles. No global retry was introduced.
- Attribution/lifecycle: discovered and corrected during Shayan's AI-assisted team
  integration, not attributed to Mahrukh's personal execution. Locally reproduced,
  fixed and targeted-tested; human review/commit and genuine GitHub issue lifecycle
  remain separate. No external issue was created by the assistant.

Preventive action: apply initial defaults only on actual selection changes; retain
the partial-allocation regression and exact persisted quantity assertions. Reusable
field callbacks should distinguish value changes from repeated loading notifications.
