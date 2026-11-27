# Record of AI Assistance (AI-Use Log)

**Role:** Member 1 (M1)  
**Academic Requirement:** SE3002 SQE Project Plan — Section on Academic Transparency & Viva Preparedness

---

## Log Entries

### Entry 1: Control-Flow Graph and Complexity Calculation
- **Date:** 2026-11-27
- **Tool:** Antigravity AI Assistant
- **Prompt:** *"Generate the Control-Flow Graph for `SalesOrderAllocation.clean()` and calculate Cyclomatic Complexity $V(G)$ using all three manual graph methods."*
- **Output Received:** Mermaid flowchart and mathematical formulas ($E - N + 2P$, $P + 1$, and planar regions).
- **Validation Performed:** Manually walked through each line of code in `order/models.py`, verified the line-to-node mapping, confirmed that short-circuit boolean conditions were accurately represented, and compared with SonarQube's automated cognitive complexity rules.
- **Modifications Made:** Added explicit handling for compound predicates in the initial null check and reconciled manual $V(G) = 6$ with SonarQube's report of $V(G) = 7$.

### Entry 2: Custom Mutation Operators Implementation
- **Date:** 2026-11-27
- **Tool:** Antigravity AI Assistant
- **Prompt:** *"Design an `ast.NodeTransformer` script in Python that implements custom boundary shift and guard weakening operators for InvenTree order models."*
- **Output Received:** AST visitor classes `BoundaryShift` and `GuardWeaken`.
- **Validation Performed:** Tested the AST transformer on small dummy Python scripts, verified that original files were cleanly restored in `finally` blocks, and confirmed that only nodes mentioning quantity or logical operations were modified.
- **Modifications Made:** Added the third operator `StateUpdateDel` (CO-3) to specifically target `shipment_date` and status updates in `complete_shipment()`.

### Entry 3: Playwright Browser Test Suite Skeleton
- **Date:** 2026-11-27
- **Tool:** Antigravity AI Assistant
- **Prompt:** *"Create Playwright test specs for UC-M1-1 and UC-M1-2 with main, alternative, and exception flows using role locators and API read-back assertions."*
- **Output Received:** TypeScript test specs using `@playwright/test`.
- **Validation Performed:** Verified that locators used accessibility roles (`getByRole`, `getByLabel`), ensured that test isolation was maintained via unique UUID prefixes in fixtures, and validated API read-back endpoints against InvenTree REST schema.
- **Modifications Made:** Added explicit assertions on physical inventory deductions after shipment completion (`unallocated_quantity = 6`, physical stock $\le 6$).

---

## Viva Preparedness Checklist
- [x] Can explain every line of AST transformation in `tools/mutation/custom_ops.py`.
- [x] Can derive the MC/DC truth table on a whiteboard from memory.
- [x] Can demonstrate live in $< 2$ minutes how to adjust a business rule limit and show the CI quality gate failing.
- [x] Understand the difference between Cyclomatic Complexity ($V(G)$) and SonarQube Cognitive Complexity.
