"""Verify artifact immutability exclusions without excluding secret scanning."""

import json
import re
from pathlib import Path

import yaml

config = yaml.safe_load(
    Path('/home/inventree/.pre-commit-config.yaml').read_text(encoding='utf-8')
)
hooks = {hook['id']: hook for repo in config['repos'] for hook in repo['hooks']}
artifacts = ['sqe/evidence/example/report.html', 'evidence/example/report.json']
authored = ['sqe/scripts/scenario.py', 'src/backend/InvenTree/order/models.py']
formatters = [
    'trailing-whitespace',
    'end-of-file-fixer',
    'mixed-line-ending',
    'ruff-format',
    'ruff-check',
    'djlint-django',
    'codespell',
]


def excluded(hook, file):
    """Apply the global and hook-local exclusion expressions."""
    return any(
        pattern and re.search(pattern, file)
        for pattern in [config.get('exclude', ''), hook.get('exclude', '')]
    )


checks = {
    'generated_artifacts_preserved': all(
        excluded(hooks[name], file) for name in formatters for file in artifacts
    ),
    'authored_source_still_checked': all(
        not excluded(hooks[name], file) for name in formatters for file in authored
    ),
    'secret_scanner_still_covers_artifacts': all(
        not excluded(hooks['gitleaks'], file) for file in artifacts
    ),
}
report = {
    'kind': 'Local pre-commit configuration audit; not a GitHub or secret-scan run',
    'checks': checks,
    'passed': all(checks.values()),
}
print(json.dumps(report, indent=2))
raise SystemExit(0 if report['passed'] else 1)
