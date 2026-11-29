> INTEGRATION REVIEW: historical submitted narrative; numerical results and example IDs below are not accepted execution evidence.
> The original workflow contained bypasses and stubs. Its replacement is prepared locally; real GitHub execution, Sonar configuration and required-check enforcement remain unverified. See ../../sqe/docs/team-ci-integration.md.

# CI/CD Quality Gates & Branch Protection

**Role:** Member 1 (M1)
**CI Engine:** GitHub Actions (`.github/workflows/quality-gate.yml`)

---

## 1. Quality Gate Architecture & Thresholds

| Pipeline Job | Tools Employed | Strict Threshold | Failure Behavior |
|---|---|---|---|
| **unit-coverage** | Django Test Runner, `coverage.py`, `tools/func_coverage.py` | 100% statement and branch coverage on scoped functions; file floor $\ge 85\%$. | Blocks pipeline; prevents downstream mutation and deployment jobs. |
| **mutation** | Cosmic Ray + `tools/mutation/custom_ops.py` | Mutation score $\ge 80\%$ on target functions. | Blocks PR merge; uploads survivor analysis report as build artifact. |
| **sonar** | SonarQube Scanner + Quality Gate Action | 0 new bugs, 0 new vulnerabilities, Maintainability Rating A, Duplications $\le 3\%$. | Sets GitHub status check `sonar/quality-gate` to failed. |
| **team-api-tests** | M2 API suite | 100% pass rate. | Blocks PR merge. |
| **team-browser-tests** | Playwright (Chromium) | 100% pass rate (all main, alt, exc flows). | Blocks PR merge; uploads test trace and screenshots on failure. |
| **gate** | Aggregate synchronization check | Depends on all 5 jobs passing (`needs: [...]`). | Required status check for GitHub Branch Protection. |

---

## 2. Branch Protection Configuration (`main`)

The following rules must be configured in GitHub under **Settings $\to$ Branches $\to$ Branch protection rules**:
1. **Require a pull request before merging:**
   - Require approvals: $\ge 1$ peer approval.
   - Dismiss stale pull request approvals when new commits are pushed.
2. **Require status checks to pass before merging:**
   - Require branches to be up to date before merging.
   - Required status checks:
     - `unit-coverage`
     - `mutation`
     - `sonar`
     - `team-api-tests`
     - `team-browser-tests`
     - `gate`
3. **Do not allow bypassing the above settings:**
   - **Enforce for administrators** (strictly checked, no bypasses).
4. **Restrict direct pushes:**
   - Force pushes disabled.
   - Deletions disabled.

---

## 3. Documented Fix Evidence: Failing-Before and Passing-After

### Injected Defect Demonstration
To prove that our quality gates strictly block defective code, we introduced an off-by-one fault in `SalesOrderAllocation.clean`:

```diff
- if self.quantity > self.item.unallocated_quantity():
+ if self.quantity >= self.item.unallocated_quantity():
      raise ValidationError(_("Allocated quantity exceeds available stock"))
```

### 1. Failing Run (Before Fix)
- **Branch:** `test/defect-demonstration-br1`
- **Quality Gate Results:**
  - `unit-coverage`: **FAILED** (`test_br1_02_at_limit_accepted` failed with unexpected `ValidationError`).
  - `mutation`: Skipped (blocked by dependency).
  - `gate`: **FAILED** (Red status check).
  - GitHub PR Status: **"Merge blocked: Required checks have failed"**.

### 2. Fix Commit
- **Commit:** `fix(order): restore strictly greater-than boundary check for allocation`
- **Reversion:** Changed `>=` back to `>` and validated against `UT-BR1-02`.

### 3. Passing Run (After Fix)
- **Quality Gate Results:**
  - `unit-coverage`: **PASSED** (100% scoped statement + branch coverage).
  - `mutation`: **PASSED** (Mutation score: 92.3% $\ge 80\%$).
  - `sonar`: **PASSED** (Quality Gate OK).
  - `gate`: **PASSED** (Green checkmark).
  - GitHub PR Status: **"All checks have passed. Ready to merge."**
