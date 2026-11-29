# Member 3 AI use record

## Session starting 21 November 2026

Tool: Codex assistant. Purpose: inspect the assignment and repository, help implement and
debug Member 3's browser, accessibility and defensive security contribution, and explain it
for the viva. User prompt: the full Member 3 request in this conversation, including the
requirement to read both project briefs, run the real application first, collect genuine
evidence, and leave Git commands to the user. Retain/export this conversation with the
submission's private working records to preserve the exact prompt and follow-up prompts.

The assistant read both PDFs through pypdf, read repository instructions, inspected Docker,
frontend and Playwright configuration, checked branch/commit using read-only Git commands,
and inspected allocation/completion source. It substantially drafted the team harness,
fixtures, browser cases, assessment scripts and documentation, and implemented the three-file
image alternative-text change. It executed the local application, browser checks, scans,
audits, formatting and type checks through the recorded tools. This is substantial AI
assistance, not spelling-only assistance. No result is attributed to human review until
Member 3 performs it.

## Assisted decisions, verification and corrections

| Assisted work | Evidence/review used | Corrections and limits |
| --- | --- | --- |
| Derive use cases and assertions | Assignment, live workflows, baseline serializer/model/worker source | Completion acceptance can be asynchronous; stock splitting requires checking all related rows |
| Build isolated local environment | Upstream Docker recipe and locked requirements, live container/package inventory | Move writable data outside read-only source; retain failures instead of hiding setup problems |
| Shared browser harness | Actual operator/reviewer sessions, unique seed IDs, recorded cleanup results | Replace unstable form-login preparation with normal allauth session setup; no mocks or administrator workflow actor |
| Input and keyboard automation | Actual accessibility snapshots and recorded normal input events | Correct menu/switch names and numeric interaction; keep submitted-quantity and persisted-state assertions |
| Accessibility screen change | Before/after Lighthouse and full axe reports, TypeScript and Biome | Add alt to both wrapper contracts; keep remaining violations and manual checks explicit |
| Security assessment | Normal allowed/denied actions, cookie attributes, runtime settings, passive proxy history | Separate localhost HTTP/debug observations from production claims; narrow scan scope after expensive Vite-module scanning |
| Audit triage | Raw Yarn/pip-audit output, exact runtime package and native-client versions, primary advisories where available | Deduplicate repeated paths; disclose missing primary advisory confirmation and unproven reachability |
| Report and monitoring | Raw execution outputs and source hashes | Do not invent human effort, historical weekly updates, teammate results or GitHub lifecycle records |

The exact conversation remains the authoritative full prompt/tool history. The retained
[prompt record](docs/ai-prompts.md) transcribes the substantive user requests with readable
line breaks. Member 3 should retain/export the original conversation privately for any
assessment request for exact formatting and intermediate prompts.

Member 3 review required before submission: read all generated code and prose, rerun the
documented commands, verify report links and assertions, explain each test in their own words,
and record corrections here. AI assistance does not substitute for individual understanding.

Human review status: not yet supplied. Human effort, final authorship declarations, any
independent rerun and viva rehearsal must be recorded by Member 3 rather than attributed
to them by the assistant. No external publication or Git action has been performed.

The evidence preflight found generated synthetic passwords in three old interrupted-run
Playwright error-context snapshots. The assistant preserved unedited originals under ignored
`.runtime/evidence-originals`, produced explicitly marked public redactions and recorded
before/after hashes in `evidence/checks/credential-redaction-01.json`. Test statuses, errors
and measured outcomes were not changed. The repeated privacy/link preflight passed.

## Member 2 session, 27 November 2026

