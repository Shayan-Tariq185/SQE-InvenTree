// Continue read-only verification/report preparation after the background browser run.
// No Git mutations, publication, issue creation or deployment is performed.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const label=process.argv[2];
if(!label||!/^\w[\w-]*$/.test(label))throw Error('Run label required');
const progress=path.join(root,'sqe/.runtime/finalization-progress.json');
const output=path.join(root,'sqe/.runtime',`${label}-finalization.log`);
const log=fs.openSync(output,'wx');
function state(status,extra={}){fs.writeFileSync(progress,JSON.stringify({updated:new Date().toISOString(),label,status,...extra},null,2));}
async function run(script,...args){
 state(`Running ${script}`);
 const code=await new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,[`sqe/scripts/${script}`,...args],{cwd:root,windowsHide:true,stdio:['ignore',log,log]});
  child.on('error',reject);child.on('close',resolve);
 });
 if(code!==0)throw Error(`${script} exited ${code}; preserved ${output}`);
}
try{
 const statusFile=path.join(root,'sqe/evidence/browser',label,'execution-status.json');
 const deadline=Date.now()+3*60*60*1000;
 state('Waiting for combined browser execution');
 while(!fs.existsSync(statusFile)){
  if(Date.now()>deadline)throw Error('No completed browser report within three hours');
  await new Promise(resolve=>setTimeout(resolve,15000));
 }
 await run('verify-team-browser.mjs',label);
 await run('build-team-report.mjs');
 await run('validate-team-report.mjs');
 await run('render-team-report.mjs');
 state('Browser accepted; report generated and rendered. Human visual review, final handoff/package and account-owner steps remain.');
}catch(error){state('Stopped: verification or preparation needs review',{error:error.message});process.exitCode=1;}
finally{fs.closeSync(log);}
