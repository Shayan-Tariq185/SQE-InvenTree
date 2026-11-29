// Source/tool-based causal diagrams; these are analysis figures, not test screenshots.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
const root=fileURLToPath(new URL('../../',import.meta.url));
const output=path.join(root,'sqe/evidence/defects/fishbones-01');fs.mkdirSync(output,{recursive:true});
const diagrams=[
 {id:'M3-A02',title:'Missing accessible names',effect:['Control purpose','not programmatically','identifiable'],causes:[['Component contract','Icon control can omit a name','No enforced accessible-name prop'],['Presentation','Visual icon / Tooltip describes action','Button itself lacks text or aria-label'],['Verification','TypeScript checks accept the markup','Full axe / Lighthouse detect button-name'],['Shared reuse','Pattern appears on both task screens','Multiple affected control occurrences']]},
 {id:'M3-A03',title:'Invalid tablist children',effect:['Invalid tablist','ownership / child','structure'],causes:[['DOM ownership','Tabs.List includes divider / control','Auxiliary children violate tablist contract'],['Composition','Navigation and utility controls grouped','Visual grouping crosses semantic boundary'],['Verification','Compilation accepts this structure','ARIA audit fails; main keyboard tasks pass'],['Shared reuse','Same PanelGroup pattern on both screens','One shared structure causes both findings']]},
];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const browser=await chromium.launch({headless:true});
try{for(const diagram of diagrams){
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="600"><defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="9" refY="4" orient="auto"><path d="M0,0 L9,4 L0,8" fill="#344054"/></marker></defs><rect width="1500" height="600" fill="white"/><g font-family="Arial,sans-serif"><text x="750" y="42" text-anchor="middle" font-size="29" font-weight="bold">${diagram.id}: ${esc(diagram.title)} — fishbone analysis</text><text x="750" y="78" text-anchor="middle" font-size="20">Major / P1 • requirement FR10 • risk P05 • observed source/tool factors</text><line x1="70" y1="300" x2="1215" y2="300" stroke="#344054" stroke-width="4" marker-end="url(#arrow)"/>`;
 const bones=[[85,130,400,300],[650,130,940,300],[85,465,400,300],[650,465,940,300]];
 for(let i=0;i<4;i++){const [x,y,toX,toY]=bones[i],c=diagram.causes[i];const top=i<2;svg+=`<line x1="${x+175}" y1="${top?y+78:y-48}" x2="${toX}" y2="${toY}" stroke="#175cd3" stroke-width="3"/><text x="${x}" y="${y}" font-size="23" font-weight="bold" fill="#175cd3">${esc(c[0])}</text><text x="${x}" y="${y+30}" font-size="19">${esc(c[1])}</text><text x="${x}" y="${y+57}" font-size="19">${esc(c[2])}</text>`;}
 svg+=`<rect x="1225" y="230" width="255" height="140" rx="10" fill="#fff1f0" stroke="#b42318" stroke-width="3"/>${diagram.effect.map((s,i)=>`<text x="1352" y="${270+i*30}" text-anchor="middle" font-size="22" font-weight="bold">${esc(s)}</text>`).join('')}<text x="750" y="570" text-anchor="middle" font-size="18">Historical human review/design decisions are unknown; this diagram does not invent process history.</text></g></svg>`;
 fs.writeFileSync(path.join(output,diagram.id+'.svg'),svg);
 const page=await browser.newPage({viewport:{width:1500,height:600},deviceScaleFactor:1});await page.setContent(svg);await page.screenshot({path:path.join(output,diagram.id+'.png')});await page.close();
 }}finally{await browser.close();}
fs.writeFileSync(path.join(output,'provenance.json'),JSON.stringify({generated:new Date().toISOString(),kind:'AI-assisted RCA figures, not execution screenshots',sources:['sqe/docs/findings.md: M3 A02 / A03 Five Whys','src/frontend/src/components/panels/PanelGroup.tsx','retained before/after full axe reports'],diagrams:diagrams.map(d=>d.id)},null,2));
console.log('Rendered separate source-based fishbones for both major accessibility findings.');
