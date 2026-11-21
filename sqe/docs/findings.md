# Member 3 findings and triage

These findings concern the selected local Sales Orders screens. Tool impact labels and
project severity are recorded separately. Major means a substantial barrier to understanding
or navigating the workflow; Moderate affects comprehension or operation; Minor has limited
task impact. Priorities are proposed for human triage. No GitHub issue has been filed by AI.

## Accessibility and usability findings

The [comparison inventory](../evidence/accessibility/comparison/findings.json) preserves every
reported element selector, HTML snippet, tool and explanation. Each rule on each screen is
one finding group: overlapping Lighthouse and axe results count once. Before improvement
there were 21 groups across the screens; afterwards there were 20. This is not a count of
individual DOM nodes or confirmed GitHub issues. Eleven before groups overlapped between
tools. The image finding was removed once, although both tools detected it.

Baseline evidence is under [before-steady](../evidence/accessibility/before-steady/); earlier
[before](../evidence/accessibility/before/) reports are also retained. Improved evidence is
under [after](../evidence/accessibility/after/). All axe scans cover the full page with default
enabled rules and no include/exclude or WCAG-tag restriction; separate full scans also cover
the open task dialogs. Incomplete/manual checks remain in the raw reports and are not
presented as passing checks. Login notification timing causes some node-count differences;
the reports retain these observations rather than editing them away.

All accessibility rows link to FR10, risk P05 and the assignment's accessibility requirement.

| ID and rule | Affected elements and root cause | User impact | Severity / priority | Recommended correction and status |
| --- | --- | --- | --- | --- |
| M3-A01 image-alt | Shipment customer/placeholder image; DetailsImage and ApiImage wrapper contracts did not carry alt text | Screen readers receive an unnamed image; decorative placeholders add noise | Moderate / P2 | Fixed locally: explicit alt prop through both wrappers; decorative placeholder has empty alt, actual image uses customer identity. Both tools verify removal. Human review/commit pending. |
| M3-A02 button-name | Panel collapse button on both screens, table controls, copy control and notification close buttons; several icon-only controls have no accessible name | A screen-reader user cannot determine an action before activating it | Major / P1 | Give each control a translated purpose-specific accessible name. Tooltip text alone is insufficient. Open; element inventory distinguishes all occurrences. |
| M3-A03 aria-required-children | Both vertical panel tablists contain a separator and a tabbable collapse button inside Tabs.List | Assistive technology receives an invalid tab-navigation structure | Major / P1 | Move auxiliary controls/separators outside the tablist and retain valid tab ownership. Open. |
| M3-A04 color-contrast | Breadcrumb links, status badges, action labels, warning text, empty-state text and some notification text | Users with low vision may struggle to distinguish text | Moderate / P1 | Adjust foreground/background pairs to the applicable WCAG text threshold; verify every reported pair in the raw node details. Open. |
| M3-A05 aria-progressbar-name | Allocation screen's allocated and shipped progress bars; numeric progress lacks an accessible purpose | Equal numeric values do not tell a screen-reader user which measure they describe | Moderate / P2 | Associate each progress bar with its column/part label or add a translated label. Open. |
| M3-A06 aria-allowed-attr | Allocation part popover target is a generic Group/div with expanded/haspopup state | Announced state may not correspond to an operable semantic control | Moderate / P2 | Use an appropriate semantic control and supported state attributes. Open. |
| M3-A07 empty-table-header | Allocation tables' action columns have empty header cells | Screen readers cannot identify the action column | Minor / P2 | Supply a visually hidden Actions header with proper table semantics. Open. |
| M3-A08 landmark-one-main | Neither task page exposes a main landmark | Landmark navigation cannot jump to task content | Moderate / P2 | Mark the task-content container as main, with one main landmark per page. Open. |
| M3-A09 page-has-heading-one | Page titles are styled text rather than an h1 | Heading navigation does not provide the page's top-level subject | Moderate / P2 | Render the actual task title as a semantic h1 while retaining styling. Open. |
| M3-A10 region | Navigation, breadcrumbs, title area and task panel content are outside suitable landmarks | Some content cannot be located through landmark navigation | Moderate / P2 | Add meaningful nav/main regions without redundant landmarks. Open. |
| M3-A11 td-has-header | Shipment details table cells; Lighthouse reports missing associated headers | Relationships between labels and values may be unclear | Moderate / P2 | Use row-header cells and appropriate scope, or use a semantic description list for non-tabular details. Open; Lighthouse-only observation. |
| M3-U01 meta-description | Both documents lack a meta description in the frontend HTML head | Search snippets do not describe the application | Minor / P3 | For intended public pages use a non-sensitive application description. Keep private inventory details out of search metadata. Open/contextual. |
| M3-U02 robots-txt | Vite's development routing does not provide valid robots.txt content | Search engines cannot interpret intended crawling policy from this response | Minor / P3 | Set deployment-appropriate robots and indexing policy. Authenticated inventory pages should remain private. Development observation, not an instruction to expose them for SEO. |

