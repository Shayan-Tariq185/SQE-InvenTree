# Public GitHub API observations

These JSON responses were read from the public GitHub REST API on 29 November
2026 after the user changed repository visibility. They are raw API data saved by
PowerShell ConvertTo-Json (UTF-8); they are not screenshots or a replacement for
downloadable test artifacts. No authentication token was used and no remote
mutation was performed.

- `repository.json`: public repository metadata.
- `pull-request.json`: PR 15 metadata and the current fix head.
- `reviews.json`: actual PR review records.
- `failing-run-jobs.json`: jobs and step statuses for run 46268597231.
- `fix-run-jobs.json`: snapshot of run 46273425914 while verification was in
  progress at application startup; not a final success or failure result.

Endpoints are under `https://api.github.com/repos/Shayan-Tariq185/SQE-InvenTree`:
`/pulls/15`, `/pulls/15/reviews`, `/actions/runs/46268597231/jobs`, and
`/actions/runs/46273425914/jobs` respectively.

The supplied merge-box screenshot separately shows approval satisfied, failed
required checks and merging blocked. The original screenshot files need saving
locally; do not recreate their appearance as fabricated evidence.
