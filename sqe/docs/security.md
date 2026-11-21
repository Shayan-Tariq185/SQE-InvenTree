# Sales Orders defensive security assessment

Scope is the isolated local SQE application, synthetic records and local test accounts.
The assessment uses passive traffic observation, source/configuration review and ordinary
application actions. No active scan, spider, brute force or external target is in scope.
Upstream's threat model assumes a trusted deployment and trusted users; staff and superuser
accounts are privileged and unsuitable for daily role tests.

## Routes and data inventory

| Route | Use | Data read or changed | Expected control |
| --- | --- | --- | --- |
| `/web/login` | Authenticate each role | Synthetic username/password; session and CSRF cookies | Authentication, session protection |
| `/web/sales/sales-order/{id}/line-items` | Allocation screen | Order, customer, line quantity, allocation counts | Authenticated sales-order read |
| `/web/sales/shipment/{id}/detail` | Completion screen | Shipment reference, checked state, allocations, shipment date | Authenticated sales-order read |
| `/api/auth/v1/auth/session` and `/api/auth/v1/auth/login` | Prepare a real session | CSRF cookie, synthetic credentials and authenticated user state | Normal allauth session/CSRF handling |
| `GET /api/order/so/{id}/` and `/api/order/so-line/` | Populate order and line | Order status; required, allocated and shipped quantities | Model and role read permissions |
| `GET /api/stock/` and `/api/stock/location/` | Stock selector | Part, location, physical quantity and reserved quantity | Stock/location read permissions |
| `POST /api/order/so/{id}/allocate/` | Allocate stock | Line ID, stock ID, quantity, pending shipment ID; creates allocation | Model/role write permissions and rule validation |
| `GET/PATCH /api/order/so/shipment/{id}/` | Read/check shipment | Shipment metadata and checked-by state | Read/change permissions |
| `POST /api/order/so/shipment/{id}/ship/` | Complete shipment | Date, tracking, invoice, optional link; queues stock and line writes | Write permissions and shipment validation |
| `GET /api/order/so-allocation/` | Verify reservations | Stock/line/shipment relationships and allocated quantity | Sales-order read |
| `GET /api/background-task/{task-id}/` | Observe background completion | Job identifier, completion/error status | Authenticated task observation; source: `lib/hooks/MonitorBackgroundTask.tsx`, `task_overview` endpoint |

The ID fields are object references and deserve object-level consistency validation. Source
checks that a shipment belongs to the order and that an allocation's stock part matches the
line. A pending shipment may reserve stock; shipment completion assigns shipped stock to the
customer and clears its storage location. Metadata such as external links is untrusted input
even when entered by a trusted user.

## Two-role access matrix

Both roles are active, non-staff and non-superuser. The seed account is excluded from access
decisions. `bootstrap.py` assigns operator write permissions for Sales Orders and read
permissions for parts, stock and locations. The reviewer receives only read permissions.

| Decision | Role | Action | Expected result | Runtime evidence |
| --- | --- | --- | --- | --- |
| AC01 | Operator | Allocate available stock to pending shipment | Allowed; visible confirmation and stored allocation | Passed UC-M3-01-M keyboard case in allocation-correction-01; also exercised by linked UC-M3-02-M |
| AC02 | Operator | Complete checked nonempty shipment | Allowed; visible sent state and correct stored stock | Passed UC-M3-02-M in passive-02 |
| AC03 | Reviewer | Allocate stock | Denied; no new allocation or quantity change | Passed: HTTP 403, permission explanation and complete snapshot unchanged |
| AC04 | Reviewer | Complete shipment | Denied; shipment stays pending and stock unchanged | Passed: checked, nonempty valid shipment; HTTP 403 and snapshot unchanged |
| AC05 | Reviewer | Open order detail screen | Allowed; synthetic reference visible | Passed: screenshot and visible order reference |
| AC06 | Reviewer | Open shipment detail screen | Allowed; synthetic reference visible | Passed: screenshot and visible reference, no stored change |

The [passive-02 HTML report](../evidence/browser/passive-02/html/index.html) and
[raw JSON](../evidence/browser/passive-02/results.json) include verified-test-role,
access-decision(s), visible-screen, persisted-state and cleanup attachments. This full run
passed eleven cases and failed two allocation interaction checks; its failures are retained.
Both actors are verified non-staff/non-superuser at runtime. The two allowed operator writes
are also exercised together in the passing linked completion main case.
The [consolidated latest results](../evidence/verification/member3-final/summary.md) and
[clean six-case correction report](../evidence/browser/allocation-correction-01/html/index.html)
complete the matrix's evidence without overwriting the failed earlier interactions.

A hidden or disabled button alone does not establish backend protection. The role tests must
also observe the normal application endpoint's refusal and verify that persisted records did
not change. If the UI still exposes a forbidden action, report it separately from whether the
server correctly rejects it.

## Source review of controls

