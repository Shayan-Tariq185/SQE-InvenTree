import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const sqe=fileURLToPath(new URL('../',import.meta.url));
const [label,...runs]=process.argv.slice(2);
if(!label||!runs.length||[label,...runs].some(value=>!/^\w[\w-]*$/.test(value)))throw Error('Fresh summary label and chronological run labels required');
const output=path.join(sqe,'evidence/verification',label);fs.mkdirSync(output);
const latest=new Map(),history=[];
function attachment(result,name){
 const item=result.attachments?.find(item=>item.name===name);
 if(!item)return null;
 return JSON.parse(item.body?Buffer.from(item.body,'base64').toString():fs.readFileSync(item.path,'utf8'));
}
for(const run of runs){
 const directory=path.join(sqe,'evidence/browser',run);
 const report=JSON.parse(fs.readFileSync(path.join(directory,'results.json')));
 const execution=JSON.parse(fs.readFileSync(path.join(directory,'execution-status.json')));
 const records=[];
 function visit(suite){
  for(const spec of suite.specs??[])for(const test of spec.tests){
   const id=spec.title.match(/^UC-M1-0[12]-(?:M|A[12]|E[12])\b/)?.[0];if(!id)continue;
   const result=test.results.at(-1);
   const record={id,title:spec.title,run,status:result.status,attempts:test.results.length,
    role:attachment(result,'verified-test-role'),cleanup:attachment(result,'cleanup-result'),
    errors:result.errors??[],sourceTest:spec.file};
   records.push(record);latest.set(id,record);
  }
  for(const child of suite.suites??[])visit(child);
 }
 report.suites.forEach(visit);history.push({run,execution,stats:report.stats,records});
}
const cases=[...latest.values()];
const expected=['01','02'].flatMap(usecase=>['M','A1','A2','E1','E2'].map(flow=>`UC-M1-${usecase}-${flow}`));
const summary={method:'Latest explicit execution per Member 1 flow ID across the supplied runs. Retains failed history; not a single clean full run. The reviewer exception was corrected after a real UI permission fix.',
 runs:history,total:cases.length,passed:cases.filter(item=>item.status==='passed'&&item.attempts===1).length,
 allActorsNonStaff:cases.every(item=>item.role?.is_staff===false&&item.role?.is_superuser===false),
 allCleanupVerified:cases.every(item=>item.cleanup?.remaining===0),
 missing:expected.filter(id=>!latest.has(id)),cases};
summary.accepted=summary.total===10&&summary.passed===10&&!summary.missing.length&&summary.allActorsNonStaff&&summary.allCleanupVerified;
fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify(summary,null,2));
console.log(JSON.stringify({...summary,runs:history.map(item=>({run:item.run,stats:item.stats})),cases:undefined}));
process.exitCode=summary.accepted?0:1;
