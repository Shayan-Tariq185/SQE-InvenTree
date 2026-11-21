# Member 3 report sections

## Scope and test basis

This contribution assesses stock allocation to a pending Sales Order shipment and completion
of that same shipment in InvenTree. The authoritative assignment and proposed division are
in `project-brief/SQE_Assignment.pdf` and `project-brief/Team_Work_Division.pdf`. The source
baseline is `7933454b8916574c4bda2c1323dfe0b8f6fccb5b`, branch
`member3/browser-accessibility-security`. The tested working tree adds the team harness and
one image alternative-text improvement. It is not described as a new committed revision.
Each browser run records hashes of its inputs in `run-basis.json`.

The [test basis](test-basis.md) records FR01-FR10, four business rules, relationships and
configuration assumptions. The [two use cases](use-cases.md) each contain a main flow, two
alternatives, two exceptions, preconditions and postconditions. The ten executable workflow
cases cover those ten flows. Three additional reviewer cases exercise four decisions;
operator decisions share the workflow main cases. This is thirteen tests and six access
decisions, rather than nineteen independent tests.

## Plan, risk and independence

The [shared plan contribution](risks-and-plan.md) contains the risk register, 5x5 risk matrix,
three measurable exit criteria, entry/suspension/resumption criteria, PERT estimates and
monitoring definitions. Priority goes to invalid stock writes, wrong shipment totals,
unauthorized writes and keyboard barriers. Historical weekly reports and human effort are
not invented. Member 3 must supply actual human hours before final submission.

Team tests are under `sqe/tests/`, separate from upstream tests. Each case creates its own
cryptographically named synthetic customer, saleable part, location, order, stock, line and
shipment in the dedicated SQE database. Setup refuses databases outside this Compose
environment. Teardown records the final state, deletes only the exact scenario and asserts
zero remaining owned records, including after an assertion failure. Cases do not consume a
previous case's output. The completion main case demonstrates both workflows on one set of
records within a single test.

The seed account establishes data; it is excluded from the security decisions. Each browser
actor is an explicitly verified non-staff, non-superuser operator or read-only reviewer.
Fixtures prepare a genuine allauth session with a CSRF cookie and normal login endpoint.
The UI login helper remains reusable for login-specific tests and was used for baseline
discovery and cookie observation. No authentication response or business endpoint is mocked.

## Environment and implementation

The app is the real local Django/PostgreSQL application, with its background worker and a
Vite React frontend. The backend recipe retains upstream system dependencies and locked
Python requirements; writable media/configuration are outside the read-only source mount.
The local debug/HTTP configuration is explicitly part of the assessment context.
[Run instructions](run-instructions.md) explain setup, reruns, passive observation, scans,
audits, teammate imports, shutdown and human Git commands.

The initial browser discovery preceded behavior-dependent tests. [Allocation evidence](../evidence/discovery/allocation-success/)
and [completion evidence](../evidence/discovery/completion-success/) show the same allocation
and shipment. Reserving 4 from 10 leaves physical stock 10 and available stock 6. Sending
the shipment leaves 6 in storage and 4 assigned to the customer, with the original allocation
ID referring to the shipped stock. The line's shipped quantity becomes 4 and the shipment
gets a date. HTTP acceptance alone is insufficient because completion uses a queued job;
the tests wait for the visible completed state and verify the persisted totals and links.

Playwright runs Chromium with one worker and zero retries. Assertions check both visible
confirmations/errors and stored postconditions. Exception checks compare complete relevant
snapshots before and after rejection. The overstock test verifies the actual submitted
quantity, HTTP 400, explanatory error and unchanged state, then corrects to 4 and verifies
success. The unchecked-shipment case similarly corrects the required business precondition.
Keyboard tests assert the observed focus sequence and submit with Enter; they do not merely
call a submission function directly.

## Execution and monitoring

The [maintained checklist](member3-checklist.md) distinguishes completed, pending, blocked
and human/team work. Raw JSON/HTML browser reports retain each development failure.
Corrections are verified in explicitly labelled reruns; a consolidated result must identify
its source runs rather than relabelling an earlier failure as a pass. Source hashes, timestamps,
test durations, role evidence, scenario IDs, screenshots and cleanup results support review.
Durations include cold fixture processes and are not application performance measurements.

The [consolidated result](../evidence/verification/member3-final/summary.md) records **13/13
latest cases passed**, ten workflow flows and three reviewer cases, with every cleanup and
non-staff actor verified. Passive-02 passed 11/13 in 27.3 minutes. After correcting the
switch name and input interaction, allocation-correction-01 passed 6/6 in 9.4 minutes:
all five allocation flows plus the linked completion main flow. This explicitly selected
rerun verifies the affected helper; it is not a claim of a single clean thirteen-case run.
No specified flow is skipped or left unverified. [Traceability](traceability.md) maps each
functional/quality requirement to assertions and reports; [tool provenance](tool-versions.md)
records exact versions and tested image identities.

