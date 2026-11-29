# Final team submission preparation

## Closing update, 29 November at 19:38 PKT

Partner PRs 10 and 11 are merged in main `41baed1e2`. The user published the
reviewed integration in PR 15, baseline-defect commit `0e8457a63`. Actual run
46268597231 caught the expected null-part AttributeError: 50 passed, one failed,
12 subtests passed. After switching the same repository to public, requiring the
SQE gate and obtaining Ahmad's approval, the supplied screenshot shows required
failed checks still blocking merge. The fix is now published as `3ba34ef0c`; its
new CI run is active and not yet a passing-after result. Public API snapshots are
saved under `sqe/evidence/ci/pr15-public-observation-01/`.

The selected hand CFG is now shipment readiness, not the larger allocation
validator. Shayan's revised original photograph is retained and visually reviewed:
15 nodes, 19 edges, complexity 6 with explicit raises entering the catch handler.
The actual Sonar function value remains pending.

The current 38-page PDF draft embeds the corrected hand drawing, both real
workflow outcomes, before/after Lighthouse captures and supplied Sonar screenshots.
All pages were rendered and visually reviewed; link validation finds no missing
paths. Original CI screenshots from chat still need local image files for embedding.
Sonar configuration/passing-after CI, human effort/registration confirmation,
human-written GitHub defects and final PDF/committed ZIP remain pending. A public
issues API read returned no non-PR issues at this observation; local findings are
not misrepresented as filed GitHub defects.

## Accepted local verification, 29 November at 18:12 PKT

`team-final-03` passed **33/33 in one run, no retries**. The final audit confirms all
30 distinct flow IDs, all non-staff actors, zero owned scenario records, matching
backend startup source and unchanged critical inputs during execution. The partial
quantity overwrite is fixed and covered by this full run. Unit/API/mutation, source
scope and remaining account-dependent limitations remain as documented below.

The report is assembled with full use-case and survivor appendices. Final PDF review,
the user-controlled Git/account demonstration, actual effort/issue records and final
committed-source ZIP remain the closing steps. No test command is still running;
Docker/Vite remain available. Preserve the external integration overlay before any
stash/switch/pull. Do not mistake prior timeline entries for the latest run status.

## Latest regression update, approximately 17:45 PKT

`team-final-02` completed 32/33 with all 33 role and cleanup records valid. The partial
allocation case exposed an actual quantity overwrite. `quantity-replacement-01`
confirmed that atomic input replacement alone could still save four after entering
two; `quantity-fix-02` passes after guarding repeated same-item stock notifications.
Fresh `team-final-03` is running with the corrected frontend and captured source hashes.
The new form also passes TypeScript/Biome checks. Failed results stay unchanged.

The user confirms GitHub Secrets/Rules settings pages are available. Sonar URL and
actual account configuration remain pending. The original assignment explicitly
requires comparison with SonarQube, so manual/AST complexity is not relabelled as that
missing tool measurement. CI now prepares authenticated raw metric/gate exports;
these are not executed evidence until the real configuration and workflow run exist.

## Current integration status, 29 November at approximately 14:10 PKT

This update supersedes the initial audit's execution gaps below; original failures
and source provenance remain documented rather than overwritten.

- Verified: final M1 pytest run 51 passed plus 12 subtests; scoped raw statement
  coverage 136/137 and branch coverage 55/56, with one narrow unreachable-path defense.
- Verified: custom mutation inventory initial 37/62 detected, full final 55/62;
  three subsequent targeted survivor kills, separately reported. Cosmic Ray 8.9.0
  independently kills all 13 preselected comparison mutants in its declared scope.
- Verified: all ten latest M1 browser cases across development/correction runs;
  original reviewer UI failure preserved and permission visibility guard corrected.
- Verified: fresh current-source M2 API run 90 passed, seven disclosed offline-only
  skips, zero failures/errors; 92 cleanup receipts all zero.
