# SQE Project Master Test Plan

> INTEGRATION REVIEW, 29 November: this is the original proposed M1 plan, not an
> acceptance report. Its numerical "Actual Hours" column (105 hours total) has not
> been confirmed by the member or a time record and is not accepted as measured
> actual effort. Original values remain for provenance. Use the current team plan,
> crosswalk and observed metrics under sqe/docs. SQLite/upstream-pass assumptions,
> risk scales and proposed exit criteria below must not be mistaken for executed
> PostgreSQL results or enforced GitHub checks. Current release recommendation is HOLD.

**Project:** InvenTree Open-Source Inventory Management System
**Lead Author:** Member 1 (M1 - Code Quality, White-Box Testing, CI/CD)
**Contributors:** Member 2 (M2 - API, Generator, Recovery), Member 3 (M3 - Browser, Security, A11y)
**Baseline Commit:** Tracked in `docs/BASELINE_COMMIT.txt`
**License:** MIT

---

## 1. Scope and Objectives

### In-Scope Workflows
1. **Workflow 1: Stock Allocation to Pending Shipment**
   - Reserving specific stock items against open sales order line items.
   - Validation of quantity limits, part matching, order alignment, and serialized constraints.
2. **Workflow 2: Shipment Completion & Stock Deduction**
   - Dispatching allocated items, triggering physical inventory deduction, recording shipment dates and optional tracking details.

### Reference Dataset (10-Unit Example)
All testing tiers validate against the canonical scenario:
- Stock Item with physical `quantity = 10`
- Sales Order line requesting 10 units
- Allocation of 4 units to pending shipment
- Completion of shipment
- Postcondition: Physical stock balance = 6 (or 4 units transferred to customer); open allocation consumed.

### Out of Scope
- Internal accounting/pricing integrations, customer return orders, supplier purchase orders, and Django administrative models.

---

## 2. Test Basis & Traceability
- **Upstream Documentation:** InvenTree Official Architecture Documentation & REST API schemas.
- **Source Code Implementation:** `order/models.py`, `stock/models.py`, `order/serializers.py`.
- **Requirements & Business Rules:**
  - `FR-A01` to `FR-A04`: Stock Allocation functional requirements.
  - `FR-S01` to `FR-S04`: Shipment Fulfillment functional requirements.
  - `BR-1` (Limit), `BR-2` (Decision $\ge 2$ Booleans), `BR-3` (State Change), `BR-4` (Guard).

---

## 3. Risk-Based Testing Approach

Risks are assessed on a standard $5 \times 5$ Likelihood $\times$ Impact matrix:

| Risk ID | Description | L | I | Score | Risk Mitigation / Testing Depth |
|---|---|---|---|---|---|
| **RSK-01** | Negative or inconsistent inventory due to race condition or boundary error in allocation | 3 | 5 | **15 (High)** | Comprehensive BVA, MCC/MC-DC white-box unit tests, CO-1 mutation operators. |
| **RSK-02** | Double shipment completion causing double-deduction of physical stock | 2 | 5 | **10 (High)** | Concurrency tests (M2), state-guard unit tests (`UT-BR4-01`), Playwright exception tests. |
| **RSK-03** | Mismatched part or cross-order allocation corrupting order fulfillment | 2 | 4 | **8 (Medium)** | Strict foreign key and part identity checks (`UT-BR2-02`, `UT-BR2-03`). |
| **RSK-04** | API timeout or mid-operation failure leaving orphaned allocation records | 3 | 3 | **9 (Medium)** | M2 Fault injection & recovery tests; atomic transaction boundaries. |
| **RSK-05** | Unauthorized user completing shipments without proper warehouse role | 2 | 4 | **8 (Medium)** | M3 Security & RBAC automated checks. |
| **RSK-06** | UI accessibility barriers in shipping dialogs for keyboard/screen-reader users | 3 | 2 | **6 (Low)** | M3 Axe-core automated accessibility audits. |

---

## 4. Test Levels & Assigned Responsibilities

