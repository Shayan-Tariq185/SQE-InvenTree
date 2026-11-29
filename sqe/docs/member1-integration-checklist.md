# Member 1 completion during team integration

Authorized by Shayan on 29 November 2026 after Mahrukh supplied her Sonar screenshots.
Original submitted files retain Mahrukh's source provenance. New fixes, runs and report
assembly are AI-assisted integration work reviewed by Shayan; do not attribute new
execution to Mahrukh. No Git mutation is performed by the assistant.

- [x] Preserve supplied Sonar screenshots and record observed metrics/limitations.
- [x] Materialize original M1 source from commit 8d1718ae71c4d3e8999513bb1458065db74342f7.
- [x] Start isolated application services; install coverage 7.13.4 / parameterized 0.9.0
  into `/sqe-data/team-test-deps`, without changing application dependencies.
- [x] Attempt original test execution and retain log: `m1-submitted-01`. First setup
  failure: missing optional `django_slowtests` runner. Follow-up uses Django's standard
  DiscoverRunner explicitly, without changing application code.
- [x] Run submitted tests to completion: `m1-discoverrunner-02`, 30 run / 29 pass /
  1 failed; preserve full log and raw coverage XML/JSON/HTML.
- [x] Expanded run `m1-corrected-03`: 39 run / 38 pass / 1 error, exposing an actual
  missing-part AttributeError. Its receipt's legacy "as submitted" scope string refers
  to the original runner template; this run includes integration additions and fixes.
  Original submitted results are only `m1-discoverrunner-02`. Raw outcomes are unchanged.
- [x] Correct fixture/model assumptions and assert exact persisted shipment state.
- [x] Fix confirmed null-part validator crash; `m1-nullpart-fix-04` passes 44/44 tests.
  Across eight selected functions, raw statement coverage is 135/137 (98.54%) and raw
  branch coverage is 54/56 (96.43%). Six functions reach 100% statement/branch coverage.
  Remaining paths: unreachable false truth value of a required StockItem descriptor,
  and the defensive missing-stock skip during bulk completion. No exclusions applied.
  Full raw reports and exact input hashes are retained. This is not a 100% overall claim.
- [x] Final unit run `m1-final-07`: pytest 51 passed, 12 subtests passed, three warnings;
  raw scoped coverage 136/137 statements and 55/56 branches. The one defensive path
  retains a source-bound explanation; raw measurements are not relabelled 100%.
- [x] Actual-source decision inventory, manual complexity and MCC/MC/DC mappings.
- [x] Shayan supplied and corrected a hand CFG for the smaller shipment readiness
  function. Revised photo `sqe/evidence/cfg/hand-drawn-02/original.jpeg` was reviewed:
  15 labelled nodes, 19 edges, complexity 6 under the explicit-raise convention.
  The real Sonar function comparison remains pending; this is a changed function
  choice, not the earlier allocation-validator complexity 15.
- [x] Custom mutation: complete inventory 62, initial 37 detected, final 55 detected;
  targeted retest subsequently kills three of seven survivors. Preserve separate runs.
- [x] Named tool Cosmic Ray 8.9.0: all 13 preselected in-scope comparison mutants killed;
  pre/post pytest baselines and restored source bytes verified. Separate denominator.
- [x] Repair browser specifications/shared fixtures; all ten latest M1 cases pass
  across the full development run and targeted correction. Historical failure retained.
- [x] Replace CI placeholders/bypasses with real commands, fail-closed aggregate,
  artifact uploads and an ephemeral deployment smoke job. Local configuration only;
  actual GitHub execution/enforcement is still pending.
- [ ] Human configures Sonar account/token, required GitHub checks and PR demonstrations
  where account access is needed. Never include tokens in evidence or chat.
- [x] Fresh `team-api-final-01`: 90 passed, seven disclosed offline-only skips,
  zero failures/errors; all 92 recorded scenario cleanups zero.
- [x] Final 33-case browser regression: `team-final-03` passed all 33 with no retries,
  all 30 flow IDs present once, non-staff actors, zero owned records and unchanged
  source/runtime proof. This includes the genuine partial-allocation form fix.
  `team-final-02` passed 32/33, with all roles
  and cleanup verified. `team-final-01` interrupted and retained as incomplete.
  Git merges and final revision remain user actions.
- [ ] Reconcile report, human effort/AI disclosure, PDF review and repository ZIP.

Keep failed targets visible. This checklist records progress, not guaranteed marks or
an assertion that every requirement is already fulfilled.
