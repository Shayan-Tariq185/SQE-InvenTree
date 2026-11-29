# Historical Sonar main-branch metrics

Anonymous read-only API export from the supplied public project URL. The retained
analysis record identifies revision `7f6680caf787f1e1a0e65a9a5b4497aec132ab62`,
27 November 2026 at 18:40:29 UTC. These are the whole-repository automatic-analysis
results, not the newer scoped fix PR analysis or imported coverage measurements.

Classic API metrics: complexity 27,450; cognitive complexity 18,527; duplication
6.0%; code smells 196; bugs 154; vulnerabilities 58; noncomment source lines
246,274; estimated technical debt 2,150 minutes (35 h 50 min). Maintainability
rating 1 = A; reliability/security rating 5 = E. Coverage was absent, not zero.
Do not combine these classic issue categories with the screenshot's distinct
software-quality categories (167 maintainability and 196 reliability issues).

The quality-gate response is OK and explicitly references new-code conditions.
This does not establish zero overall issues, or overall coverage compliance.

The request named `complex-function-issues.json` attempted a rule filter, but its
returned issues include unrelated rule IDs and pages. It is not accepted as a
function-complexity measurement or a correctly restricted function issue list.
File complexity is also not a function metric. Exact function-level Sonar/manual
comparison remains unavailable. Original responses remain unedited.
