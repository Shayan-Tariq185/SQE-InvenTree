"""Verify discovery, the M2 flow inventory, and cleanup in Playwright's report."""

import argparse
import base64
import json
import re
from pathlib import Path

IDS = {f'UC-M2-0{uc}-{flow}' for uc in (1, 2) for flow in ('M', 'A1', 'A2', 'E1', 'E2')}


def read_attachment(result, name):
    attachment = next((item for item in result.get('attachments', []) if item['name'] == name), None)
    if not attachment:
        return None
    if 'body' in attachment:
        return json.loads(base64.b64decode(attachment['body']))
    return json.loads(Path(attachment['path']).read_text())


def specs(suites):
    for suite in suites:
        yield from suite.get('specs', ())
        yield from specs(suite.get('suites', ()))


def audit(directory, listing):
    combined = listing.read_text()
    listed = re.findall(r'› (UC-M2-\d+-[AEM]\d*):', combined)
    assert len(listed) == len(IDS) and set(listed) == IDS
    report = json.loads((directory / 'results.json').read_text())
    execution = json.loads((directory / 'execution-status.json').read_text())
    cases = []
    for spec in specs(report['suites']):
        suite_id = spec['title'].split(':', 1)[0]
        assert suite_id in IDS, spec['title']
        test, = spec['tests']
        result, = test['results']
        identity = read_attachment(result, 'verified-test-role')
        fixture = read_attachment(result, 'synthetic-record-ids')
        cleanup = read_attachment(result, 'cleanup-result')
        cases.append({'id': suite_id, 'title': spec['title'], 'file': spec['file'],
                      'status': result['status'], 'scenario': fixture['name'] if fixture else None,
                      'operator_verified': bool(identity and identity['role'] == 'operator'
                                                and not identity['is_staff'] and not identity['is_superuser']),
                      'cleanup_verified': bool(fixture and cleanup and cleanup['name'] == fixture['name']
                                               and cleanup['remaining'] == 0)})
    assert len(cases) == len(IDS) and {c['id'] for c in cases} == IDS
    assert len({c['scenario'] for c in cases if c['scenario']}) == sum(c['scenario'] is not None for c in cases)
    return {'combined_discovery_count': int(re.search(r'Total: (\d+) tests', combined)[1]),
            'combined_discovery_m2': len(listed), 'combined_suite_executed': False,
            'execution': execution, 'stats': report['stats'], 'cases': cases}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run', type=Path)
    parser.add_argument('discovery', type=Path)
    args = parser.parse_args()
    audit_result = audit(args.run, args.discovery)
    print(json.dumps(audit_result, indent=2))
    ok = (audit_result['execution']['exitCode'] == 0
          and all(c['status'] == 'passed' and c['operator_verified'] and c['cleanup_verified']
                  for c in audit_result['cases']))
    raise SystemExit(not ok)
