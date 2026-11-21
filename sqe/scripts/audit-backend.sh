#!/bin/bash
set -eu

# Install the auditor in an isolated temporary environment, never into the application.
test ! -e /evidence/pip-audit.json
python -m venv /tmp/sqe-auditor
/tmp/sqe-auditor/bin/python -m pip install pip-audit==2.10.1 > /evidence/auditor-install.txt 2>&1
/tmp/sqe-auditor/bin/pip-audit --version > /evidence/auditor-version.txt
/tmp/sqe-auditor/bin/python -m pip freeze > /evidence/auditor-packages.txt
date -u +%FT%TZ > /evidence/started-utc.txt
exec /tmp/sqe-auditor/bin/pip-audit --disable-pip --no-deps \
  -r /repo/src/backend/requirements.txt \
  -r /repo/contrib/container/requirements.txt \
  --format json --output /evidence/pip-audit.json
