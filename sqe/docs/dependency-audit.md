# Dependency audit results

The frontend audit executed on 21 November 2026 using Yarn 1.22.22 after a successful
`--frozen-lockfile` install. The raw advisory output, stderr, command, timestamps and exit
code are preserved in [the audit evidence](../evidence/dependencies/frontend-yarn-audit.stdout.txt)
and [metadata](../evidence/dependencies/frontend-yarn-audit.metadata.json). Exit code 12 is
the audit's moderate/high severity bitmask; it is not a clean audit result.

Yarn reported 875 dependencies and nine advisory occurrences: eight moderate and one high.
Deduplicating by advisory ID gives five distinct advisories across four package/version pairs.
The [full package tree](../evidence/dependencies/frontend-packages.stdout.txt) records versions
checked, including dependencies without findings. [Tool versions and SHA-256 hashes](../evidence/setup/tool-versions-v2.stdout.txt)
identify the exact input lockfile. Yarn's summary labels all dependencies as non-dev; scope
classification below instead uses the actual dependency paths and frontend package manifest.

## Triage

These are verified dependency-version matches. No exploit was attempted. Reachability is
assessed separately from the advisory's package severity. All rows relate to risk P07.

| ID | Component and version | Advisory severity | Root cause and possible impact | Scope assessment and recommended action |
| --- | --- | --- | --- | --- |
| DEP01 | react-router 6.30.6 through react-router-dom | Moderate | Untrusted navigation paths may redirect outside the application; upstream's earlier fix was incomplete | Runtime dependency, relevant to FR01/FR06 navigation. Specific vulnerable input path in these workflows is unverified. Review untrusted navigation values and evaluate upstream's fix in >=7.18.0 with compatibility tests; do not blindly replace this major version. [Maintainer advisory](https://github.com/remix-run/react-router/security/advisories/GHSA-wrjc-x8rr-h8h6) |
| DEP02 | react-router 6.30.6 | Moderate | SSR error hydration can instantiate an unexpected constructor under specific application conditions | The selected frontend uses BrowserRouter in `DesktopAppView.tsx` and createRoot in `main.tsx`. Inference: the SSR/hydration condition does not apply to this declarative SPA. Retain the dependency match but classify this workflow exposure as not applicable, subject to human review. [Maintainer advisory](https://github.com/remix-run/react-router/security/advisories/GHSA-337j-9hxr-rhxg) |
| DEP03 | glob 13.0.6 via Lingui CLI and nyc paths | Moderate | A cancelled filesystem traversal can continue consuming resources | Build/test tooling; no selected browser/API request path shown to supply patterns. Update compatible tooling/resolutions toward patched >=14.0.2 and rerun builds. Three dependency paths count as one advisory. [Maintainer advisory](https://github.com/isaacs/node-glob/security/advisories/GHSA-3g3m-2fjr-6pw4) |
| DEP04 | minimatch 10.2.6 via glob paths | Moderate | Pattern preprocessing can amplify work and exhaust CPU/memory under particular optimization settings | Build/test dependency path; runtime workflow exposure unverified. Update compatible parents toward patched >=11.0.1 and bound untrusted patterns where used. Three paths count as one advisory. [Maintainer advisory](https://github.com/isaacs/minimatch/security/advisories/GHSA-g3hv-75wg-m249) |
| DEP05 | zod 3.25.76 via Codecov's Vite bundler plugin | High | Oversized constrained collections can accumulate validation errors and exhaust memory | Development/build plugin path, not shown reachable from the selected Django endpoints. Audit recommends >=4.6.6; evaluate a compatible parent-plugin update. The attempted maintainer advisory URL returned 404; primary source confirmation and workflow reachability remain open. [Audit advisory reference](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) |

Priority: review DEP01 as a runtime dependency, and DEP05 because of its high package severity;
then schedule compatible tooling updates for DEP03/DEP04. DEP02 illustrates why alerts need
context: an affected installed version alone does not demonstrate a vulnerable application
configuration. None of these records is a confirmed exploited workflow defect.

## Backend audit

pip-audit 2.10.1 checked 177 entries from the hash-locked backend and container requirement
files. [Raw results](../evidence/dependencies/backend/pip-audit.json) and
[execution metadata](../evidence/dependencies/backend-audit.metadata.json) retain the finding
and nonzero exit code. The auditor ran in its own disposable virtual environment, so it did
not upgrade the application. [Its exact tool dependencies](../evidence/dependencies/backend/auditor-packages.txt)
are retained as well.

[Comparison with the running container](../evidence/dependencies/checked-versus-running.json)
shows zero version mismatches: all 177 audited entries match installed versions. The only
additional installed package is pip 26.2.2, which is outside this application-lockfile audit.
The [complete runtime inventory](../evidence/dependencies/runtime-python-packages.stdout.txt)
records all 178 packages.

**DEP06: MariaDB connector version match requiring contextual review.** The audit reports
PYSEC-2026-217 / CVE-2026-44172 against Python `mariadb==1.1.14`, with no Python fix version
listed. Its returned description concerns specific native-client versions and says 3.4.9 is
patched. [The installed connector probe](../evidence/dependencies/mariadb-client-version.stdout.txt)
reports Python connector 1.1.14 and native client **3.4.9**. The live deployment uses PostgreSQL,
as corroborated by [runtime configuration](../evidence/security/runtime-configuration.stdout.txt).

Triage: retain the raw match, but it is not a demonstrated vulnerable Sales Orders path in
this deployment. Native version and database selection reduce local applicability; the
Python-to-native advisory mapping should be reviewed before calling it a confirmed defect.
The attempted GHSA URL returned 404, so primary advisory confirmation remains open. Root
cause of the alert is an affected Python package match without a corresponding Python fix
version; the described native SQL-escaping condition was not exercised. Local impact is
unverified and appears inapplicable to the configured PostgreSQL workflow. Recommendation:
verify the advisory mapping and preserve a patched native connector if deploying MariaDB.
Risk P07; requirements FR02/FR06 and the dependency-audit requirement. No exploit was run.
