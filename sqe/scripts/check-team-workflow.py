"""Local configuration audit; this does not claim GitHub executed or enforced anything."""

import hashlib
import json
from pathlib import Path

import yaml

root = Path('/home/inventree')
file = root / '.github/workflows/quality-gate.yml'
text = file.read_text()
workflow = yaml.load(text, Loader=yaml.BaseLoader)
jobs = workflow['jobs']
checks = {
    'pull_request_main': 'main' in workflow['on']['pull_request']['branches'],
    'all_real_jobs_present': set(jobs)
    == {'verification', 'sonar', 'gate', 'deploy-demo'},
    'no_failure_suppression': '|| true' not in text and 'continue-on-error' not in text,
    'unit_execution': 'node sqe/scripts/run-member1-unit.mjs' in text,
    'scoped_coverage_gate': 'node sqe/scripts/summarize-member1-coverage.mjs' in text,
    'mutation_execution_and_gate': 'node sqe/scripts/run-member1-mutation.mjs final'
    in text
    and '--review' in text,
    'api_execution': 'node sqe/scripts/run-member2-api.mjs' in text,
    'browser_execution': 'node scripts/run-browser.mjs' in text,
    'browser_completeness_audit': 'node scripts/verify-team-browser.mjs' in text,
    'sonar_waits_for_real_gate': '-Dsonar.qualitygate.wait=true' in text,
    'sonar_token_required': 'test -n "$SONAR_TOKEN"' in text,
    'aggregate_requires_sonar_and_verification': set(jobs['gate']['needs'])
    == {'verification', 'sonar'},
    'aggregate_runs_on_failure': jobs['gate']['if'] == 'always()',
    'aggregate_checks_success': 'test "$SONAR_RESULT" = success' in text
    and 'test "$VERIFICATION_RESULT" = success' in text,
    'actual_deployment_requires_gate': jobs['deploy-demo']['needs'] == 'gate'
    and 'node sqe/scripts/verify-deployment.mjs' in text,
    'failure_artifacts_preserved': any(
        step.get('if') == 'always()'
        and step.get('uses', '').startswith('actions/upload-artifact@')
        for step in jobs['verification']['steps']
    ),
}
report = {
    'kind': 'Local YAML/configuration audit only',
    'checks': checks,
    'passed': all(checks.values()),
    'sourceSha256': hashlib.sha256(text.encode()).hexdigest(),
    'githubExecutionVerified': False,
    'branchProtectionVerified': False,
}
print(json.dumps(report, indent=2))
raise SystemExit(0 if report['passed'] else 1)