The before/after scores are:

| Screen | Lighthouse accessibility | Best practices | SEO | Full-page axe violation groups |
| --- | --- | --- | --- | --- |
| Allocation | 78 -> 78 | 100 -> 100 | 83 -> 83 | 9 -> 9 |
| Shipment completion | 78 -> 84 | 100 -> 100 | 75 -> 83 | 7 -> 6 |

The scores do not establish complete accessibility. Several serious/critical axe-impact
findings remain open. A release decision must account for those remaining barriers.

## Root cause contribution for two major findings

### M3 A02 unnamed controls

1. The collapse control is announced without an action name: both tools report button-name.
2. It renders an icon-only ActionIcon without text or aria-label.
3. Its description is supplied through a visual Tooltip around the button rather than a
   programmatic name on the button.
4. The reusable component's markup/type contract permits that omission; the normal
   TypeScript build does not validate the resulting accessibility tree.
5. The evidence does not establish why human review missed it. A preventive control is to
   require labels in the component contract and run the browser accessibility checks in CI.

Source: `src/frontend/src/components/panels/PanelGroup.tsx`, collapse ActionIcon. Corrective
action: add a translated Collapse panels/Expand panels name matching state. Preventive
action: review other icon-only controls and add a no-new-findings gate with a documented
baseline, owned by Member 1's CI work. Do not silently turn failures into success.

### M3 A03 invalid tablist children

1. Both tools report invalid required children on the vertical tablist.
2. Axe identifies a separator and a tabbable button as disallowed children.
3. PanelGroup places its divider and collapse control inside Tabs.List with the tabs.
4. Visual grouping was implemented using the ARIA tablist container, mixing navigation tabs
   and auxiliary controls in one semantic structure.
5. Ordinary compilation accepts this DOM structure; runtime accessibility-tree validation
   is needed. Historical review/process decisions are unknown and are not invented here.

Source: the same PanelGroup Tabs.List block and the relatedNodes in the raw axe finding.
Corrective action: separate auxiliary controls from the tablist. Preventive action: document
the allowed tablist structure, review shared panel components and retain both automated and
keyboard checks after correction.

The shared fishbone for these two findings is:

```mermaid
flowchart LR
  A[Component API permits unnamed icon controls] --> D[Ambiguous and invalid panel navigation]
  B[Tooltip used as the only action description] --> D
  C[Auxiliary button and separator inside tablist] --> D
  E[Compilation does not inspect accessibility tree] --> D
```

These analyses are contributions for Member 1's defect-management work. Human-authored
GitHub records still need severity, priority, owner, lifecycle and triage decision under the
repository's no-AI-issues policy.

## Automation and environment observations

Initial development runs are retained. Two different numeric-input methods were compared in
[the input probe](../evidence/discovery/quantity-input-probe.stdout.txt): fill(11) left 4, while
normal sequential typing retained 11. Final automation uses real key events and asserts the
actual submitted quantity. This is not evidence that the server accepted excess allocation.
The later [event probe](../evidence/discovery/quantity-events.stdout.txt) records normal
typing, focus and blur events for 2, 11 and 0. The final helper clicks an actionable input
and ties select-all/sequential typing to that locator; it still asserts the displayed value,
actual submitted value and final database state. A failed partial-input run remains preserved.

The allocation focus test originally searched for the exact switch name "Keep form open".
The actual accessible name is "Keep form open Keep form open after submitting". The
correction uses the observed full name and retains the focus assertion for that control.
It does not skip a Tab destination. The unchecked-shipment menu similarly uses its observed
accessible name `action-menu-shipment-actions-check`.

Some form-login attempts reset or failed to reach the authenticated layout. The workflow
fixtures now prepare a real CSRF-protected session through the normal application endpoints;
UI login remains available for login-specific testing. This change isolates the selected
Sales Orders goals without granting extra permissions or mocking authentication.

An early passive run scanned large Vite development modules and consumed roughly six CPU
cores in the observed Docker sample. It was interrupted and retained as incomplete. The
final passive context covers authentication and the selected task routes; static development
modules are not part of that assessment. Test duration includes Docker/Django fixture
startup and is not a measurement of application response time.

Dependency findings and contextual triage are in [dependency-audit.md](dependency-audit.md).
Passive security alert triage and final access decisions are maintained in
[security.md](security.md). No tool alert is automatically counted as a confirmed product
defect, and defect-density/Pareto totals require the team's human triage decisions.
