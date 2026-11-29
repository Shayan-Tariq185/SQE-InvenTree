#!/usr/bin/env bash
# tools/mutation/run_mutation.sh
# Run the full mutation testing pipeline: baseline → mutations → custom ops → report
# Usage: bash tools/mutation/run_mutation.sh [--min-score <0-100>]
#
# Outputs:
#   docs/m1/evidence/mutation/initial_report.txt
#   docs/m1/evidence/mutation/initial_report.html
#   docs/m1/evidence/mutation/custom_results.json
#   docs/m1/evidence/mutation/summary.txt
# Exits non-zero if score < --min-score (default 80).

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
MIN_SCORE="${2:-80}"

# Parse --min-score flag
while [[ $# -gt 0 ]]; do
  case "$1" in
    --min-score) MIN_SCORE="$2"; shift 2 ;;
    *) shift ;;
  esac
done

EVIDENCE_DIR="$REPO_ROOT/docs/m1/evidence/mutation"
mkdir -p "$EVIDENCE_DIR"

TARGET="src/backend/InvenTree/order/models.py"
SESSION="$REPO_ROOT/session.sqlite"

echo "=== Step 1: Cosmic Ray baseline ==="
cd "$REPO_ROOT"
cosmic-ray init cosmic-ray.toml "$SESSION"
cosmic-ray baseline cosmic-ray.toml
echo "Baseline passed."

echo "=== Step 2: Run standard mutations ==="
cosmic-ray exec cosmic-ray.toml "$SESSION"

echo "=== Step 3: Generate reports ==="
cr-report "$SESSION" > "$EVIDENCE_DIR/initial_report.txt"
cr-html   "$SESSION" > "$EVIDENCE_DIR/initial_report.html"

echo "=== Step 4: Custom operators ==="
python tools/mutation/custom_ops.py "$TARGET" \
  --test-command "bash tools/mutation/run_tests.sh" \
  --results "$EVIDENCE_DIR/custom_results.json"

echo "=== Step 5: Compute combined score ==="
python tools/mutation/analyse_survivors.py \
  "$SESSION" \
  "$EVIDENCE_DIR/custom_results.json" \
  "$EVIDENCE_DIR/summary.txt" \
  --min-score "$MIN_SCORE"

echo "Done."
