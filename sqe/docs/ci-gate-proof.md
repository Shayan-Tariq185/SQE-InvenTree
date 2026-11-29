# Genuine failing-before, passing-after and blocked-merge evidence

Prepared files are not execution evidence. This procedure is for the user after the
local final run finishes and the reviewed partner PRs/integration overlay are ready.
The assistant performs no Git mutation or external PR action.

The null-part validator defect was genuinely reproduced in `m1-corrected-03` before
the local fix. The same unchanged regression test passes in `m1-final-07`. The two
prepared patches allow a real CI fix PR to show that sequence, with an enforced
merge block, instead of relying on a document claiming that it happened.

## First publish the checks while retaining the baseline defect

Follow `final-git-and-submission-handoff.md` through the reviewed overlay copy, but
before its final commit. Review these files outside the repository:

- `../submission-handoff/gate-proof-01/retain-baseline-nullpart.patch`
- `../submission-handoff/gate-proof-01/fix-nullpart.patch`

The first restores the original baseline nullable-part code; it changes no tests or
thresholds. If the reviewed main already contains a newer fix, label this explicitly
as a controlled reintroduction/gate challenge, not a newly discovered main defect.

After source review, the user runs:

```powershell
git apply --check ../submission-handoff/gate-proof-01/retain-baseline-nullpart.patch
git apply ../submission-handoff/gate-proof-01/retain-baseline-nullpart.patch
git add --pathspec-from-file=../submission-handoff/final-ready-01/stage-paths.nul --pathspec-file-nul
git diff --cached --check
git diff --cached --stat
git commit -m "Add team verification exposing baseline allocation validation defect"
git push origin member3/browser-accessibility-security
```

Manually open/review the integration PR targeting main. The real unit job should
expose the nullable-part failure and the aggregate gate should fail. Preserve the
actual job log, commit SHA and run URL. Do not merge this failing stage.

## Enforce and observe the merge block

Once the real `Required SQE gate` check has appeared, configure the active main-branch
rule to require PRs and that check. Ensure enforcement applies to the merging actor;
administrator bypass must not invalidate the demonstration. Save the rule. If the
private-repository plan prevents enforcement, record that real restriction rather
than claiming protection from a red check alone.

Capture the actual PR merge box showing the merge blocked by the failing required
check, plus the active rule/check configuration. Record the real PR URL. A local
YAML audit, disabled merge button for another reason, or skipped deployment job is
not substituted for this evidence.

## Apply the already verified fix without weakening tests

After recording that real failure/block, the user runs:

```powershell
git apply --check ../submission-handoff/gate-proof-01/fix-nullpart.patch
git apply ../submission-handoff/gate-proof-01/fix-nullpart.patch
git add src/backend/InvenTree/order/models.py
git diff --cached
git commit -m "Reject stock allocation to a sales line without a part"
git push origin member3/browser-accessibility-security
```

Configure the actual Sonar project/token/organization as described in
`team-ci-integration.md`. Keep the regression tests, raw coverage defense and mutation
threshold unchanged. Preserve real passing unit/API/browser/mutation/Sonar gate run
URLs and artifacts. Resolve any genuine failure; do not suppress it to obtain green.
The Sonar artifact exporter is prepared to retain actual measures and statuses.

Only after human review and the genuine required checks pass should the user merge.
The main-branch gated ephemeral deployment job can then supply its real execution
receipt. Reconcile source hashes, final commit and report links. Until the actual
failure/block/pass/deployment artifacts exist, those requirements remain unverified.
