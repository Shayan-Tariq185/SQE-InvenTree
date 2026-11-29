# Final human Git and submission handoff

Do not execute these steps while the final browser run or report-render driver is
active. The assistant has not merged, committed, pushed, rewritten history or filed
external issues. Partner source was read from fetched objects and materialized locally.

## Preserve the local integration first

The assistant has already prepared `final-ready-01` after the accepted 33-case run
and the 31-page report layout review: 389 files, 44,247,761 bytes. Do not rerun the
command below with that existing label. If more integration files change, create a
fresh handoff from the repository root and replace the label throughout these steps:

```powershell
node sqe/scripts/prepare-integration-handoff.mjs final-ready-02
```

Read the resulting `../submission-handoff/final-ready-01/manifest.json` and inspect
the overlay. It contains local integration changes relative to HEAD plus the two
inspected partner trees. It excludes dependencies, private runtime data and Git
internals, and checks for known account secrets. The script performs no Git mutation.
If a partner pushed newer work, compare it before applying this overlay; do not
overwrite newer edits blindly. Keep the report PDF separately outside the checkout.

The user then preserves the working tree before changing branches:

```powershell
git status --short
git diff --check
git stash push --include-untracked -m "Preserve reviewed SQE integration before team merges"
```

Ignored `.runtime` accounts/dependencies are not part of this stash. The external
overlay is also outside the Git checkout. Do not delete either backup.

## Review and merge the partner PRs

Review PRs [10](https://github.com/Shayan-Tariq185/SQE-InvenTree/pull/10) and
[11](https://github.com/Shayan-Tariq185/SQE-InvenTree/pull/11) on GitHub, their source
diffs and genuine checks. Their role mapping has not been independently verified.
The user decides when the PRs are suitable to merge. Failed checks remain evidence;
do not describe an ignored failure as a passed gate. Preserve each partner's commits.

Once the reviewed partner PRs are merged remotely:

```powershell
git switch main
git pull --ff-only origin main
git switch member3/browser-accessibility-security
git merge main
```

If any command reports conflicts or divergence, stop that sequence and inspect the
actual state. Do not use reset/force-push as a routine solution. The assistant can
edit conflict content, but the user performs Git operations.

## Apply reviewed integration changes and commit

From the repository root, after comparing any newer partner edits:

```powershell
$integrationOverlay = Resolve-Path '../submission-handoff/final-ready-01/overlay'
Get-ChildItem -LiteralPath $integrationOverlay -Force | ForEach-Object {
    Copy-Item -LiteralPath $_.FullName -Destination (Get-Location) -Recurse -Force
}
git status --short
git diff --check
git diff --stat
```

Review the source, findings, raw results, privacy and AI record before staging. Add
only the paths listed in the reviewed manifest; avoid blanket staging of runtime or
generated output. Commit this as Shayan's integration/verification work, retaining
Mahrukh's and Ahmad's original commits. The user can then push the existing Member 3
branch and manually open/review the final integration PR. AGENTS.md requires human
review before a PR. Never pop the old stash blindly over the merged/overlaid tree.

After that review, these stage exactly the manifest's paths rather than private runtime:

For the required real fix-PR/blocked-merge demonstration, use the two-stage commits
in `ci-gate-proof.md` instead of the single-commit example below. The already prepared
patches retain the real baseline null-part defect first, then apply the verified fix;
no failing or passing CI result is claimed until the actual run exists.

```powershell
git add --pathspec-from-file=../submission-handoff/final-ready-01/stage-paths.nul --pathspec-file-nul
git diff --cached --check
git diff --cached --stat
git commit -m "Complete team SQE integration and verified assessment evidence"
git push origin member3/browser-accessibility-security
```

Read the staged diff before committing; a generated path list is not a substitute
for human review. These are instructions for the user, not commands run by the assistant.

## Real account and CI evidence

Follow `team-ci-integration.md`: configure the actual Sonar project and token in
GitHub Secrets, disable conflicting automatic analysis, run the real workflow,
enforce the required aggregate check and preserve actual blocked/fix PR evidence.
A local passing YAML audit does not do this. Never paste credentials into chat.
Human-written defect issues and truthful effort records remain human responsibilities.

After any merge or source change, compare critical source hashes with the accepted
browser run; rerun affected verification if they differ. A working-source test run
does not automatically prove a different final commit. Record the actual final SHA.

## Report and archive

Review the hand CFG and calculations, all PDF pages, evidence links, names/rolls,
residual findings and unverified requirements. The assignment asks for a public
repository link or an explicitly instructor-approved access alternative. Keep that
separate from merely creating a private repository URL.

Generate a fresh archive only after the final source/report status is reconciled:

```powershell
node sqe/scripts/package-team-submission.mjs final-package-01
```

The archive includes `.git`, source, tests and public evidence; excludes dependencies,
private `.runtime` data and report drafts; lists all entries; decompresses every member
without writing extracted files; and records a SHA-256 checksum. Its receipt explicitly
records uncommitted source if present rather than pretending it is a merged revision.
Submit the separately reviewed PDF and matching ZIP using the required filename stem.
