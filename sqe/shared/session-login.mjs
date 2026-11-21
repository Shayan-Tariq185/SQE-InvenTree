import { accounts, apiURL, baseURL } from './environment.mjs';

// Real allauth session preparation. Use the UI login helper when login itself is the test goal.
export async function loginWithSession(page, role = 'operator') {
  if (!['operator', 'reviewer'].includes(role)) throw new Error('Choose a non-staff test role');
  const context = page.context();
  const discovery = await context.request.get(`${apiURL}/api/auth/v1/auth/session`);
  if (![200, 401].includes(discovery.status())) throw new Error(`Session discovery returned ${discovery.status()}`);
  const csrf = (await context.cookies(apiURL)).find(cookie => cookie.name === 'csrftoken')?.value;
  if (!csrf) throw new Error('Real session endpoint did not issue a CSRF cookie');
  const response = await context.request.post(`${apiURL}/api/auth/v1/auth/login`, {
    data: accounts[role], headers: { Origin: baseURL, 'X-CSRFToken': csrf }
  });
  if (response.status() !== 200) throw new Error(`Local session login returned HTTP ${response.status()}`);
  await page.goto(`${baseURL}/web/home`);
  await page.getByRole('button', { name: 'navigation-menu' }).waitFor({ timeout: 30000 });
}
