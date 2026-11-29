# Retrospective weekly progress reviews

Written 29 November 2026 from dated retained execution evidence and the work-division
plan. These are retrospective reviews, not backdated contemporaneous reports or
invented weekly meetings. The plan column refers to assigned scope, not unsupported
historical promises about exact completion dates. No hourly distribution is inferred.

| Review period | Assigned plan / expected evidence | Observed progress | Deviation and control action |
| --- | --- | --- | --- |
| Week ending 22 November | M3 shared fixtures, two workflow cases, keyboard/accessibility, security and audit evidence | M3 reports dated 21 November retain execution, corrections, accessibility comparison, passive ZAP and controls/audits | Preserve 11/13 original and 6/6 correction history; use the explicitly consolidated 13 latest unique cases, never relabel a failed full run as clean |
| Week ending 29 November | M2 API/generated data/recovery/performance; M1 static/unit/mutation/CI; combine all member cases and report | M2 dated 28 November evidence records 90 API passes and seven explained skips, ten browser passes, recovery and four load runs. On 29 November integration reproduces M1 failures, fixes null-part and partial-quantity defects, passes 51 unit tests and the full 33-case browser run, executes mutation and actual fix-PR CI | Original M1 claims and CI stubs were not accepted as evidence. Run real checks, retain failures, distinguish analysis scopes, correct the exporter context, and collect actual blocked/passing PR artifacts. Performance targets still fail; retain HOLD recommendation |

## GQM at the current review

- Goal: protect selected workflow behaviour. Question: are declared requirements
  linked to executable checks? Metric: all ten original FR01-FR10 rows have mapped
  executable cases in `traceability.md` (10/10 mapping coverage), including eight
  workflow-functional requirements and two cross-cutting role/keyboard requirements.
  This is mapping coverage, not universal API-input, path or line coverage. The
  accepted complete browser run has 33/33 passing cases; actual CI independently
  audits the same declared flow inventory.
- Goal: monitor reproduced defects. Metric: one reproduced backend model defect in
  the predeclared 220-line eight-function scope = 4.55 discovered defects/KLOC. This
  includes the fixed defect and does not mix UI findings into a backend denominator.
- Goal: track human triage. Three genuine issues now exist: #16, #17 and #18, all
  open at observation. #18 is fixed/verified on the branch, awaiting permitted merge.
  Their API histories are retained. No reopen events are observed; the conventional
  reopened/closed rate is undefined while the closed denominator is zero. Do not
  report an invented closed/reopened history or silently use a different denominator.
- Goal: compare effort with estimates. Shayan reports retrospective hands-on
  estimates 25/15/15 hours (55 total), with AI/tool execution separate. M3's five
  original PERT estimates total 24.66 recurring hours before rounding (approximately
  24.67); Shayan's 25 hours also includes integration, so a direct productivity
  variance is not defensible. M1's original proposed 104.17-hour plan overlaps shared
  areas and its unverified 105-hour actual column is withdrawn. M2's separate
  three-point breakdown and per-area actual allocation were not supplied.

Evidence: `team-human-confirmations.json`, `traceability.md`,
`evidence/checks/scoped-density-01.stdout.txt`, the dated M3/M2/M1 reports, and the
original/updated human issue API records. Proposed Pareto categories still describe
17 local finding themes; they are not inflated into 17 filed GitHub tickets.
