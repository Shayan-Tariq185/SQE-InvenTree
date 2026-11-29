// Read actual Sonar API responses after analysis. Never print or save authentication.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const label=process.argv[2];
const token=process.env.SONAR_TOKEN?.trim();
const project=process.env.SONAR_PROJECT_KEY;
const host=process.env.SONAR_HOST_URL??'https://sonarcloud.io';
const pullRequest=process.env.SONAR_EXPORT_PULL_REQUEST||undefined;
// PR scans and branch scans are different Sonar contexts. A feature-branch push
// must never read the default branch's missing or historical gate/metrics.
const branch=pullRequest?undefined:(process.env.SONAR_EXPORT_BRANCH||process.env.GITHUB_REF_NAME||undefined);
if(!label||!/^\w[\w-]*$/.test(label)||!token||!project)throw Error('Fresh label, SONAR_TOKEN and actual SONAR_PROJECT_KEY required; do not put credentials in CLI arguments');
const origin=new URL(host);
if(origin.protocol!=='https:'||origin.username||origin.password)throw Error('A verified HTTPS Sonar origin is required');
const directory=path.join(root,'sqe/evidence/member1',label);
fs.mkdirSync(directory);
const started=new Date().toISOString();
const queries=[];
async function get(file,endpoint,params){
 const url=new URL(endpoint,origin);
 for(const [key,value]of Object.entries(params))if(value!==undefined)url.searchParams.set(key,String(value));
 let response;
 try{
  response=await fetch(url,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(30000),redirect:'error'});
 }catch{
  throw Error(`Sonar transport failed for ${file}; authentication/request internals are not printed`);
 }
 const text=await response.text();
 if(text.includes(token))throw Error('Response contains authentication material; refused to save it');
 let body;try{body=JSON.parse(text);}catch{body={unparsedResponse:text};}
 const record={requestedAt:new Date().toISOString(),url:url.href,httpStatus:response.status,body};
 fs.writeFileSync(path.join(directory,file+'.json'),JSON.stringify(record,null,2),{flag:'wx'});
 queries.push({file:file+'.json',httpStatus:response.status});
 return record;
}
const metrics=['complexity','cognitive_complexity','duplicated_lines_density','code_smells','bugs',
 'vulnerabilities','coverage','sqale_index','sqale_rating','reliability_rating','security_rating','ncloc'];
const availability={};
let gate;
try{
 for(const metric of metrics){
  const result=await get('measure-'+metric,'/api/measures/component',{component:project,metricKeys:metric,pullRequest,branch});
  availability[metric]={httpStatus:result.httpStatus,
   returned:result.body.component?.measures?.find(item=>item.metric===metric)??null};
 }
 gate=await get('quality-gate','/api/qualitygates/project_status',{projectKey:project,pullRequest,branch});
 await get('file-complexity','/api/measures/component_tree',{component:project,qualifiers:'FIL',
  metricKeys:'complexity,cognitive_complexity',ps:500,pullRequest,branch});
 await get('issues-page-1','/api/issues/search',{componentKeys:project,ps:500,p:1,pullRequest,branch});
}finally{
 const summary={started,finished:new Date().toISOString(),host:origin.origin,project,
  pullRequest:pullRequest??null,branch:branch??null,githubRevision:process.env.GITHUB_SHA??null,nodeVersion:process.version,availability,queries,
  gateStatus:gate?.body.projectStatus?.status??null,
  allRequestsSucceeded:queries.length===metrics.length+3&&queries.every(item=>item.httpStatus===200),
  limitations:'Missing measures remain null, never zero. File complexity is not function complexity. Issue/file pages have a 500-record limit; inspect paging totals before claiming complete inventory. Project/PR scope is explicit. No function-level Sonar/manual comparison is inferred.'};
 fs.writeFileSync(path.join(directory,'summary.json'),JSON.stringify(summary,null,2),{flag:'wx'});
 console.log(JSON.stringify({directory,gateStatus:summary.gateStatus,allRequestsSucceeded:summary.allRequestsSucceeded,
  unavailableMetrics:Object.entries(availability).filter(([,result])=>!result.returned).map(([metric])=>metric)}));
 if(!summary.allRequestsSucceeded||summary.gateStatus!=='OK')process.exitCode=1;
}