- Verified: frontend TypeScript, Biome lint and normalized formatter comparison;
  Python Ruff lint/format. Local CI YAML audit passes 16 checks. No claim of actual
  GitHub execution or enforced merge protection follows from that audit.
- Running: fresh integrated 33-case browser acceptance `team-final-02`; persistent
  logs are private under `.runtime`. `team-final-01` stopped before final reports
  and is explicitly incomplete. Do not count it as an accepted run or delete
  residual data without exact ownership evidence.
- Prepared: 26-page report draft, full use-case appendix, actual finding register,
  source/risk crosswalk, corrected legacy unsupported claims and a reviewable
  integration overlay outside the repository (`../submission-handoff/review-01`).
- Pending local work: finish combined acceptance, reconcile its results, regenerate
  and review final PDF, prepare final overlay/ZIP and validate archive contents.
- Pending human/account actions: review source and hand CFG; merge/commit/push with
  preserved partner authorship; Sonar URL/key/org/token and CI analysis configuration;
  actual GitHub gate run, required-check enforcement and blocked/fix PR evidence;
  real GitHub issue lifecycle URLs; honest actual effort; examiner repository access.

The original plan supplied by the user is byte-identical to the work division guide.
It supplies no numeric actual effort record. No invented hours or weekly history
are substituted. Performance targets remain missed, and residual accessibility
findings remain open. A final assessment can report those failures honestly.

Prepared on 29 November 2026, Asia/Karachi. This is an integration checklist, not a claim
that all team work has passed. The user reports that Members 1 and 2 have opened pull
requests. Their origin references are now available for read-only inspection. The working
checkout remains the Member 3 branch; no merge has been performed by the assistant.

Confirmed team: Muhammad Shayan Tariq (24I-3024), Member 3; Mahrukh Masroor (24I-0778),
Member 1; Ahmad Jamal (24I-3006), Member 2. Section: BS SE - 5A. Deadline: 29 November
2026 at 22:00 Asia/Karachi. Filename stem: `Project_24I-3024_24I-0778_24I-3006_5A`.
See `submission-details.json` for the user-confirmed metadata.

Current origin heads inspected:

- main: `7f6680caf787f1e1a0e65a9a5b4497aec132ab62`.
- M1: `8d1718ae71c4d3e8999513bb1458065db74342f7`.
- M2: `41b0c4e66d5c32510cb1e48869d81b206f1f4b6e`.

Initial audit: M1's quality gate suppresses coverage/mutation failures using `|| true`,
uses echo-only API/browser integration stubs and does not include Sonar in the aggregate
gate. M1 report numbers need raw execution artifacts or CI links before acceptance.
M1's completion use case documents only one alternative flow, and its browser tests live
outside the shared runner's `sqe/tests` discovery root. The source-mapped CFG also needs
checking against the actual baseline function rather than the simplified example.
The user has contacted M1 about the artifacts and gate corrections.

Update, 29 November: five owner-supplied Sonar screenshots are preserved with hashes in
`../evidence/member1/sonar-screenshots-20261129/`. They substantiate an automatic scan of
main revision prefix `7f6680ca`, a passed Sonar way gate, visible issue/duplication counts,
and two unexplained warnings. The dashboard explicitly reports coverage unavailable.
See the evidence README for exact observations and limitations. Coverage, mutation,
browser execution and enforced CI evidence remain outstanding; do not treat the
screenshots as confirmation of the narrative numerical claims in those areas.

M2 supplies detailed raw API, browser, recovery and four-run performance evidence. Its
reported final browser run passes ten cases; all four recorded k6 p95 targets are missed,
and one five-user run also misses the unexpected-failure target. Preserve those outcomes
as findings; do not rewrite thresholds after seeing them or label them as passes.

## Immediate integration order

