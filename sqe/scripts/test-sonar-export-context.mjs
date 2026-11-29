// Regression-test actual exporter HTTP requests with an explicit simulated service.
// No requests leave this process tree; all synthetic output stays under .runtime.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const run=String(Date.now());
const label=process.argv[2]??`sonar-export-context-${run}`;
if(!/^\w[\w-]*$/.test(label))throw Error('Safe fresh evidence label required');
const output=path.join(root,'sqe/.runtime/sonar-context-tests',run);
fs.mkdirSync(output,{recursive:true});
const preload=`
import fs from 'node:fs';
import path from 'node:path';
import {syncBuiltinESMExports} from 'node:module';
const oldMkdir=fs.mkdirSync,oldWrite=fs.writeFileSync;
const redirect=file=>typeof file==='string'&&file.replaceAll('\\\\','/').includes('/sqe/evidence/member1/')?path.join(process.env.SQE_TEST_OUTPUT,path.basename(file)):file;
fs.mkdirSync=(file,options)=>oldMkdir(redirect(file),options);
fs.writeFileSync=(file,data,options)=>oldWrite(redirect(file),data,options);
syncBuiltinESMExports();
const requests=[];
globalThis.fetch=async input=>{
 const url=new URL(input);const branch=url.searchParams.get('branch');const pr=url.searchParams.get('pullRequest');
 requests.push({endpoint:url.pathname,branch,pullRequest:pr});
 const matched=process.env.SQE_EXPECT_PR?pr===process.env.SQE_EXPECT_PR&&!branch:branch===process.env.SQE_EXPECT_BRANCH&&!pr;
 let body={};
 if(url.pathname.includes('/measures/component')&&!url.pathname.includes('component_tree'))body={component:{measures:matched?[{metric:url.searchParams.get('metricKeys'),value:'1'}]:[]}};
 if(url.pathname.includes('project_status'))body={projectStatus:{status:matched&&process.env.SQE_FORCE_NONE!=='1'?'OK':'NONE'}};
 return{status:200,text:async()=>JSON.stringify(body)};
};
process.on('exit',()=>oldWrite(path.join(process.env.SQE_TEST_OUTPUT,'requests.json'),JSON.stringify(requests)));
`;
const cases=[
 {name:'feature-push',event:'push',ref:'member3/browser-accessibility-security',branch:'member3/browser-accessibility-security'},
 {name:'main-push',event:'push',ref:'main',branch:'main'},
 {name:'pull-request',event:'pull_request',ref:'15/merge',pr:'15'},
 {name:'missing-gate-fails-closed',event:'push',ref:'main',branch:'main',none:true},
];
const results=[];
for(const test of cases){
 const target=path.join(output,test.name);fs.mkdirSync(target);
 const child=spawnSync(process.execPath,['--import','data:text/javascript;base64,'+Buffer.from(preload).toString('base64'),'sqe/scripts/export-sonar-evidence.mjs','simulated-'+test.name],{
  cwd:root,encoding:'utf8',windowsHide:true,env:{...process.env,SONAR_TOKEN:'synthetic-test-token',SONAR_PROJECT_KEY:'synthetic-test-project',SONAR_EXPORT_BRANCH:'',SONAR_EXPORT_PULL_REQUEST:test.pr??'',GITHUB_EVENT_NAME:test.event,GITHUB_REF_NAME:test.ref,SQE_TEST_OUTPUT:target,SQE_EXPECT_BRANCH:test.branch??'',SQE_EXPECT_PR:test.pr??'',SQE_FORCE_NONE:test.none?'1':'0'}});
 assert.equal(child.status,test.none?1:0,`Unexpected exporter status for ${test.name}: ${child.stderr}`);
 const requests=JSON.parse(fs.readFileSync(path.join(target,'requests.json')));
 assert.equal(requests.length,15);
 for(const request of requests){assert.equal(request.branch,test.branch??null);assert.equal(request.pullRequest,test.pr??null);}
 results.push({name:test.name,requestsChecked:requests.length,expectedExit:test.none?1:0,observedExit:child.status,passed:true});
}
const receipt={checkedAt:new Date().toISOString(),method:'Unit regression using an explicit simulated HTTP service; not real Sonar execution evidence. All fake responses remain in ignored .runtime.',cases:results,passed:true};
const destination=path.join(root,'sqe/evidence/checks',label+'.json');
fs.writeFileSync(destination,JSON.stringify(receipt,null,2),{flag:'wx'});
console.log(JSON.stringify(receipt,null,2));
