import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { setTimeout } from 'node:timers/promises';
import { zap } from './zap-api.mjs';
import { accounts, sqeDir } from '../shared/environment.mjs';

const [label, exportLabel = label] = process.argv.slice(2);
if (!label || [label, exportLabel].some(value => !/^[a-z0-9_-]+$/.test(value))) throw new Error('Supply the completed browser run label and optional fresh export label');
const statusFile = path.join(sqeDir, 'evidence/browser', label, 'execution-status.json');
const status = JSON.parse(fs.readFileSync(fs.existsSync(statusFile) ? statusFile
  : path.join(sqeDir, 'evidence/browser', label, 'interruption.json'), 'utf8'));
const output = path.join(sqeDir, 'evidence/security', exportLabel);
const privateOutput = path.join(sqeDir, '.runtime/zap-observations', exportLabel);
fs.mkdirSync(output);
fs.mkdirSync(privateOutput, { recursive: true });
let queue;
for (let count = 0; count < 120; count++) {
  queue = await zap('pscan', 'view', 'recordsToScan');
  if (Number(queue.recordsToScan) === 0) break;
  await setTimeout(1000);
}
if (Number(queue.recordsToScan) !== 0) throw new Error('Passive queue did not drain; reports are incomplete');
console.log('Passive queue drained:', queue.recordsToScan);
const alerts = [];
for (let start = 0; start < 10000; start += 100) {
  const page = await zap('alert', 'view', 'alerts', { start, count: 100 });
  alerts.push(...page.alerts);
  console.log('Collected alert entries:', alerts.length);
  if (page.alerts.length < 100) break;
}
const messages = [];
for (let start = 0; start < 10000; start += 25) {
  const page = await zap('core', 'view', 'messages', { baseurl: 'http://localhost:8000/api/order/', start, count: 25 });
  messages.push(...page.messages);
  console.log('Collected workflow message entries:', messages.length);
  if (page.messages.length < 25) break;
}
const rawAlerts = JSON.stringify(alerts, null, 2);
const rawMessages = JSON.stringify(messages, null, 2);
fs.writeFileSync(path.join(privateOutput, 'alerts.raw.json'), rawAlerts);
fs.writeFileSync(path.join(privateOutput, 'workflow-messages.raw.json'), rawMessages);
const secrets = Object.values(accounts).flatMap(account => [account.password, encodeURIComponent(account.password),
  Buffer.from(`${account.username}:${account.password}`).toString('base64')]);
secrets.push(fs.readFileSync(path.join(sqeDir, '.runtime/zap/api-key.txt'), 'utf8').trim());
for (const message of messages) {
  const cookieHeader = message.requestHeader.match(/^cookie:\s*(.*)$/im)?.[1] || '';
  for (const item of cookieHeader.split(';')) {
    const cleaned = item.trim();
    const value = cleaned.slice(cleaned.indexOf('=') + 1).trim();
    if (value.length >= 16) secrets.push(value);
  }
}
function redact(text) {
  for (const secret of secrets) if (secret) text = text.replaceAll(secret, '[REDACTED PRIVATE VALUE]');
  return text.replace(/((?:sessionid|csrftoken)=)[^;\s"\\]+/gi, '$1[REDACTED COOKIE VALUE]');
}
function relevant(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname === 'localhost' && ((parsed.port === '8000' && /^\/(api\/(order|auth)|auth\/)/.test(parsed.pathname))
      || (parsed.port === '5173' && parsed.pathname.startsWith('/web/sales/')));
  } catch { return false; }
}
// API pagination can overlap if the history changes while reading it. Preserve the raw
// responses above, but count each ZAP history/alert ID only once in the derived report.
const uniqueAlerts = [...new Map(alerts.map(alert => [alert.id, alert])).values()];
const uniqueMessages = [...new Map(messages.map(message => [message.id, message])).values()];
const includedAlerts = uniqueAlerts.filter(alert => relevant(alert.url));
fs.writeFileSync(path.join(output, 'alerts.redacted.json'), redact(JSON.stringify(includedAlerts, null, 2)));
const workflow = uniqueMessages.map(message => {
  const first = message.requestHeader.split(/\r?\n/)[0];
  const [method, target] = first.split(' ');
  const host = message.requestHeader.match(/^Host:\s*(.*)$/im)?.[1]?.trim();
  const url = target.startsWith('http') ? target : `http://${host}${target}`;
  return { id: message.id, method, url, responseStatus: Number(message.responseHeader.split(' ')[1]),
    csrfHeaderPresent: /^X-CSRFToken:/im.test(message.requestHeader),
    sessionCookiePresent: /(?:^|[;\s])sessionid=/.test(message.requestHeader),
    requestBody: message.requestBody, responseBody: message.responseBody,
    observedResponseHeaders: message.responseHeader.split(/\r?\n/).filter(line => /^(Content-Type|X-Frame-Options|X-Content-Type-Options|Referrer-Policy|Access-Control-Allow-Origin|Access-Control-Allow-Credentials|Content-Security-Policy):/i.test(line)) };
});
fs.writeFileSync(path.join(output, 'workflow-observations.json'), redact(JSON.stringify(workflow, null, 2)));
const groups = Object.values(includedAlerts.reduce((all, alert) => {
  const key = `${alert.pluginId}:${alert.alert}`;
  all[key] ||= { pluginId: alert.pluginId, alert: alert.alert, risk: alert.risk, confidence: alert.confidence, count: 0, urls: new Set() };
  all[key].count++; all[key].urls.add(alert.url); return all;
}, {})).map(group => ({ ...group, urls: [...group.urls] }));
const summary = { captured: new Date().toISOString(), browserRun: label, browserExitCode: status.exitCode,
  mode: await zap('core', 'view', 'mode'), version: await zap('core', 'view', 'version'),
  passiveQueue: queue, activeScans: await zap('ascan', 'view', 'scans'),
  spiderScans: await zap('spider', 'view', 'scans'), rawAlertCount: alerts.length,
  distinctAlertCount: uniqueAlerts.length, duplicateAlertEntries: alerts.length - uniqueAlerts.length,
  rawWorkflowMessageEntries: messages.length, duplicateWorkflowEntries: messages.length - uniqueMessages.length,
  relevantAlertInstances: includedAlerts.length, alertGroups: groups,
  filtering: 'Local /api/order, /api/auth, /auth and frontend /web/sales routes. Static development assets are excluded from relevant counts; complete raw alerts remain private.',
  workflowMessages: workflow.length,
  allocationPosts: workflow.filter(message => message.method === 'POST' && /\/allocate\/$/.test(message.url)).map(({ id, url, responseStatus }) => ({ id, url, responseStatus })),
  completionPosts: workflow.filter(message => message.method === 'POST' && /\/ship\/$/.test(message.url)).map(({ id, url, responseStatus }) => ({ id, url, responseStatus })),
  privacy: 'Public artifacts are explicitly redacted derivatives. Unedited raw API responses remain under ignored .runtime/zap-observations. No raw requests/cookies should be committed.',
  rawSha256: { alerts: crypto.createHash('sha256').update(rawAlerts).digest('hex'), messages: crypto.createHash('sha256').update(rawMessages).digest('hex') } };
fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify(summary, null, 2));
if (summary.mode.mode !== 'safe' || summary.activeScans.scans.length || summary.spiderScans.scans.length) throw new Error('Passive-only evidence check failed');
if (!summary.allocationPosts.length || !summary.completionPosts.length) throw new Error('ZAP did not observe both workflows');
console.log(JSON.stringify({ ...summary, alertGroups: groups.map(({ urls, ...group }) => group) }, null, 2));
