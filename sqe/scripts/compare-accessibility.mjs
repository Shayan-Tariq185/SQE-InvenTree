import fs from 'node:fs';
import path from 'node:path';
import { sqeDir } from '../shared/environment.mjs';

const [before = 'before-steady', after = 'after', label = 'comparison'] = process.argv.slice(2);
for (const value of [before, after, label]) if (!/^[a-z0-9-]+$/.test(value)) throw new Error('Use simple evidence labels');
const directory = path.join(sqeDir, 'evidence/accessibility', label);
fs.mkdirSync(directory);
const load = (phase, screen, tool) => JSON.parse(fs.readFileSync(path.join(sqeDir, 'evidence/accessibility', phase, `${screen}-${tool}.json`), 'utf8'));

function findings(phase, screen) {
  const axe = load(phase, screen, 'axe');
  const lh = load(phase, screen, 'lighthouse');
  const map = new Map();
  for (const violation of axe.violations) map.set(violation.id, {
    id: violation.id, screen, description: violation.help, impact: violation.impact,
    tools: ['axe'], axeElements: violation.nodes.map(node => ({ target: node.target, html: node.html, explanation: node.failureSummary })),
    lighthouseElements: []
  });
  for (const audit of Object.values(lh.audits).filter(audit => audit.score !== null && audit.score < 1 && audit.scoreDisplayMode !== 'informative')) {
    const entry = map.get(audit.id) || { id: audit.id, screen, description: audit.title, impact: 'review category and user impact', tools: [], axeElements: [], lighthouseElements: [] };
    entry.tools.push('lighthouse');
    entry.lighthouseElements = (audit.details?.items || []).map(item => ({ selector: item.node?.selector, snippet: item.node?.snippet, explanation: item.node?.explanation, url: item.url }));
    entry.lighthouseDescription = audit.description;
    map.set(audit.id, entry);
  }
  return [...map.values()];
}

const result = { countingUnit: 'One audit/rule per screen. Overlapping axe and Lighthouse findings count once; every tool-reported element remains listed separately.',
  before, after, screens: {} };
for (const screen of ['allocation', 'completion']) {
  const initial = findings(before, screen);
  const final = findings(after, screen);
  const beforeIds = new Set(initial.map(f => f.id));
  const afterIds = new Set(final.map(f => f.id));
  const lhBefore = load(before, screen, 'lighthouse');
  const lhAfter = load(after, screen, 'lighthouse');
  result.screens[screen] = { beforeFindings: initial, afterFindings: final,
    counts: { before: initial.length, after: final.length, overlapBefore: initial.filter(f => f.tools.length === 2).length,
      overlapAfter: final.filter(f => f.tools.length === 2).length },
    resolved: [...beforeIds].filter(id => !afterIds.has(id)), new: [...afterIds].filter(id => !beforeIds.has(id)),
    scores: Object.fromEntries(Object.keys(lhBefore.categories).map(key => [key, { before: lhBefore.categories[key].score, after: lhAfter.categories[key].score }])) };
}
fs.writeFileSync(path.join(directory, 'findings.json'), JSON.stringify(result, null, 2));
const fixed = result.screens.completion.beforeFindings.find(f => f.id === 'image-alt');
if (!fixed?.tools.includes('axe') || !fixed?.tools.includes('lighthouse') || result.screens.completion.afterFindings.some(f => f.id === 'image-alt')) {
  throw new Error('The chosen image-alt improvement was not verified by both tools');
}
console.log(JSON.stringify(Object.fromEntries(Object.entries(result.screens).map(([screen, value]) => [screen, { counts: value.counts, resolved: value.resolved, new: value.new, scores: value.scores }])), null, 2));
