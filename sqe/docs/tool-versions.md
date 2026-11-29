# Recorded tools and runtime provenance

Versions below are observations from this execution, rather than recommendations for an
arbitrary future installation. Lockfiles and image digests provide the reproducibility basis.

| Component | Observed version |
| --- | --- |
| Node / npm | 26.13.1 / 11.20.0 |
| Yarn | 1.22.22 |
| Playwright | 1.62.1 |
| Chromium | 151.0.7922.34 |
| @axe-core/playwright / axe-core | 4.11.0 / 4.11.4 |
| Lighthouse | 13.0.1 |
| Biome | 1.9.4, repository/pre-commit pin |
| Docker Engine / Compose | 29.9.3 / 5.7.0 |
| Python / Django | 3.14.10 / 5.2.19 |
| PostgreSQL | 17.12 |
| OWASP ZAP | 2.17.0; Passive Scanner 0.6.0; passive scanner rules 79.0.0; 62 installed passive rules |
| pip-audit | 2.10.1, disposable auditor environment |

[The tool package/lock hash capture](../evidence/setup/tool-versions-v2.stdout.txt) and
[running versions, add-ons and image digests](../evidence/setup/runtime-versions-final.stdout.txt)
are the primary evidence. Individual Lighthouse/axe reports also identify their versions.
The exact backend auditor environment and application package inventories are linked from
[the dependency assessment](dependency-audit.md).

The actual running backend image ID begins `9f7e10310c45`; the subsequently rebuilt local
`sqe-inventree:baseline` tag points to an image beginning `90b70d217d5b`. The capture records
both complete IDs. A tag is not proof of which image was tested. Source is bind-mounted
read-only, and the runtime package comparison confirms all 177 audited lock entries match
the running container. The browser source hashes and baseline identify the tested app code.

Observed image references:

- Python build base: `python:3.14.10-slim-trixie@sha256:3cabfd7d7aaf394e6040e79fa1eec6ca1c52b74ed9188650472695d9a9326999`.
- PostgreSQL: `postgres@sha256:b60e90042aa6b8dbecd58e224b3e36114dbf8ad754465264c2476ad58a86e45c`.
- ZAP: `ghcr.io/zaproxy/zaproxy@sha256:30b1344efc23bcb7568c56e61a12b907c6e8072b43a49f86318c3f9b9e56f2a2`.

The Compose PostgreSQL tag and initial ZAP download command are convenient setup defaults;
future pulls can change. For an exact image reproduction, use the captured digest. The
backend recipe retains the upstream locked Python requirements; native system packages
also depend on the recorded base image/build context and should be reviewed on rebuild.

## Additional integration tooling, 29 November 2026

- coverage.py 7.13.4; parameterized 0.9.0, installed separately under
  `/sqe-data/team-test-deps`.
- Cosmic Ray 8.9.0; pytest 9.2.0; pytest-django 4.14.0 under
  `/sqe-data/team-standard-tools`; executed versions are recorded in the named-tool receipt.
- Ruff 0.15.12 under `/sqe-data/team-lint-deps`, matching repository configuration.
- Codespell 2.4.2 in the same isolated directory, matching the repository hook.
- Biome 1.9.4, matching the repository hook, isolated under ignored
  `sqe/.runtime/format-tools`; the integration check compares normalized LF formatter
  output without rewriting Windows source bytes.

These are test/verification tools, not changes to production runtime dependencies.