[The final handoff check](../evidence/checks/final-handoff.stdout.txt) passes sixteen checks,
including the consolidated results, cleanup, actors, source hashes, chosen accessibility
fix, passive-only observation, CSRF rejection, audit/runtime version match, source checks,
final scenario inventory and HTTP 200 from both local services. The final public-text/link
validation and evidence hashes are under `evidence/checks/evidence-final.json`.

Three interrupted-run error-context snapshots contained synthetic account passwords.
Unedited originals remain private; public derivatives explicitly identify credential
redaction. [The provenance manifest](../evidence/checks/credential-redaction-01.json) records
original/public hashes and replacement counts. Assertions, errors, statuses and measured
outcomes are unchanged. This distinction preserves genuine evidence without publishing
credentials. The interrupted scenario was removed by exact name; final inventory retains
only the three intentional discovery/accessibility examples.

Observed diagnostic issues include an input reset, a switch accessible-name mismatch,
a menu accessible-name mismatch and form-login synchronization. Their evidence and context
are in [findings](findings.md). These are not automatically counted as product security or
inventory defects. An interrupted passive run is explicitly incomplete.

## Accessibility and screen improvement

Both task screens have authenticated Lighthouse accessibility, best-practices and SEO
reports and unrestricted full-page axe scans. Open task dialogs receive additional full
axe scans. No failing axe rules were excluded. [Before](../evidence/accessibility/before-steady/)
and [after](../evidence/accessibility/after/) reports and screenshots are retained. Lighthouse
scores are screening results, not proof of accessibility or security conformance.

The shipment customer-image component did not carry an alternative-text contract through
its wrappers. The change adds `alt` to ApiImage and DetailsImage, forwards it to thumbnail
and expanded images, and supplies customer identity for an actual image or an empty string
for the decorative fallback. Both tools remove image-alt on the shipment screen. Its
accessibility score rises from 78 to 84 and SEO from 75 to 83; best practices stays 100.
Allocation scores remain 78/100/83. The [comparison](../evidence/accessibility/comparison/findings.json)
counts overlapping findings once per rule per screen: 21 groups before, 20 after, with one
resolved group and no new rule groups. Node counts remain available separately.

[Findings and root-cause analyses](findings.md) explain severity, impact, evidence, fixes
and requirements/risks, including five-whys analyses for unnamed controls and invalid tablist
children. Serious/critical axe-impact findings remain. Transient login notices affect some
node counts and are disclosed. Manual/incomplete checks are not claimed as passes.

## Defensive security and dependencies

[The security section](security.md) provides the route/data inventory, two-role matrix,
runtime decisions, control corroboration and passive-alert triage. ZAP observes normal
workflow traffic only, in safe mode with active scanners disabled and no spider. Fresh named
sessions separate executions. Raw unredacted history remains private; public reports are
explicitly redacted derivatives with raw hashes. Passive queue completion and observed
allocation/completion requests are required before declaring observation complete.

The dependency assessment checks the locked frontend and backend packages, records exact
versions and compares all 177 audited backend entries with the running image. The
[audit and reachability review](dependency-audit.md) distinguish advisory matches, repeated
dependency paths, development dependencies and demonstrated applicability. No exploit or
unreviewed dependency upgrade is part of this contribution. The tooling reports five unique
frontend advisories; the MariaDB match needs contextual mapping review and is not a proven
vulnerability in the running PostgreSQL workflow.

## Completion decision and handoff

Functional completion depends on passing all ten specified flows with their stored
postconditions and the two-role access decisions. The chosen accessibility improvement is
verified, while the remaining barriers require human triage and remediation. The available
evidence does not justify an unrestricted production release recommendation.

Members 1 and 2's distinct four use cases, functional/static/mutation work, API/performance/
recovery results, CI/PR evidence, human-authored defect lifecycle records and the combined
PDF/ZIP remain team integration work under the proposed guide. Member 3 supplies the shared
fixtures, reports, risks, monitoring, root-cause analyses and integration instructions here.
No results for those absent contributions are fabricated. The [AI record](../ai-use.md)
identifies assisted work and the human review/understanding still required. The assistant
has not committed, pushed, filed an issue, opened a PR or sent an external message.

## Viva explanation

1. Allocation is a reservation. Physical stock changes when the shipment is completed.
2. A visible success message shows the user's experience. Stored totals and object links
   establish that the business state actually changed correctly.
3. Independent fixtures prevent one failing test from changing another test's starting state.
4. A denied request with valid business preconditions distinguishes permission enforcement
   from rejection of an empty or invalid shipment.
5. A keyboard focus assertion checks where Tab actually goes. Pressing Enter on the focused
   Submit button demonstrates keyboard operation.
6. Lighthouse and axe can report the same underlying rule. Counting that screen/rule once
   avoids inflating the number of findings, while retaining every affected element.
7. Meaningful images need an alternative description. Decorative placeholders use empty alt
   so a screen reader can skip them.
8. Passive ZAP reads ordinary traffic and responses. It does not prove that all attacks are
   prevented; the role tests and source/configuration review add evidence about controls.
9. An advisory match needs version, dependency path and applicability review. A duplicated
   path is not a new unique vulnerability.
10. A failed test remains a failed execution. A later passing correction has its own evidence;
    both are useful for explaining what was learned and verified.
