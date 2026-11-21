# Member 3 risks and plan contribution

Member 3 contributes this register and monitoring information to the shared team plan. Scores
are planning judgments, not measurements. Likelihood and impact each use 1 to 5; score is their
product. Scores 15-25 are high, 8-14 medium and 1-7 low. The team should review them weekly.

## Risk register

| ID | Risk | L | I | Score | Depth and mitigation | Owner | Initial status before execution |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P01 | Invalid or excessive allocation reserves stock incorrectly | 4 | 5 | 20 | Browser zero/overstock rejection and correction; Member 2 EP/BVA; Member 1 rule coverage | All | Pending execution |
| P02 | Completion ships the wrong quantity or repeats stock deduction | 4 | 5 | 20 | Cross-workflow persistence checks, partial/full stock, repeat and concurrent request coverage with Members 1/2 | All | Pending execution |
| P03 | Empty or unchecked shipment is sent | 3 | 4 | 12 | Browser exceptions and correction; decision table for check-required AND unchecked | Members 1/3 | Pending execution |
| P04 | Reviewer writes data despite read-only role | 4 | 5 | 20 | Allowed/denied browser actions, backend response and unchanged-state checks | Member 3 | Pending execution |
| P05 | Keyboard or assistive-technology user cannot complete forms | 4 | 4 | 16 | Focus-order assertions, keyboard submit, full axe and Lighthouse, before/after fix | Member 3 | Pending execution |
| P06 | Session or transport configuration exposes account access | 3 | 5 | 15 | Passive ZAP, cookie observations, source/config corroboration; separate local HTTP limits | Member 3 | Pending execution |
| P07 | A vulnerable dependency affects selected workflows | 3 | 4 | 12 | pip-audit of exact backend package versions; frontend audit if available; assess reachability | Member 3 | Pending audit |
| P08 | Slow or failed background processing leaves inconsistent state | 3 | 4 | 12 | Poll bounded completion; Member 2 load and controlled recovery tests | Member 2 | Pending execution |
| J01 | Shared mutable data makes tests unreliable | 4 | 4 | 16 | Unique per-test scenario, exact scoped cleanup, dedicated volume, one worker for Vite | All | Fixtures under implementation |
| J02 | Evidence, AI disclosure or individual understanding is incomplete | 3 | 5 | 15 | Raw reports, tool versions, retained prompts, individual reruns and viva rehearsal | All | Review before submission |

## Five by five score matrix

Rows are impact; columns are likelihood. Risk IDs locate the initial scores.

| Impact / likelihood | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| 5 | 5 | 10 | 15 P06 J02 | 20 P01 P02 P04 | 25 |
| 4 | 4 | 8 | 12 P03 P07 P08 | 16 P05 J01 | 20 |
| 3 | 3 | 6 | 9 | 12 | 15 |
| 2 | 2 | 4 | 6 | 8 | 10 |
| 1 | 1 | 2 | 3 | 4 | 5 |

## Entry and stopping criteria

Enter behavioral automation after both real workflows have been exercised against the
recorded baseline and the seed/reset process works. Suspend behavior-dependent work if the
application cannot start, test data cannot be isolated, or reports contain credentials.
Resume after the blocker is corrected and a fresh synthetic scenario passes the baseline
discovery. An ordinary assertion failure is investigated and retained, not silently skipped.

## Measurable exit criteria proposed for the team

1. Every specified Member 3 flow passes visible-result and stored-state assertions, including
   rejection followed by correction. No unexplained inventory mismatch (P01/P02).
2. At least four access decisions across two non-staff roles pass, including allowed and
   denied writes, with denied actions leaving persisted records unchanged (P04).
3. Both key screens have baseline and improved Lighthouse accessibility/best-practices/SEO
   reports and full axe reports. The chosen accessibility issue is removed, keyboard
   submission passes, and no new serious/critical axe issue is introduced by the fix (P05).

These are Member 3 criteria; the final release decision also depends on the other members'
functional, mutation, CI, performance and recovery gates. A generated report alone does not
satisfy a passing criterion. Remaining accessibility findings require explicit triage.

## Estimates and effort

Hours below are initial planning estimates. PERT = (optimistic + 4*likely + pessimistic)/6.
They are recorded before the browser tests, scans and final reporting are implemented.

