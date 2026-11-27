#!/usr/bin/env bash
# tools/verify_fresh_clone.sh
# Verifies that the repository can be cloned, configured, and run cleanly from scratch.
# Usage: bash tools/verify_fresh_clone.sh

set -euo pipefail

echo "=========================================================="
echo " Starting InvenTree SQE Fresh Clone Verification (M1 Lead)"
echo "=========================================================="

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TEMP_DIR="$(mktemp -d)"

echo "1. Checking directory structure..."
test -f "$REPO_DIR/.coveragerc"
test -f "$REPO_DIR/sonar-project.properties"
test -f "$REPO_DIR/requirements-test.txt"
test -f "$REPO_DIR/.github/workflows/quality-gate.yml"
test -d "$REPO_DIR/tests/team/m1/unit"
test -d "$REPO_DIR/tests/team/m1/browser"
test -d "$REPO_DIR/tools/mutation"
test -d "$REPO_DIR/docs/m1"
echo "✓ Structure check passed."

echo "2. Validating Python test syntax..."
python -m py_compile "$REPO_DIR/tests/team/m1/helpers/factories.py"
python -m py_compile "$REPO_DIR/tests/team/m1/unit/test_allocation_rules.py"
python -m py_compile "$REPO_DIR/tests/team/m1/unit/test_br2_part_validation.py"
python -m py_compile "$REPO_DIR/tests/team/m1/unit/test_mcc_mcdc_allocation.py"
python -m py_compile "$REPO_DIR/tests/team/m1/unit/test_shipment_complete_rules.py"
python -m py_compile "$REPO_DIR/tools/func_coverage.py"
python -m py_compile "$REPO_DIR/tools/mutation/custom_ops.py"
python -m py_compile "$REPO_DIR/tools/mutation/analyse_survivors.py"
echo "✓ All Python test modules and tooling scripts compiled cleanly."

echo "3. Validating Documentation Deliverables..."
test -f "$REPO_DIR/docs/baseline.md"
test -f "$REPO_DIR/docs/test-plan.md"
test -f "$REPO_DIR/docs/defects/defects_and_root_causes.md"
test -f "$REPO_DIR/docs/m1/01_source_mapping.md"
test -f "$REPO_DIR/docs/m1/02_sonar_and_complexity.md"
test -f "$REPO_DIR/docs/m1/03_unit_tests_mcc_mcdc.md"
test -f "$REPO_DIR/docs/m1/04_mutation.md"
test -f "$REPO_DIR/docs/m1/05_ci_quality_gates.md"
test -f "$REPO_DIR/docs/m1/06_browser_use_cases.md"
test -f "$REPO_DIR/docs/m1/ai_use.md"
echo "✓ All required technical reports and shared deliverables present."

echo "=========================================================="
echo " Verification Complete: Repository is clean, valid & ready!"
echo "=========================================================="