1. Fetch the current origin references; inspect both PRs, their changed files and checks.
2. Confirm which exact commits and versions each member tested. Retain their raw reports.
3. Review overlapping changes to fixtures, settings, dependencies and business logic.
4. Resolve conflicts and failures; the user performs Git merges, commits and pushes.
5. Run the integrated tests against the final source and retain fresh results with a unique label.
6. Consolidate the report, validate links and inspect every PDF page.
7. Package the final repository including `.git`, with private runtime data and installed
   dependencies excluded, then inspect the ZIP contents before submission.

A PR being open or a test file existing is not passing execution evidence. Pending access
to a report is not proof that the other member has not completed it.

## Material needed from each member

Both members: PR URL, branch/head commit, owned area, two distinct use-case specifications,
all flow tests, commands, tool/environment versions, raw reports, findings/limitations,
actual human effort and AI-use record. Report sections should point to real files in the
repository. Screenshots supplement machine-readable results; they do not replace runnable tests.

Member 1 additionally supplies:

- Source mapping and defined server-side business-logic coverage scope.
- SonarQube metrics and interpretation, plus CFG and hand/tool complexity comparison.
- Statement/branch coverage, complete critical-module MCC and MC/DC pairs with test links.
- Initial/final mutation results, two custom operators, analysis of at least fifteen
  surviving mutants and the corrections for killable mutants.
- CI configuration, justified gates, failing-before/passing-after PR evidence and a PR
  actually blocked by the pipeline. A red check with an available merge button alone does
  not establish an enforced gate.
- Human-reviewed defect records/lifecycle, triage, Pareto inputs and root-cause integration.

Member 2 additionally supplies:

- Accurate OpenAPI specification, generator and generated EP/three-point BVA inputs actually
  consumed by API tests, including regeneration after two changed constraints.
- API/integration results for inputs, decisions, state transitions, repeated requests,
  rejection and saved shared-record outcomes.
- k6 target limits, one-user and at-least-five-user workloads, two runs each, at least
  sixty seconds measured at target workload, p95/throughput/unexpected-failure results.
- Controlled failure/recovery evidence: saved state after failure, restored dependency,
  successful retry and absence of duplicate effects.

## Current report draft

An explicitly labelled 17-page integration draft and editable HTML were generated under
`output/report-review/` using the user-confirmed identity details and the inspected branch
heads. The latest version is identified by private `.runtime/latest-team-report.json`.
All seventeen PDF pages were rendered and visually inspected. Its 37 evidence paths were
verified against the referenced Git objects; no known local account/API-key values were
found in the HTML. The PDF includes accessibility tags and a linked contents page.

This is not the final submission: M1 artifacts/gate corrections, the missing M1 alternative,
use-case/discovery integration, final merged execution, real human effort and final packaging
remain pending. Do not rename a draft as the final PDF without completing the review.

## Assignment coverage audit

