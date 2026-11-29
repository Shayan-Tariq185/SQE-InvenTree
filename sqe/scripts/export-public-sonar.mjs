// Anonymous read-only export of a public Sonar project. Never substitutes for the CI gate.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const label=process.argv[2];
if(!label||!/^\w[\w-]*$/.test(label))throw Error('Fresh evidence label required');
const project='mahrukh-m_SQE-InvenTree';
const pullRequest=process.argv.find(arg=>arg.startsWith('--pull-request='))?.split('=')[1];
if(pullRequest&&!/^\d+$/.test(pullRequest))throw Error('Numeric pull request required');
const directory=path.join(root,'sqe/evidence/member1',label);
fs.mkdirSync(directory);
const entries=[];
async function get(file,endpoint,params={}){
 if(pullRequest&&['/api/qualitygates/project_status','/api/measures/component','/api/measures/component_tree','/api/issues/search'].includes(endpoint))params={...params,pullRequest};
 const url=new URL(endpoint,'https://sonarcloud.io');
 for(const [key,value]of Object.entries(params))url.searchParams.set(key,value);
 let response;try{response=await fetch(url,{signal:AbortSignal.timeout(30000),redirect:'error'});}catch{throw Error('Public Sonar transport failed; see retained completed responses');}
 const text=await response.text();let body;try{body=JSON.parse(text);}catch{body={unparsedResponse:text};}
 const record={requestedAt:new Date().toISOString(),url:url.href,httpStatus:response.status,authentication:'none; public project read',body};
 fs.writeFileSync(path.join(directory,file+'.json'),JSON.stringify(record,null,2),{flag:'wx'});
 entries.push({file:file+'.json',httpStatus:response.status});return record;
}
const metrics=['complexity','cognitive_complexity','duplicated_lines_density','code_smells','bugs','vulnerabilities','coverage','sqale_index','sqale_rating','reliability_rating','security_rating','ncloc'];
const values={};
try{
 await get('project','/api/components/show',{component:project});
 await get('analyses','/api/project_analyses/search',{project,ps:'10'});
 await get('quality-gate','/api/qualitygates/project_status',{projectKey:project});
 for(const metric of metrics){const record=await get('measure-'+metric,'/api/measures/component',{component:project,metricKeys:metric});values[metric]=record.body.component?.measures?.find(x=>x.metric===metric)??null;}
 await get('file-complexity','/api/measures/component_tree',{component:project,qualifiers:'FIL',metricKeys:'complexity,cognitive_complexity',ps:'500'});
 await get('complex-function-issues','/api/issues/search',{componentKeys:project,rules:'python:S1541',ps:'100'});
}finally{
 const summary={capturedAt:new Date().toISOString(),project,pullRequest:pullRequest??null,scope:pullRequest?'Public read of the specified PR analysis; project/analyses metadata remains default-branch context. Correlate with the actual CI run and revision.':'Latest public project/default-branch analysis as returned by Sonar; inspect analyses.json for exact revision/date. This is not execution of CI analysis or a passing-after gate demonstration.',metrics:values,requests:entries,allRequestsSucceeded:entries.length===17&&entries.every(x=>x.httpStatus===200),limitations:'Missing metrics remain null. File totals are not function complexity. Paging limits apply. Historical versus current CI analysis must be distinguished. Inspect returned rule IDs before assuming requested issue filters were honoured.'};
 fs.writeFileSync(path.join(directory,'summary.json'),JSON.stringify(summary,null,2),{flag:'wx'});
 console.log(JSON.stringify({directory,metrics:values,allRequestsSucceeded:summary.allRequestsSucceeded},null,2));
}
