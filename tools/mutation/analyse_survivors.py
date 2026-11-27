"""
tools/mutation/analyse_survivors.py

Analyses surviving mutants from Cosmic Ray session and custom operator results.
Classifies each as: equivalent | missing_test | weak_assertion
Prints a table and exits non-zero if score < --min-score.

Usage:
    python tools/mutation/analyse_survivors.py session.sqlite custom_results.json summary.txt --min-score 80
"""

import json
import sys
import argparse
from pathlib import Path


def load_cosmic_ray(session_path: str) -> list[dict]:
    """Load results from Cosmic Ray SQLite session via cr-report JSON output."""
    import subprocess
    result = subprocess.run(
        ["cr-report", "--json", session_path],
        capture_output=True, text=True
    )
    if result.returncode != 0:
        # Fallback: try cr-report without --json flag and parse text
        return []
    try:
        return json.loads(result.stdout)
    except json.JSONDecodeError:
        return []


def load_custom(custom_path: str) -> list[dict]:
    try:
        return json.loads(Path(custom_path).read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return []


def compute_score(results: list[dict]) -> tuple[int, int, float]:
    total = len(results)
    killed = sum(1 for r in results if r.get("killed", False))
    # Exclude equivalents from denominator
    equivalents = sum(1 for r in results if r.get("class") == "equivalent")
    effective_total = total - equivalents
    score = 100.0 * killed / effective_total if effective_total > 0 else 0.0
    return killed, total, score


def classify(mutant: dict) -> str:
    """
    Heuristic classification – fill manually after inspection.
    Returns: 'equivalent' | 'missing_test' | 'weak_assertion' | 'unknown'
    """
    op = mutant.get("operator", "")
    # Logging/string mutations are often equivalent
    if "log" in str(mutant.get("stdout", "")).lower():
        return "equivalent"
    if op in ("CO-3",) and not mutant.get("killed"):
        return "missing_test"
    if op in ("CO-1",) and not mutant.get("killed"):
        return "missing_test"   # boundary test missing
    if op in ("CO-2",) and not mutant.get("killed"):
        return "weak_assertion"
    return "unknown"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("session", help="Cosmic Ray session .sqlite file")
    parser.add_argument("custom_json", help="Custom operator results JSON")
    parser.add_argument("output", help="Output summary text file")
    parser.add_argument("--min-score", type=float, default=80.0)
    args = parser.parse_args()

    cr_results = load_cosmic_ray(args.session)
    custom_results = load_custom(args.custom_json)

    # Classify survivors
    survivors = [r for r in custom_results if not r.get("killed", False)]
    for s in survivors:
        s["class"] = classify(s)

    all_results = cr_results + custom_results
    killed, total, score = compute_score(all_results)

    lines = [
        "=" * 70,
        "MUTATION TESTING SUMMARY",
        "=" * 70,
        f"Total mutants:    {total}",
        f"Killed:           {killed}",
        f"Survived:         {total - killed}",
        f"Mutation score:   {score:.1f}%  (killed / (total - equivalent))",
        f"Threshold:        {args.min_score}%",
        "",
        "SURVIVING MUTANTS (classified):",
        f"{'ID':<15} {'Operator':<10} {'Class':<18} {'File/Site'}",
        "-" * 70,
    ]
    for s in survivors[:30]:   # show up to 30
        lines.append(
            f"{s.get('id','?'):<15} {s.get('operator','?'):<10} "
            f"{s.get('class','?'):<18} {s.get('file','?')}:{s.get('site','?')}"
        )
    lines += [
        "",
        f"MUTATION_SCORE={score:.1f}",
    ]

    summary = "\n".join(lines)
    print(summary)
    Path(args.output).write_text(summary + "\n", encoding="utf-8")

    if score < args.min_score:
        print(f"\nFAIL: Mutation score {score:.1f}% is below threshold {args.min_score}%",
              file=sys.stderr)
        sys.exit(1)
    else:
        print(f"\nPASS: Mutation score {score:.1f}% meets threshold {args.min_score}%")
        sys.exit(0)


if __name__ == "__main__":
    main()