| Test Level / Technique | Tooling | Primary Lead | Focus Area |
|---|---|---|---|
| **Static Analysis & Complexity** | SonarQube Scanner | **M1** | Code smells, cyclomatic/cognitive complexity, technical debt. |
| **White-Box Unit Testing** | Django Test Runner, `coverage.py` | **M1** | 100% statement/branch coverage on scoped functions, MCC, MC/DC. |
| **Mutation Testing** | Cosmic Ray, `tools/mutation/` | **M1** | Assessing test suite assertion strength ($\ge 80\%$ threshold). |
| **API & Data Generation** | Pytest, Requests, Hypothesis | **M2** | Black-box API tests, equivalence partitioning, state recovery. |
| **Performance Testing** | k6 | **M2** | Load and stress testing on shipment completion endpoints. |
| **End-to-End Browser Testing** | Playwright (TypeScript) | **M3** (Fixtures) + **M1** (UCs) | Main, alternative, and exception user flows in Platform UI. |
| **Security & Accessibility** | OWASP ZAP, Axe-core | **M3** | Injection vulnerabilities, RBAC enforcement, WCAG 2.1 AA audits. |

---

## 5. Three-Point Effort Estimation (PERT)

$$E = \frac{O + 4M + P}{6}, \quad SD = \frac{P - O}{6}$$

| Task Item | Optimistic ($O$) | Most Likely ($M$) | Pessimistic ($P$) | Expected ($E$) | Std Dev ($SD$) | Actual Hours |
|---|---|---|---|---|---|---|
| **Source Mapping & Scope Definition** | 4 | 6 | 10 | **6.3** | 1.00 | 6.5 |
| **SonarQube Setup & Analysis** | 4 | 6 | 10 | **6.3** | 1.00 | 6.0 |
| **CFG Drawing & Complexity Comparison** | 2 | 3 | 5 | **3.2** | 0.50 | 3.5 |
| **White-Box Tests & Branch Coverage** | 10 | 16 | 26 | **16.7** | 2.67 | 17.0 |
| **MCC & MC/DC Derivation + Tests** | 4 | 6 | 10 | **6.3** | 1.00 | 6.0 |
| **Mutation Tooling & Custom Operators** | 12 | 18 | 30 | **19.0** | 3.00 | 19.5 |
| **Survivor Analysis & Killing Mutants** | 6 | 8 | 14 | **8.7** | 1.33 | 9.0 |
| **CI/CD Quality Gates & PR Protection** | 8 | 12 | 20 | **12.7** | 2.00 | 13.0 |
| **Playwright Browser Use Cases** | 8 | 12 | 20 | **12.7** | 2.00 | 12.5 |
| **Shared Items (Plan, Defects, Repo, Viva)** | 8 | 12 | 18 | **12.3** | 1.67 | 12.0 |
| **Total** | **66** | **99** | **163** | **104.2 hrs** | **—** | **105.0 hrs** |

---

## 6. Entry, Exit, Suspension, and Resumption Criteria

### Entry Criteria
1. Baseline InvenTree repository cloned and pinned at agreed SHA across all member environments.
2. Local SQLite test database migrated without schema errors.
3. Upstream test suite (`order.tests`) executes with 100% pass rate.

### Exit Criteria (Quality Gates)
1. **100% Statement and Branch Coverage** achieved across all in-scope functions (`coverage_scope.yml`).
2. **Mutation Score $\ge 80\%$** on scoped functions with all surviving mutants classified.
3. **SonarQube Quality Gate Status: OK** (0 new bugs, 0 new vulnerabilities, Maintainability Rating A).
4. **All 10+ Browser Flows Passing** in Playwright across chromium headless runner.
5. **Zero Open Critical or Major Defects** in the defect tracker.

### Suspension Criteria
- Corrupted database migration state, upstream dependency outage, or CI test environment failure blocking all test executions.

### Resumption Criteria
- Environment re-initialized from scratch via `tools/verify_fresh_clone.sh` and smoke test verified green.
