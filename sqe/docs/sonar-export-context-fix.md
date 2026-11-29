# Sonar export context correction

PR run 46273425914 attempt 2 passed verification, Sonar scanning and the required
gate at fix revision 3ba34ef0c. The separate feature-branch push run 46273420601
attempt 2 passed verification and the scanner's quality-gate wait, but its evidence
export failed: all HTTP responses succeeded while default-context gate status was
NONE and all requested measures were unavailable. These distinct results remain
recorded; the failed export is not described as a failed business regression.

Root cause: the exporter supplied PR context for pull requests, but supplied no
branch parameter for a feature-branch push. Its subsequent reads could therefore
target the default context rather than the branch the scanner had just analysed.

Correction: pass the explicit branch (SONAR_EXPORT_BRANCH, otherwise
GITHUB_REF_NAME) to measures, gate, file-tree and issue requests. PR context takes
precedence and excludes the branch parameter. The gate still fails for NONE or any
non-OK result; no coverage/mutation/Sonar threshold or failure condition is waived.

A regression test runs the actual exporter against an explicitly simulated HTTP
service for feature push, main push and PR, plus a NONE-gate negative case. All
60 request contexts and the expected exits passed. Simulated responses stay in
ignored .runtime; only the labelled unit-test receipt is public. This is not an
additional real Sonar scan or a claim that the corrected remote run already passed.

The workflow now runs on every PR targeting main and on pushes to main. Duplicate
feature-branch push runs are removed; the main deployment remains gated. This
retains the assignment's every-PR checks and avoids two copies of each gate on
the same proposed change. The corrected workflow includes the exporter regression.

Severity: Medium assurance/reporting defect. Risk J02. Impact: successful scanning
could be followed by unusable exports and an appropriately failed aggregate gate.
Prevention: explicitly record analysis context and test both branch and PR requests.
