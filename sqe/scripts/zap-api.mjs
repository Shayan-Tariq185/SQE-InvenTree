import fs from 'node:fs';
import { setTimeout } from 'node:timers/promises';

const key = fs.readFileSync(new URL('../.runtime/zap/api-key.txt', import.meta.url), 'utf8').trim();
export async function zap(component, kind, name, params = {}) {
  const url = new URL(`http://127.0.0.1:8080/JSON/${component}/${kind}/${name}/`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, String(value)));
  let response;
  let data;
  try {
    response = await fetch(url, { headers: { 'X-ZAP-API-Key': key }, signal: AbortSignal.timeout(30000) });
    data = await response.json();
  } catch (error) {
    // Identify the operation without exposing the API key or request parameters.
    throw new Error(`ZAP ${component}/${kind}/${name} failed: ${error.name}`, { cause: error });
  }
  if (!response.ok || data.code) throw new Error(`ZAP ${component}/${name}: ${JSON.stringify(data)}`);
  return data;
}

export async function configurePassive() {
  let ready = false;
  for (let count = 0; count < 120; count++) {
    try { await zap('core', 'view', 'version'); ready = true; break; }
    catch { await setTimeout(1000); }
  }
  if (!ready) throw new Error('ZAP API did not become ready');
  await zap('core', 'action', 'setMode', { mode: 'safe' });
  await zap('ascan', 'action', 'disableAllScanners');
  await zap('network', 'action', 'setHttpProxy', { host: 'host.docker.internal', port: 8091 });
  await zap('network', 'action', 'setHttpProxyEnabled', { enabled: true });
  const contextName = 'SQE-workflows';
  const contexts = await zap('context', 'view', 'contextList');
  if (!contexts.contextList.includes(contextName)) {
    await zap('context', 'action', 'newContext', { contextName });
    await zap('context', 'action', 'includeInContext', { contextName,
      regex: 'http://localhost:8000/(api/(order|auth)/.*|auth/.*)' });
    await zap('context', 'action', 'includeInContext', { contextName,
      regex: 'http://localhost:5173/web/sales/.*' });
  }
  await zap('context', 'action', 'setContextInScope', { contextName, booleanInScope: true });
  await zap('pscan', 'action', 'setScanOnlyInScope', { onlyInScope: true });
  const result = { version: await zap('core', 'view', 'version'), mode: await zap('core', 'view', 'mode'),
    passiveScanners: await zap('pscan', 'view', 'scanners'),
    scope: await zap('context', 'view', 'context', { contextName }),
    upstreamExclusions: await zap('network', 'view', 'getHttpProxyExclusions') };
  if (result.mode.mode !== 'safe') throw new Error('ZAP must remain in safe mode');
  if (!result.passiveScanners.scanners?.length) throw new Error('No passive scan rules are installed');
  return result;
}
if (process.argv[2] === 'configure') console.log(JSON.stringify(await configurePassive(), null, 2));
