#!/usr/bin/env bash
# tools/mutation/run_tests.sh
# Minimal test runner for mutation testing.
# Runs only M1 unit tests (fast; avoids full Django test suite).
# Exit code: 0 = all pass (mutant survived), non-zero = at least one failure (mutant killed).

set -uo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$REPO_ROOT/src/backend/InvenTree"

python manage.py test tests.team.m1.unit \
  --noinput \
  --verbosity 0 \
  2>/dev/null

exit $?
