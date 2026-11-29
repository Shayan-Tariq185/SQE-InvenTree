import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const sqe=fileURLToPath(new URL('../',import.meta.url));
const label=process.argv[2];
const member=process.argv.find(arg=>arg.startsWith('--member='))?.split('=')[1];
if(!label||!/^\w[\w-]*$/.test(label)||(member&&!['1','2','3'].includes(member)))throw Error('Run label and optional --member=1/2/3 required');
const directory=path.join(sqe,'evidence/browser',label);
const report=JSON.parse(fs.readFileSync(path.join(directory,'results.json')));
const execution=JSON.parse(fs.readFileSync(path.join(directory,'execution-status.json')));
const basis=JSON.parse(fs.readFileSync(path.join(directory,'run-basis.json')));
const sourceChecks=Object.entries(basis.sha256).filter(([file])=>file.startsWith('shared/')
 ||file.startsWith('tests/')||file.startsWith('../src/')).map(([file,expected])=>{
 const bytes=fs.readFileSync(path.resolve(sqe,file));
 const observed=crypto.createHash('sha256').update(bytes).digest('hex');
 return{file,expectedSha256:expected,observedSha256:observed,matches:observed===expected,
  normalizedLFHash:bytes.includes(0)?null:crypto.createHash('sha256').update(bytes.toString('utf8').replace(/\r\n/g,'\n')).digest('hex')};
});
function attachment(result,name){
 const item=result.attachments?.find(item=>item.name===name);
 if(!item)return null;
 if(item.body)return JSON.parse(Buffer.from(item.body,'base64').toString());
 if(item.path)return JSON.parse(fs.readFileSync(item.path,'utf8'));
 return null;
}
const cases=[];
function visit(suite){
 for(const spec of suite.specs??[])for(const test of spec.tests){
  const result=test.results.at(-1);
  cases.push({title:spec.title,file:spec.file,project:test.projectName,
   attempts:test.results.length,status:result.status,
   role:attachment(result,'verified-test-role'),cleanup:attachment(result,'cleanup-result')});
 }
 for(const child of suite.suites??[])visit(child);
}
for(const suite of report.suites)visit(suite);
const expected=[];
for(const owner of member?[member]:['1','2','3'])for(const usecase of ['01','02'])for(const flow of ['M','A1','A2','E1','E2'])expected.push(`UC-M${owner}-${usecase}-${flow}`);
const observed=cases.map(item=>item.title.match(/^UC-M[123]-0[12]-(?:M|A[12]|E[12])\b/)?.[0]).filter(Boolean);
const missing=expected.filter(id=>observed.filter(value=>value===id).length!==1);
const expectedCount=member?(member==='3'?13:10):33;
const summary={label,member:member??'all',expectedCount,total:cases.length,missingOrDuplicate:missing,
 passedCases:cases.filter(item=>item.status==='passed'&&item.attempts===1).length,
 allActorsNonStaff:cases.every(item=>item.role?.is_staff===false&&item.role?.is_superuser===false),
 allCleanupVerified:cases.every(item=>item.cleanup?.remaining===0),exitCode:execution.exitCode,
 runtimeSourceVerified:basis.runtimeSource?.status==='verified',
 sourceUnchanged:sourceChecks.every(item=>item.matches),sourceChecks,cases};
summary.passed=execution.exitCode===0&&summary.total===expectedCount&&!missing.length
 &&summary.passedCases===expectedCount&&summary.allActorsNonStaff&&summary.allCleanupVerified
 &&summary.runtimeSourceVerified&&summary.sourceUnchanged;
fs.writeFileSync(path.join(directory,'team-audit.json'),JSON.stringify(summary,null,2));
console.log(JSON.stringify({...summary,cases:undefined}));process.exitCode=summary.passed?0:1;
