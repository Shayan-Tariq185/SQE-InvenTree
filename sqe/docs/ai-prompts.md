# Retained user prompts

These are transcriptions of the substantive user requests with line breaks normalized for
readability. The original conversation is the authoritative exact transcript, including
tool calls, approvals and the supplied environment context.

## Initial request

```text
I am Member 3 of our three-member SQE project.

Read these files first:
- project-brief/SQE_Assignment.pdf
- project-brief/Team_Work_Division.pdf

The original assignment is authoritative. The team guide explains
our proposed division of work.

We are using InvenTree's Sales Orders module to test:
1. Stock allocation to a pending shipment.
2. Completion of that same shipment.

The complete InvenTree repository is already cloned.
Our team repository is:
https://github.com/Shayan-Tariq185/SQE-InvenTree

My branch is:
member3/browser-accessibility-security

Help me implement and verify my entire Member 3 contribution.
Explain each stage in simple English so I understand it for the viva.

Begin by reading repository instructions and inspecting the existing
Docker configuration, frontend tooling, and test setup. Record the
baseline commit. Get the real application running locally and verify
both workflows before writing tests that depend on their behavior.

My responsibilities are:
- Shared Playwright setup with reusable login, role, seed, and cleanup
  fixtures that teammates can reuse.
- Two complete use-case specifications, one per selected workflow.
  Each must have a main flow, at least two alternative flows, at least
  two exception flows, preconditions, and postconditions.
- Automation of every specified flow, asserting visible outcomes and
  persisted postconditions.
- A business-rule rejection followed by correction and success.
- Keyboard focus-order assertions and keyboard submission.
- Lighthouse accessibility, best-practices, and SEO checks on both
  relevant screens, plus full @axe-core/playwright scans.
- One accessibility screen improvement, with both tools run before
  and after and overlapping findings counted once.
- Route/data inventory, two-role access matrix, and at least four
  automated access decisions, including allowed and denied actions.
- Passive OWASP ZAP observation while workflow tests execute.
  Review at least two relevant security controls and corroborate
  them using source or configuration where possible.
- An appropriate dependency audit recording checked package versions.
- Findings with evidence, root cause, severity, impact, recommended
  fixes, and links to requirements and risks.
- My report sections, run instructions, tool versions, evidence links,
  AI-use record, and contributions to shared documentation.

Keep our own tests separate from upstream tests. Reuse existing
tooling where appropriate. Keep test data repeatable and tests
independent. Use synthetic records and local test accounts.

Collect genuine execution evidence. Preserve before-and-after reports
and accurately record failures or unverified work.

Implement in stages, run and debug each stage, and maintain a checklist.
Proceed with local implementation and verification until my assigned
work is complete or a specific blocker requires my input.

I will run Git commands myself. Give me exact commands when needed.
```

## Progress and continuation request

```text
Give me a checklist of completed, pending, and blocked Member 3 requirements.
Identify the current running command and any remaining setup work.
Continue completing the pending tasks.
```

## Human review record to complete

Record the date, independently rerun commands, what you changed after reviewing AI output,
and how you checked the reports and understood the assertions. Leave this entry incomplete
until the human review actually takes place.