| Area | Optimistic | Likely | Pessimistic | PERT | Actual human effort |
| --- | --- | --- | --- | --- | --- |
| Source setup, seed and fixtures | 2 | 4 | 8 | 4.33 | Member 3 to record |
| Use cases and browser automation | 3 | 6 | 12 | 6.50 | Member 3 to record |
| Accessibility and fix | 2 | 4 | 8 | 4.33 | Member 3 to record |
| Roles, passive ZAP and audit | 2 | 5 | 10 | 5.33 | Member 3 to record |
| Report, integration and viva | 2 | 4 | 7 | 4.17 | Member 3 to record |

Assistant session duration and download time must not be reported as human effort. Keep
dated progress entries and compare actual effort to these estimates when the work ends.

## Monitoring measures

- Requirements coverage: requirements with passing own tests / in-scope requirements.
  Report specified, automated, executed and passing coverage separately.
- Defect density: confirmed product defects / agreed scope size (record that denominator).
  Tool alerts and environment setup failures are not automatically product defects.
- Reopen rate: reopened confirmed defects / closed confirmed defects; undefined when none
  are closed. Do not report an artificial zero.
- Weekly progress: planned versus executed checks, blockers, effort and control action.
  No historical weekly reports may be invented for weeks that were not observed.

## Observed completion and residual risk, 21 November 2026

The initial scores above remain the planning baseline; passing selected checks does not
erase the product risks. The [latest consolidated execution](../evidence/verification/member3-final/summary.md)
and linked source reports provide the measured completion state.

| Risk | Current evidence and residual condition |
| --- | --- |
| P01 | All five allocation flows pass, including zero/excess rejection, correction, partial and exact-stock boundary. Other allocation combinations/concurrency are not covered by these five flows. |
| P02 | All five completion flows pass, including total conservation and same-allocation linkage. Repeated/concurrent request tests and broader inventory rules remain team work. |
| P03 | Empty/unchecked exceptions pass; checking then sending succeeds with correct stored state. |
| P04 | Six access decisions pass across two verified non-staff roles. No unauthorized write observed in these decisions; cross-object/cross-role coverage is limited to the selected scope. |
| P05 | Both keyboard main flows pass and the chosen image issue is removed by both tools. Serious/critical axe-impact barriers remain; retain high remediation priority and explicit human triage. |
| P06 | Passive workflow observation completes; role enforcement, CSRF rejection and session HttpOnly corroborated. Local HTTP, explicit SameSite omission and frontend header gaps are contextual deployment findings, not production certification. |
| P07 | Five unique frontend advisories and one backend package match reviewed. Development paths, the declarative-router exclusion and patched native MariaDB/PostgreSQL context are documented. Unproven reachability and missing primary advisory confirmation remain explicit. |
| P08 | Normal background completion passes. Load, failure injection and recovery remain Member 2's work; no result is inferred from ordinary completion. |
| J01 | All thirteen selected case results verify scoped cleanup. An orphan from the interrupted run was removed by exact name. Three deliberate demonstration datasets remain separate from test fixtures. |
| J02 | Report/evidence/AI records prepared and privacy/link checks run. Human review, actual effort, individual viva understanding and missing teammate material remain outstanding. |

Member 3 exit criterion 1 is met by all ten specified flows' latest passing results; criterion
2 by six passing access decisions; criterion 3 by paired scans, the verified fix, both
keyboard submissions and no new rule groups. This is a consolidated result from a full
11/13 run and an affected 6/6 correction run, with no retries or hidden skips. The reports
retain the failed runs. Remaining major accessibility barriers and missing team gates
prevent an unrestricted production release recommendation.

Measured monitoring contribution for this observed work period:

- Specified/automated/executed/latest-passing workflow flows: 10/10/10/10.
- Unique executable Member 3 cases: 13; latest passing: 13. Six access decisions share these
  cases. Both roles and zero remaining owned records are verified in every selected result.
- Functional requirements FR01-FR10 have linked passing checks: 10/10 within the defined
  scope. This is not coverage of all InvenTree requirements or all input combinations.
- Accessibility rule/screen groups: 21 before, 20 after; one resolved, zero new. These are
  deduplicated tool groups rather than human-confirmed defect lifecycle records.
- Passive security: 226 distinct workflow messages, 232 relevant alert instances in 11
  groups; queue zero; active/spider scans absent. Alerts are triaged before defect counting.
- Defect density, Pareto totals and reopen rate remain undefined pending the team's agreed
  denominator and human-confirmed defect lifecycle. Human effort remains to be entered.

Control actions actually taken: establish a source baseline; isolate accounts/data; correct
numeric/menu/switch interactions; prepare real sessions; bound passive scope after an
interrupted expensive scan; reduce export page size after timeouts; preserve/redact private
values with provenance; remove the interrupted scenario. These are one dated progress record,
not invented progress across earlier weeks.