1. **Role enforcement:** `InvenTree/settings.py` includes DRF IsAuthenticated,
   ModelPermission and RolePermission. `InvenTree/permissions.py:RolePermission` maps the
   HTTP method to a permission and delegates to `users/permissions.py`. `users/ruleset.py`
   includes SalesOrder, SalesOrderAllocation, SalesOrderLineItem and SalesOrderShipment in
   the sales-order role. Both action views in `order/api.py` supply a queryset/model.
   Runtime AC01-AC06 corroborate the source enforcement. Denied writes have otherwise valid
   payload/preconditions, a genuine reviewer session and normal CSRF handling; the response
   explicitly identifies lack of permission, rather than an inventory-rule rejection.
2. **Session and CSRF protection:** settings include SessionMiddleware, CsrfViewMiddleware,
   Django REST Framework SessionAuthentication and `HTTP_X_CSRFTOKEN`. The React client in
   `src/frontend/src/App.tsx:setApiDefaults` sends credentials and the CSRF header. Settings
   derive SameSite and Secure from configuration and force Secure off in debug mode. Runtime
   cookie attributes and normal session requests corroborate this review. The
   [cookie observation](../evidence/security/session-controls.json) records an HTTP 200 normal
   UI login and a session cookie with HttpOnly. It deliberately omits cookie values.
   [The CSRF check](../evidence/security/csrf-control.json) uses an authenticated operator
   and a valid allocation payload: missing and invalid CSRF headers both return HTTP 403
   with CSRF-specific errors; the full stored snapshot remains unchanged. Positive workflow
   writes use the genuine matching CSRF cookie/header. Cleanup reports zero remaining data.
3. **Repeated completion:** `order/tasks.py:complete_sales_order_shipment` locks the shipment
   row and returns when it is already complete. `order/models.py:complete_allocations` locks
   stock and line rows and writes within a transaction. This is source corroboration for
   consistency, not a replacement for the team's repeated/concurrent request tests.

The local development server uses HTTP. A missing Secure cookie flag here must be reported
with that deployment context. Production should use HTTPS and the relevant secure-cookie
configuration; the local result cannot establish production settings.

The [live configuration export](../evidence/security/runtime-configuration.stdout.txt)
corroborates PostgreSQL, debug mode, the exact middleware/authentication/permission classes,
restricted CORS origins, X-Frame-Options DENY and nosniff. Both cookie SameSite settings are
false, so the actual Set-Cookie headers omit the attribute; Chromium reports its default
Lax treatment. This is browser behavior, not an explicit server Lax setting. The session
cookie is HttpOnly; the CSRF cookie is intentionally readable by the JavaScript client.
Secure is false on this HTTP/debug deployment. These observations are kept separate.

## Passive observation method

