# Failed anonymous reads of the PR analysis

The public main-branch export worked, but requests specifying PR 15 did not supply
the required PR measures. HTTP statuses/responses are retained in their original
records. Null entries are unavailable, not zero; the export is not used as current
PR metric or coverage proof. The successful authenticated CI job and public GitHub
run/job snapshots separately establish the actual Sonar quality-gate success.
