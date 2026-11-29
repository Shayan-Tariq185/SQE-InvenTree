# Observed monitoring and honest effort status

## GQM record

GQM means Goal–Question–Metric: state what quality outcome matters, ask a measurable
question, then use a defined count rather than a general claim that testing is good.

| Goal | Question | Metric and recorded result | Interpretation/control action |
| --- | --- | --- | --- |
| Preserve inventory integrity | Do valid writes save exact totals and rejected writes preserve state? | Final pytest 51 passed plus 12 subtests; fresh API 90 passed, seven offline-only skips; complete browser run separately audited | Keep exact state assertions, real sessions and independent fixture cleanup; never count skips as live passes |
| Protect authorized operations | Can reviewer writes change a valid shipment? | Six historical role decisions, plus corrected M1 forged PATCH denial with unchanged state | Isolate permissions using valid business preconditions and CSRF; hide unusable checking actions |
| Improve accessible task operation | Did the chosen fix remove the same barrier in both tools? | Combined rule/screen groups 21 before, 20 after; image-alt removed once; both keyboard main flows passed | Preserve both tools and deduplicate overlap; remaining serious barriers stay open |
| Strengthen assertions | Does improved testing detect injected faults? | Full custom inventory 37/62 initially, 55/62 finally; separate three-survivor retest kills all three; scoped Cosmic Ray 13/13 | Keep separate scopes, reviewed fault-induced exceptions and residual survivors; do not invent a fresh full score |
| Meet performance limits | Are p95 and unexpected-failure targets met? | All four p95 limits missed; one five-VU run also misses error limit | Retain targets/results, investigate environment/operation bottleneck and retest before a production release claim |

## Dated evidence checkpoints

| Recorded period/checkpoint | Available observation | Evidence |
| --- | --- | --- |
| 21 November 2026 | M3 13 latest passing cases across explicit full/correction runs; paired accessibility and passive security evidence | evidence/verification/member3-final/summary.json and linked source reports |
| 28 November 2026 | M2 ten browser passes with non-staff/cleanup audit; 90 API passes and seven disclosed skips; four load runs retained | evidence/browser/m2-ui-final-01; evidence/member2/m2-final-01 |
| 29 November 2026 | M1 rescue/integration: failing original tests, null-part fix, 51 final pytest passes, actual coverage and mutation execution; fresh API regression | evidence/member1/m1-final-07; m1-mutation-*; m1-cosmic-01; member2/team-api-final-01 |

These are artifact-backed checkpoints spanning two recorded weekly periods. They are
not a reconstruction of unobserved weekly meetings, issue creation/closure history,
staff hours or task completion percentages. The final combined browser outcome is
read from its own execution-status/results/team-audit files after it finishes.

The current-period Pareto denominator is seventeen documented local finding themes
in `observed-findings-register.json`, each counted once across screens. Analytical
categories require human triage. This does not supply missing real GitHub issue
lifecycle data. Project-wide defect density and GitHub reopen rate remain undefined.

A reproducible local backend measure uses the predeclared eight-function unit scope:
one reproduced production-code model defect (INT-M1-01) divided by 220 physical source
lines = **4.55 discovered defects/KLOC**. Definitions/decorators count; blank/comment-only
lines and function docstrings do not. `measure-scoped-density.py` records every counted
line and both source hashes; raw output is `evidence/checks/scoped-density-01.stdout.txt`.
This includes the locally fixed defect over the observed work period. It is not open
defect density, all-project density, a count of tool alerts, or an estimate of unknown
defects. The denominator is small and deliberately selected; human review is pending.

## Effort

PERT estimates already recorded in `risks-and-plan.md` are planning estimates.
Shayan did not supply actual hands-on hours and said to use the plan for estimates.
The supplied plan is byte-identical to the existing division guide and has no actual
hour record. Therefore actual hours remain “not recorded”; assistant runtime and
test elapsed time are not substituted. Each student may add an honest retrospective
estimate, clearly labelled as such with its basis, after personal review.

M1's original `docs/test-plan.md` contains an uncorroborated "Actual Hours" column
totalling 105.0. It is retained with a prominent review notice, not adopted as a
measured team effort record. The supplied work-division guide does not substantiate it.

Shayan authorized AI-assisted completion of missing M1 verification and assembly.
Original partner implementation commits retain their original authors; integration
fixes/runs must be credited to the person who actually performed and reviewed them.


## Final evidence reconciliation — 29 November 2026

The actual CI artifact from PR #15 records a complete reviewed mutation result of
58/62 (93.55%; 34 assertion kills, 24 reviewed fault-induced exceptions, four
survivors), a 33-case browser pass and actual Sonar PR metrics/gate responses.
The official LGPL SonarPython 4.20.0.16410 function analyzer was executed on
check_can_complete(): complexity 6, agreeing with the 15-node/19-edge hand CFG.
See `evidence/member1/sonar-function-lgpl-01/README.md` for exact reproduction.
These supplement earlier local results rather than rewriting them.

Shayan supplied retrospective hands-on estimates 25/15/15 hours (55 total) and
confirmed class registration. Per-area actuals and original registration timing
remain unverified. Three human-created GitHub issues #16-18 now have authorized,
AI-disclosed reproduction/evidence/risk/triage updates. #16/#17 remain open; #18
is fixed and verified on the branch, open pending actual merge. Two source-based
fishbone figures complement the two major findings' five-Whys analyses.

The new PR run 46281149573 at head 06a087aec is distinct from the completed
passing run 46273425914; never substitute its pending state with an old pass.