| Area | Required final evidence | Current local review state |
| --- | --- | --- |
| System and scope | Upstream/MIT/baseline, registration, two connected workflows, eight or more requirements with three per workflow, four rules and two roles | M3 basis documents ten requirements/four rules/two roles; registration confirmation still needed |
| Static analysis and complexity | Sonar metrics, CFG and hand-calculated comparison | Awaiting M1 branch/evidence inspection |
| Plan and estimates | Scope/strategy/roles/environment/data/schedule/criteria; three-point estimates versus actual human effort | M3 contributions available; consolidate team plan and real effort |
| Risks and exit criteria | Eight product/two project risks, 5x5 matrix, three measurable criteria with two tied to highest risks | M3 register available; reconcile final team targets and actuals |
| Unit testing | Server business logic statement/branch coverage, uncovered-code defence, MCC/MC/DC | Awaiting M1 branch/evidence inspection |
| APIs and integration | EP/BVA/decisions/transitions/repetition and saved-state checks | Awaiting M2 branch/evidence inspection |
| Data generation | Spec-driven generator, consumed outputs and two constraint-change demonstrations | Awaiting M2 branch/evidence inspection |
| Use cases | Two per member; each main plus at least two alternatives and two exceptions; distinct goals | M3 two/five flows each available; inspect the other four use cases |
| Browser automation | Every specified flow, visible outcomes and persisted postconditions; combined HTML/JSON reports | M3 latest consolidated 13/13 case results; no combined team execution yet |
| Mutation and CI | Scores/operators/survivors, justified enforced gates, fix PR and blocked PR | Awaiting current M1 results; previous CI failures are not assumed fixed |
| Accessibility | Task/rejection/correction/keyboard, both screens Lighthouse and full axe, one verified fix, overlap counted once | M3 reports and image-alt fix available; review regression impact of final changes |
| Defensive security | Routes/matrix/access decisions/passive workflow traffic/two corroborated controls/audit versions | M3 six decisions, passive export and audits available; retain contextual limitations |
| Performance and recovery | Comparable four load runs and verified failure/retry state | Awaiting M2 branch/evidence inspection |
| Defect management | Severity/priority/lifecycle/triage, two major RCA analyses with 5 Whys/fishbone, Pareto | M3 source analyses available; integrate real team defect lifecycle and counts |
| Monitoring and completion | Observed progress/control actions/GQM, tested/not tested, residual risk, release/hold and target-versus-actual | M3 contribution available; reconcile team results without inventing prior weekly reports |
| AI and viva | All members' prompts/disclosure/checks, own commits, selected test rerun and live rule/spec change | M3 record available; human review/effort and other records need confirmation |
| Submission package | One PDF and matching repository ZIP including `.git`; required roll-number/section filenames; public GitHub link | Names/roll numbers/section/deadline and final merged source still needed |

## Final report structure

1. Cover with course, project, section, three names/roll numbers, ownership and repository URL.
2. Executive conclusion and explicit release/hold status.
3. System, licence, upstream baseline, final tested revision, workflows and shared records.
4. Requirements, rules, roles and justified test basis/configuration.
5. Test plan, schedule, estimates/actuals, entry/exit/suspension/resumption criteria.
6. Product/project risk register, 5x5 matrix and risk-driven test depth.
7. Static analysis, CFG/complexity, unit coverage, MCC and MC/DC.
8. OpenAPI, generated inputs, API/integration findings and specification-change demonstration.
9. All six use-case specifications, all flow mappings and combined browser results.
10. Accessibility/task/keyboard results, chosen improvement and paired reports.
11. Security inventory/matrix/controls/passive scan/dependency audit and contextual triage.
12. Performance targets, four comparable runs and controlled recovery results.
13. Mutation analysis, CI gates, fix and blocked-PR evidence.
14. Defects, severity/priority/lifecycle, two root-cause analyses and Pareto interpretation.
15. Traceability, monitoring/GQM, deviations/open defects and residual risk per risk.
16. Completion decision with actual versus target for each of the three release criteria.
17. Contributions and AI-use records, versions, reproduction commands and evidence index.

## Final integrity and packaging checks

- Keep the original baseline, individual authorship and `.git` history; do not rewrite history
  to reduce the upstream contributor count.
- Preserve failed runs and before/after evidence. Label redacted derivatives and retain
  unedited originals privately; never change test outcomes to make them appear passing.
- Distinguish recorded M3 results from a fresh integrated team run. The existing
  `summarize-browser.mjs` validates the thirteen M3 cases; it is not a final six-use-case
  team acceptance gate without adaptation.
- The assignment asks for a public GitHub link. Confirm examiner access and comply with
  that requirement or obtain explicit instructor approval for an alternative.
- Exclude `.runtime`, accounts, sessions, tokens, raw private proxy history, `node_modules`,
  virtual environments and installed/generated build caches from the public submission.
- Final filenames: `Project_RollNumber1_RollNumber2_RollNumber3_Section.pdf` and matching `.zip`.
- Verify evidence links and inspect every PDF page; inspect the ZIP and verify its `.git`
  history and scripts are present. Do not call a partial draft a final report.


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
