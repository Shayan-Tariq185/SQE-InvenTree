# Sonar dashboard screenshots supplied by Member 1

Received from the user on 29 November 2026 as five WhatsApp JPEG attachments. Originals
were copied byte-for-byte; SHA-256 hashes and lengths are recorded in `manifest.json`.
These are owner-supplied dashboard observations, not an independently repeated scan.
The two 10.43.44 attachments display the same issue view; do not count them twice.

## Visible observations

- Project breadcrumb: Mahrukh Masroor / SQE-InvenTree; private project; branch `main`.
- Summary revision `7f6680ca` matches the prefix of the inspected main revision
  `7f6680caf787f1e1a0e65a9a5b4497aec132ab62`, before partner integration.
- Last analysis says "1 day ago". An exact analysis timestamp/ID is not shown.
- Quality gate "Sonar way": Passed. Two analysis warnings are visible but not expanded.
- 246k lines of code; security 58 open issues, rating E; reliability 196, rating E;
  maintainability 167, rating A; accepted issues 0; duplication 6.0% on 355k lines.
- Coverage explicitly says it is not available with Automatic analysis and requests
  CI-based analysis. This is unavailable coverage, not zero coverage or passing coverage.
- Separate cropped panel: deprecated security-hotspot metric 0; dependency risks 26,
  rating C. Counts have not been reconciled with the separate dependency audit.
- Issue examples flag a MySQL password in `codecov.yml:24`, prototype pollution and open
  redirect in `sqe/scripts/local-relay.mjs:16`, and Django command inheritance in three
  management command files. These are scanner findings pending source/context triage.

## Interpretation and limitations

Issue categories can overlap; do not sum 58 + 196 + 167 as unique defects. A green gate
does not establish that all existing code is clean or that the assignment's CI gates
block merges. The screenshot does not expose gate conditions or warning details.
The repository-wide automatic scan includes files outside the selected order/stock
business-logic scope and does not prove that M1's supplied scanner configuration ran.
There is no function-level complexity, coverage report, mutation output, browser output,
analysis URL, exact service version, or blocked-PR evidence in these attachments.

The local relay source is loopback-bound, accepts only HTTP localhost/127.0.0.1 on ports
5173/8000, and forwards to fixed 127.0.0.1. These constraints must be considered before
classifying the reported relay issues as exploitable application vulnerabilities.
No finding is marked fixed or false positive from screenshots alone.

Preserve these observations in the final report with their scope and limitations. Raw
analysis exports and warning details remain desirable; other execution artifacts remain
required independently of these Sonar screenshots.