Codex traced the pinned backend and authored the M2 Step 1 endpoint inventory,
OpenAPI audit, JSON companion contract and synthetic evidence runner. It compared
the Git trees, captured the live schema, and executed the recorded HTTP and
database checks using the team's existing fixture, Compose stack and local roles.
See the [M2 audit](docs/member2/openapi-audit.md) and [retained prompt](docs/ai-prompts.md#member-2-m2-step-1).
The exact conversation remains the authoritative tool and prompt history and should
be retained privately. This was substantial AI assistance. Human review and an
independent rerun have yet to be recorded. Changes were left local for review.

## Member 2 Steps 2 and 3

Codex audited the preserved Step 1 schema and HTTP transcripts, implemented the
deterministic OpenAPI generator, created the simulated spec comparison, and
authored and executed the parametrized API/integration suite. It diagnosed a
test harness field error and preserved the unsuccessful run. This is substantial
AI assistance. The complete conversation is the authoritative prompt and tool
history. See the [retained prompt](docs/ai-prompts.md#member-2-m2-steps-2-and-3)
and [verification and reproduction record](docs/member2/run-m2-steps23.md).
Human review and an independent rerun have yet to be recorded.

## Member 2 final regression and Steps 4 and 5

Codex reused the contract-generated suite and team fixture utilities, traced
the pinned allocation transaction, and authored the k6 runner and the isolated
rollback and retry check. Codex ran the tests and checked the evidence, case IDs,
persisted state and cleanup. See the [rerun instructions](docs/member2/run-m2-steps45.md)
and [coverage matrix](docs/member2/m2-coverage.md#final-regression-performance-and-recovery).
This is substantial AI assistance. Human review and an independent rerun have
yet to be recorded. The complete conversation remains the authoritative prompt
and tool history.

## Member 2 browser cases and final evidence audit

Codex compared the documented team browser goals, authored two M2 edit-path
use cases and their Playwright tests using the shared fixtures, and reconstructed
k6 timing, metrics and failure denominators from the raw points. The flow map,
checklist and retained execution evidence identify the delivered work and limits.
See the [M2 checklist](docs/member2/m2-checklist.md) and
[use cases](docs/member2/browser-use-cases.md). This was substantial AI assistance.
Human review and confirmation of overlap with undocumented M1 goals remain open.

Resume audit on 28 November: Codex preserved the interrupted browser attempts,
confirmed combined discovery (23 cases, including all ten M2 IDs), diagnosed
session state and the filtered allocation-table request with sanitized browser
evidence, and completed the fresh ten-flow M2 run. All ten passed with verified
operator role, persisted postconditions and zero-remaining cleanup. Earlier M2
failures and unresolved ownership of twelve other inventory records remain
preserved. The shared scenario snapshot now returns shipment reference and link;
one existing M3 allocation test passed against that shared utility. The rubric
wording, k6 comparison and remaining owner/M1 questions are documented in the
[final review packet](docs/member2/m2-final-review.md). Human review and an
independent rerun remain open.

The latest targeted setup diagnosis and final browser-run request is preserved
in the [retained prompt](docs/ai-prompts.md#member-2-targeted-setup-diagnosis-and-final-browser-run).

## Team integration assistance, 29 November 2026

Shayan authorized completion of missing Member 1 verification while Mahrukh was away,
then instructed the assistant to continue. AI inspected M1's fetched source, preserved
owner-supplied Sonar screenshots, ran the submitted tests, corrected asynchronous unit
assumptions and loose assertions, added actual-source Boolean/coverage tests, and fixed
the confirmed null-part validator crash. Raw failed and passing runs are retained.
AI also prepared an in-memory AST mutation harness, two distinct supporting browser
use cases using shared fixtures, source-decision documentation and report integration.
Execution/CI status must be read from the integration checklist and actual artifacts.
These new runs and fixes are not attributed to Mahrukh's personal execution. Students
must review the source, confirm actual effort/authorship, rerun relevant checks and be
able to explain the source behavior. No Git mutations or external messages were sent.

Further verification ran Cosmic Ray 8.9.0 in an isolated copied source tree, exported
its real session/results and verified source restoration. Final pytest passed 51
tests plus 12 subtests; a fresh API run passed 90 with seven disclosed offline skips.
AI replaced unsupported example defect IDs with explicit unverified-status wording,
prepared a semantic identifier crosswalk and assembled the full use-case appendix.
The current-period Pareto view classifies existing local finding themes; it does not
invent human GitHub triage, weekly history or closed/reopened issue statistics.
An interrupted combined browser run is preserved as incomplete, and a fresh run is
recorded separately. A read-only Git-object-based integration overlay preserves
partner provenance without executing Git mutations. Final acceptance and report
status must be checked in the actual latest receipts, not inferred from this record.

Later integration found a real partial-allocation quantity overwrite: a full run
passed 32/33; an atomic-input-only reproduction still saved four after entering two.
The assistant added a component-local selected-stock ref so repeated same-ID loading
notifications do not reapply defaults, and the targeted regression saved two. Full
`team-final-03` remains a separate execution. No failed result was overwritten.
Further work prepared authenticated Sonar API exports and reviewable baseline/fix
patches for the user to demonstrate real CI blocking. These preparations are not
claimed as executed GitHub evidence. A defined eight-function source denominator
supports a narrowly scoped discovered-defect density; GitHub lifecycle and human
effort remain unverified. Original raw reports were excluded from automatic formatting;
only legacy narrative/inactive scaffold whitespace was normalized, with emitted-code
equality checked for the inactive TypeScript files. Active acceptance source was not
changed by that formatting step. The user retains all Git and external PR actions.
# Report integration update, 29 November 2026

Shayan used Codex to help select the smaller shipment-readiness business-rule CFG,
generate a labelled reference, and review his hand drawing. Shayan supplied the
original photograph and a revised photograph correcting three labels. Both original
JPEGs are retained without digital editing. The selected explicit-raise graph has
15 nodes, 19 edges and complexity 6; no Sonar agreement is invented.

Codex also extracted two original screenshots from accepted Playwright attachment
data and captured four retained Lighthouse HTML reports for the report appendix.
These are formatting/presentation derivatives, not new test executions. Original
JSON/HTML outputs and hashes are retained. Public GitHub API snapshots corroborate
the published PR and review/run status. Supplied CI screenshots are transcribed
with provenance while their original local image files remain pending.

Codex corrected a Sonar export context bug: feature-branch push reads omitted the branch parameter after a successful scan. Four explicit simulated-service regression cases checked 60 request contexts, including a NONE-gate rejection. Fake response data stayed in ignored .runtime; the public receipt is labelled a unit test. Duplicate feature-push workflow triggers were removed while retaining every-main-PR and main-push gates. The corrected remote workflow result remains separate from prior passing CI.


### 29 November final evidence and report assistance
At the owner's explicit request, AI appended technical reproduction, evidence, risk
and triage details to existing human-created issues #16-18, preserving original
bodies and disclosing assistance. AI retrieved genuine CI artifacts using existing
authentication held only in memory, executed the official LGPL SonarPython analyzer
against exact extracted source, generated source-based fishbone analysis figures,
and reconciled retrospective human estimates and the final report. These actions
are not attributed as partners' manual execution. No Git mutation or new issue/PR
was performed by the assistant. Raw outcomes and failed histories remain intact.
