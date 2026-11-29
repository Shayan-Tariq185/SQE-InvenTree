import { execFileSync } from 'node:child_process';
import { test, expect } from '@playwright/test';
import { accounts, apiURL, baseURL, login, scenario, seed, sqeDir } from '../../shared/environment.mjs';
import { allocateSeed } from '../../shared/api.mjs';
import { loginWithSession } from '../../shared/session-login.mjs';

test('M2 setup diagnostic: session login, current user, snapshot and teardown', async ({ page, browser }, info) => {
  test.setTimeout(600000);
  const summary: Record<string, unknown> = {
    origins: { frontend: new URL(baseURL).origin, api: new URL(apiURL).origin },
    navigationExpectedBySharedHelper: `${baseURL}/web/home`,
  };
  const context = page.context();
  const before = await context.request.get(`${apiURL}/api/auth/v1/auth/session`);
  const beforeCookies = await context.cookies(apiURL);
  const csrf = beforeCookies.find(cookie => cookie.name === 'csrftoken');
  summary.sessionDiscovery = { status: before.status(), csrfCookiePresent: Boolean(csrf) };
  const loginResponse = await context.request.post(`${apiURL}/api/auth/v1/auth/login`, {
    data: accounts.operator,
    headers: { Origin: baseURL, 'X-CSRFToken': csrf?.value ?? '' },
  });
  const afterLoginCookies = await context.cookies(apiURL);
  summary.sessionLogin = {
    status: loginResponse.status(), redirectedUrl: loginResponse.url(),
    cookieNames: afterLoginCookies.map(cookie => cookie.name).sort(),
    sessionCookiePresent: afterLoginCookies.some(cookie => cookie.name === 'sessionid'),
    cookieOrigins: afterLoginCookies.map(cookie => ({ name: cookie.name, domain: cookie.domain, path: cookie.path,
      secure: cookie.secure, sameSite: cookie.sameSite })),
  };
  const directIdentity = await context.request.get(`${apiURL}/api/user/me/?roles=true`);
  let directBody: Record<string, unknown> = {};
  if (directIdentity.ok()) {
    const identity = await directIdentity.json();
    directBody = { authenticated: Boolean(identity.username), is_staff: identity.is_staff,
      is_superuser: identity.is_superuser, roleCount: Array.isArray(identity.roles) ? identity.roles.length : null };
  }
  summary.currentUserAfterSessionLogin = { status: directIdentity.status(), identity: directBody };

  const helperContext = await browser.newContext();
  const helperPage = await helperContext.newPage();
  const observedUserResponses: Array<{ status: number; pathname: string }> = [];
  helperPage.on('response', response => {
    if (/\/api\/(?:user\/me|auth\/v1\/auth\/session)/.test(new URL(response.url()).pathname)) {
      observedUserResponses.push({ status: response.status(), pathname: new URL(response.url()).pathname });
    }
  });
  let helperError: string | null = null;
  try { await loginWithSession(helperPage, 'operator'); }
  catch (error) { helperError = error instanceof Error ? error.name : 'UnknownError'; }
  const helperCurrentUser = await helperContext.request.get(`${apiURL}/api/user/me/?roles=true`);
  summary.sharedSessionHelper = { navigationUrl: helperPage.url(), navVisible: await helperPage.getByRole('button', { name: 'navigation-menu' }).isVisible().catch(() => false),
    loginFormVisible: await helperPage.getByText('Login', { exact: true }).isVisible().catch(() => false), helperError,
    currentUserStatus: helperCurrentUser.status(),
    frontendUserResponses: observedUserResponses };
  await helperContext.close();

  const comparisonContext = await browser.newContext();
  const comparisonPage = await comparisonContext.newPage();
  const uiLoginResponses: number[] = [];
  comparisonPage.on('response', response => {
    if (response.url().endsWith('/api/auth/v1/auth/login') && response.request().method() === 'POST') {
      uiLoginResponses.push(response.status());
    }
  });
  let uiError: string | null = null;
  try { await login(comparisonPage, 'operator'); }
  catch (error) { uiError = error instanceof Error ? error.name : 'UnknownError'; }
  const uiIdentityResponse = await comparisonContext.request.get(`${apiURL}/api/user/me/?roles=true`);
  summary.knownUiLoginComparison = { navigationUrl: comparisonPage.url(), navVisible:
    await comparisonPage.getByRole('button', { name: 'navigation-menu' }).isVisible().catch(() => false),
    loginFormVisible: await comparisonPage.getByText('Login', { exact: true }).isVisible().catch(() => false),
    loginStatuses: uiLoginResponses, currentUserStatus: uiIdentityResponse.status(), helperError: uiError };
  await comparisonContext.close();

  const compose = execFileSync('docker', ['compose', '-f', 'compose.yml', 'ps', '--format', 'json'],
    { cwd: sqeDir, encoding: 'utf8', timeout: 30000 }).trim().split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
  const services = compose.map((service: Record<string, unknown>) =>
    ({ service: service.Service, state: service.State, status: service.Status, health: service.Health }));
  summary.composeServices = services;

  let fixtureName: string | null = null;
  try {
    const fixture = seed();
    fixtureName = fixture.name;
    summary.seed = { completed: true, name: fixture.name,
      ids: { order: fixture.order, line: fixture.line, stock: fixture.stock, shipment: fixture.shipment } };
    const snapshot = scenario('snapshot', fixture.name);
    summary.snapshot = { completed: true, name: snapshot.name,
      counts: { orders: snapshot.orders?.length, allocations: snapshot.allocations?.length,
        shipments: snapshot.shipments?.length } };
    await allocateSeed(fixture);
    const allocated = scenario('snapshot', fixture.name);
    summary.allocatedSnapshot = { allocationCount: allocated.allocations?.length,
      allocation: allocated.allocations?.map((item: Record<string, unknown>) =>
        ({ pk: item.pk, item_id: item.item_id, line_id: item.line_id, shipment_id: item.shipment_id, quantity: item.quantity })) };
    const tableResponses: Array<{ status: number; pathname: string; search: string; method: string }> = [];
    page.on('response', response => {
      const url = new URL(response.url());
      if (/\/api\/order\/so-allocation\//.test(url.pathname)) {
        tableResponses.push({ status: response.status(), pathname: url.pathname, search: url.search,
          method: response.request().method() });
      }
    });
    const tableResponsePromise = page.waitForResponse(response => {
      const url = new URL(response.url());
      return response.request().method() === 'GET' && /\/api\/order\/so-allocation\//.test(url.pathname)
        && url.searchParams.get('order') === String(fixture.order);
    }, { timeout: 90000 });
    await page.goto(`${baseURL}/web/sales/sales-order/${fixture.order}/allocations`);
    const tableResponse = await tableResponsePromise;
    const payload = await tableResponse.json();
    const payloadRows = Array.isArray(payload) ? payload : payload.results;
    const row = page.getByRole('row').filter({ hasText: fixture.name });
    const rowVisible = await row.isVisible().catch(() => false);
    const renderedRows = await page.getByRole('row').allInnerTexts();
    summary.allocationTable = { url: page.url(), rowVisible, renderedRows, tableResponses,
      responseStatus: tableResponse.status(), responseCount: payloadRows?.length,
      responseRecords: payloadRows?.map((item: Record<string, any>) => ({ pk: item.pk, line: item.line,
        item: item.item, item_name: item.item_detail?.name, part_name: item.part_detail?.name,
        order: item.order, order_reference: item.order_detail?.reference, quantity: item.quantity })) };
    await info.attach('seeded-allocation-table-diagnostic', {
      body: JSON.stringify(summary.allocationTable, null, 2), contentType: 'application/json',
    });
    await expect(row).toBeVisible({ timeout: 90000 });
  } catch (error) {
    const e = error as NodeJS.ErrnoException & { killed?: boolean; signal?: string };
    summary.fixtureError = { name: e.name, code: e.code, syscall: e.syscall, killed: e.killed, signal: e.signal };
  } finally {
    if (fixtureName) {
      const cleanup = scenario('cleanup', fixtureName);
      summary.cleanup = { name: cleanup.name, remaining: cleanup.remaining };
      expect(cleanup.remaining).toBe(0);
    }
  }
  await info.attach('sanitized-setup-diagnostic', { body: JSON.stringify(summary, null, 2), contentType: 'application/json' });
  expect(services.some((service: { service?: string; state?: string; health?: string }) =>
    service.service === 'server' && service.state === 'running')).toBe(true);
});
