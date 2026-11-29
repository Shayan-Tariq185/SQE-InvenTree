// Wait for the existing initial run, then execute independent stronger checks in order.
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const initial=path.join(root,'sqe/evidence/member1/m1-mutation-initial-01');
const stateFile=path.join(root,'sqe/.runtime/member1-mutation-progress.json');
function state(stage){fs.writeFileSync(stateFile,JSON.stringify({stage,time:new Date().toISOString()},null,2));console.log(stage);}
function execute(script,args,allowThresholdFailure=false){
 return new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,[`sqe/scripts/${script}`,...args],{cwd:root,stdio:'inherit',windowsHide:true});
  child.on('close',code=>code===0||allowThresholdFailure?resolve(code):reject(Error(`${script} failed (${code})`)));
 });
}
state('Waiting for initial mutation execution and restoration evidence');
const started=Date.now();
while(!['summary.json','results.json','restored-baseline.json','inventory.json'].every(file=>fs.existsSync(path.join(initial,file)))){
 if(Date.now()-started>3600000)throw Error('Initial run did not finish within one hour');
 await new Promise(resolve=>setTimeout(resolve,1000));
}
const read=file=>JSON.parse(fs.readFileSync(path.join(initial,file)));
if(!read('baseline.json').passed||!read('restored-baseline.json').passed
 ||read('results.json').length!==read('inventory.json').length)throw Error('Initial baseline or restoration/inventory failed');
state('Reviewing initial mutation outcomes; a below-target initial score is retained');
await execute('review-member1-mutation.mjs',['m1-mutation-initial-01'],true);
const review=read('reviewed-summary.json');
if(review.counts['needs-review'])throw Error('Initial exceptions need review before continuing');
state('Running stronger regression suite');
await execute('run-member1-unit.mjs',['m1-strong-06']);
await execute('export-member1-coverage.mjs',['m1-strong-06']);
await execute('summarize-member1-coverage.mjs',['m1-strong-06','--allow-documented-defense']);
state('Running final complete mutation inventory against stronger suite');
await execute('run-member1-mutation.mjs',['final','m1-mutation-final-01','--review']);
state('Final mutation gate passed; reports preserved. Integrated browser/API checks remain separate.');
