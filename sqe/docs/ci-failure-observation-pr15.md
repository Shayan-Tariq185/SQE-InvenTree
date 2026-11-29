# Observed failing-before CI: PR 15

User supplied run URL:
https://github.com/Shayan-Tariq185/SQE-InvenTree/actions/runs/46268597231

PR: https://github.com/Shayan-Tariq185/SQE-InvenTree/pull/15

Commit inspected locally: `0e8457a63` (publish verification while retaining the
original baseline null-part defect). The private remote page could not be fetched
directly by the assistant; observations below are transcribed from user-supplied
GitHub screenshots, not represented as downloaded raw logs.

The screenshot of the expanded "Unit tests and complete scoped coverage gate"
step shows:

- `SourceDecisions.test_line_without_part_rejected` fails.
- `order/models.py:3314` calls
  `self.line.part.get_descendants(include_self=True)`.
- `AttributeError: 'NoneType' object has no attribute 'get_descendants'`.
- pytest: one failed, 50 passed, three warnings, 12 subtests passed in 86.66s.
- Process exited with code 1.
- Earlier setup, shared tooling and application startup steps passed.
- Subsequent mutation/API/browser steps and Sonar were skipped after failure.
- The aggregate `Required SQE gate` failed in the supplied run summary.

This matches the real locally reproduced nullable-part defect and its unchanged
regression test. It is not an infrastructure failure. The warnings are separate
from the failure and must not be cited as its cause.

Subsequent user-supplied screenshots show the private-repository rule was initially
"Not enforced". The user changed the same repository to public. A later rule
screenshot selects `Required SQE gate` from GitHub Actions. The final PR screenshot
shows Ahmad (`ahmad12721`) approved, "Changes approved" with one approving reviewer
with write access, failed push and pull_request SQE gate checks each labelled
"Required", and a disabled merge button with "Merging is blocked due to failing
merge requirements". This supports the actual CI-blocked PR claim independently
of the earlier missing-review block. These are screenshot observations, not a claim
of separately authenticated API verification of all rule settings.

After this blocked-before evidence, the already locally verified null-part guard
was restored without modifying the tests. Still required: preserve the original
screenshots/downloadable logs and retain the actual passing fix CI/Sonar run.