ZAP must be in safe mode, with active scanners disabled. Proxy normal Playwright allocation
and completion traffic through it; do not use a crawler or attack scan. Record ZAP version,
image digest, mode, passive queue completion, observed local URLs and workflow requests,
then preserve the alert report. A downloaded ZAP image without recorded workflow traffic does
not meet the requirement. ZAP's [mode documentation](https://www.zaproxy.org/docs/desktop/start/features/modes/)
and [API reference](https://www.zaproxy.org/docs/api/) are the tool basis.

### Observed passive execution

[The completed export](../evidence/security/passive-02-v3/summary.json) records ZAP 2.17.0,
safe mode, zero pending passive records, no active scan and no spider. The browser run was
passive-02: eleven cases passed and two allocation interactions failed. The scan is not
represented as a clean full browser run. It nevertheless genuinely observed both workflows,
including allowed writes, rule rejections/corrections and reviewer denials.

The export contains **233 distinct raw alert instances, 232 relevant instances in 11 rule
groups, and 226 distinct workflow messages**. API pagination returned one repeated alert ID
and one repeated message ID; each is counted once in the derived result. Complete raw API
responses remain private with recorded SHA-256 hashes. Static Vite modules are outside the
passive context; authentication and selected Sales Orders routes are included. A localhost
relay lets containerized ZAP reach the host services without changing the app's URLs.

The [redacted alert report](../evidence/security/passive-02-v3/alerts.redacted.json) retains
tool risk/confidence, URL, evidence, description and recommendation. The
[workflow observations](../evidence/security/passive-02-v3/workflow-observations.json) retain
status, request/response bodies and selected response headers while omitting private values.
For example, message 808 is reviewer allocation HTTP 403 with session and CSRF headers
present; message 1472 is reviewer completion HTTP 403. Messages 5840/5842 show excess-stock
400 then corrected 201; messages 9500/9812 show unchecked-shipment 400 then corrected 200.
The Playwright stored-state assertions establish final outcomes beyond HTTP acceptance.

The first passive attempt was interrupted after expensive scanning of development modules.
Its [interruption record](../evidence/browser/passive-01/interruption.json) and
[partial observation](../evidence/security/passive-01/summary.json) remain labelled incomplete.
Two passive-02 export attempts timed out; metadata/stderr are preserved. The third export
uses smaller history pages and completed successfully. No active attacks were added to
obtain the result.

### Alert triage and control implications

The project severity below is contextual and does not overwrite ZAP's original risk label.
All security rows link to FR09 and risk P06 unless an additional risk is specified. Counts
are tool instances, not confirmed distinct product defects.

| Finding / ZAP rule | Instances; tool risk | Root cause and observed impact | Project severity, recommendation and status |
| --- | --- | --- | --- |
| M3-S01 / 10105 Authentication Credentials Captured | 4; High | Synthetic seed/precondition requests use Basic authentication on local HTTP. An observer of unencrypted traffic can decode credentials; this proxy is deliberately such an observer. | High potential if deployed on an untrusted network; local test-context observation. Use HTTPS and restrict authentication policy in deployment. Keep this debug stack bound to localhost. Not evidence of a new authentication bypass. |
| M3-S02 / 10054 SameSite attribute missing | 4; Low | Settings use COOKIE_MODE=false, corroborated by actual Set-Cookie headers. Browser default Lax is relied on rather than expressed. | Low hardening gap. Explicitly choose a supported SameSite mode compatible with the deployed frontend/API origin relationship, retain CSRF protection and verify cookies after deployment. Open/contextual. |
| M3-S03 / 10038 CSP header absent | 58; Medium | Vite frontend and some authentication/API responses omit CSP. A policy is not supplied by this local development serving path. | Moderate defense-in-depth gap on HTML documents. Configure and test an appropriate production CSP, including frame-ancestors. JSON API instances are not equivalent to executable HTML exposure. No XSS exploitation established. |
| M3-S04 / 10020 anti-clickjacking header absent | 15; Medium | The HTML screens are served by Vite, outside Django's XFrameOptionsMiddleware. ZAP reports the frontend URLs; observed Django API responses have DENY. | Moderate on an exposed frontend. Configure frame-ancestors or X-Frame-Options at the actual frontend/proxy response boundary and verify it there. Open development-deployment gap. |
| M3-S05 / 10021 nosniff absent | 15; Low | Vite responses omit the header while Django responses carry nosniff. | Low hardening gap. Set consistent Content-Type and nosniff on the deployed frontend server. Open/contextual. |
| M3-S06 / 10036 server version disclosure | 87; Low | Development server response headers advertise implementation/version information. | Low information exposure. Review/minimize unnecessary public version headers at the deployed server/proxy. Open development observation, not proof of an exploitable version. |
| Reviewed / 10010 Cookie No HttpOnly Flag | 3; Low | The identified cookie is csrftoken, which the React client reads to construct X-CSRFToken. Actual sessionid has HttpOnly. | Expected CSRF design here; do not blindly set HttpOnly on the CSRF cookie and break the client. Retain session HttpOnly and XSS defenses. No session-cookie HttpOnly defect confirmed. |
| Reviewed / 10096 Unix timestamp disclosure | 26; Low, low confidence | Ordinary application responses include numeric/date-like values. | Informational pending contextual review; no secret or exploitable disclosure demonstrated. Review individual fields against intended readership rather than removing legitimate dates. |
| Inventory / 10112 Session Management Response Identified | 3; Informational | ZAP recognizes authentication/session responses. | Inventory signal; not a defect by itself. Session attributes are assessed above. |
| Inventory / 10111 Authentication Request Identified | 2; Informational | ZAP recognizes normal login/authentication traffic. | Inventory signal; not a defect by itself. |
| Inventory / 10109 Modern Web Application | 15; Informational | The selected screens are JavaScript application documents. | Application characterization; not a vulnerability. |

An additional usability observation, **M3-S07**, is that the reviewer can see Send Shipment
although the server correctly refuses the write. Source
`src/frontend/src/pages/sales/SalesOrderShipmentDetail.tsx` hides the action using pending
state without a corresponding sales-order write-permission condition. Root cause: UI action
availability does not mirror the backend permission. Impact: a read-only user is offered an
action they cannot finish; severity Minor, proposed P3. Gate the UI action consistently while
retaining server enforcement. This is not an authorization bypass. FR09; risks P04/P06.

The security-control conclusion is bounded: role enforcement and CSRF rejection were
corroborated in the covered cases, session HttpOnly was observed, and Django response
hardening was observed. This does not establish protection for every object, route, role,
deployment or attack. Production TLS/proxy configuration, cross-object authorization and
repeated/concurrent operations remain outside these particular browser decisions.

## Reporting and disclosure

Each verified finding needs component, evidence, root cause, severity, impact, recommended
fix, requirement/risk links and triage status. Tool alerts need review before being counted
as confirmed defects. Follow [SECURITY.md](../../SECURITY.md) for upstream disclosure.
[AGENTS.md](../../AGENTS.md) forbids filing AI-generated issues and requires human review
before a PR. No issue, PR, external message or Git mutation is performed by this contribution.
Human-authored issue records and the team's CI/PR evidence remain part of the final package.
