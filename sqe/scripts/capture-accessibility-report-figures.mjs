// Capture the top of retained genuine Lighthouse HTML reports; never rerun or edit results.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {chromium} from '@playwright/test';
const root=fileURLToPath(new URL('../../',import.meta.url));
const directory=path.join(root,'sqe/evidence/report-figures');
const manifest=[];
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1400,height:1000},deviceScaleFactor:1});
 for(const phase of ['before-steady','after'])for(const screen of ['allocation','completion']){
  const relative=`sqe/evidence/accessibility/${phase}/${screen}-lighthouse.html`;
  const source=path.join(root,relative);
  const target=path.join(directory,`${phase}-${screen}-lighthouse.png`);
  if(fs.existsSync(target))throw Error('Never overwrite a retained screenshot');
  await page.goto(pathToFileURL(source).href,{waitUntil:'load'});
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:target,fullPage:false});
  manifest.push({source:relative,sourceSha256:crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex'),screenshot:path.relative(root,target).replaceAll('\\','/'),sha256:crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex'),method:'Unaltered 1400x1000 viewport screenshot of retained HTML report, no new scan'});
 }
}finally{await browser.close();}
fs.writeFileSync(path.join(directory,'lighthouse-figure-manifest.json'),JSON.stringify({prepared:new Date().toISOString(),figures:manifest},null,2),{flag:'wx'});
console.log('Captured all four retained Lighthouse reports; original report bytes unchanged.');
