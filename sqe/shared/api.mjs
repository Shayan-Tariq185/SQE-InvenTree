import { request } from '@playwright/test';
import { accounts, apiURL, baseURL } from './environment.mjs';

export async function seedApi() {
  const { username, password } = accounts.seed;
  return request.newContext({ baseURL: apiURL, extraHTTPHeaders: {
    Authorization: `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`
  } });
}

export async function allocateSeed(data, quantity = data.required) {
  const api = await seedApi();
  try {
    const response = await api.post(`/api/order/so/${data.order}/allocate/`, { data: {
      shipment: data.shipment,
      items: [{ line_item: data.line, stock_item: data.stock, quantity }]
    } });
    if (response.status() !== 201) throw new Error(`Seed allocation failed: ${response.status()} ${await response.text()}`);
  } finally { await api.dispose(); }
}

// Use the logged-in browser's real session and CSRF cookie for ordinary API actions.
export async function sessionRequest(page, method, route, data) {
  const cookies = await page.context().cookies(apiURL);
  const csrf = cookies.find(cookie => cookie.name === 'csrftoken')?.value;
  return page.context().request.fetch(`${apiURL}${route}`, {
    method, data, headers: { Origin: baseURL, ...(csrf ? { 'X-CSRFToken': csrf } : {}) }
  });
}
