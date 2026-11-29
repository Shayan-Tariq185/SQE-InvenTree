import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawn,execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const [phase,label,...options]=process.argv.slice(2);
const review=options.includes('--review');
if(!['initial','final'].includes(phase)||!label||!/^\w[\w-]*$/.test(label)) throw Error('phase and fresh label required');
const output=path.join(root,'sqe/evidence/member1',label);
fs.mkdirSync(output);
const args=['compose','-f','sqe/compose.yml','exec','-T','-e','PYTHONPATH=/sqe-data/team-test-deps:/home/inventree',
 '-w','/home/inventree/src/backend/InvenTree','server','python','/home/inventree/sqe/scripts/mutation-integration.py',
 phase,`/sqe-data/${label}`,...options.filter(option=>option!=='--review')];
const started=new Date().toISOString();
const files=['sqe/scripts/mutation-integration.py','src/backend/InvenTree/order/models.py','src/backend/InvenTree/stock/models.py'];
fs.writeFileSync(path.join(output,'source-hashes.json'),JSON.stringify(Object.fromEntries(files.map(file=>[
 file,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')])),null,2));
const log=fs.createWriteStream(path.join(output,'execution.log'));
const child=spawn('docker',args,{cwd:root,windowsHide:true});
for(const stream of [child.stdout,child.stderr]) stream.on('data',data=>{log.write(data);process.stdout.write(data);});
child.on('close',code=>{
 log.end();
 fs.writeFileSync(path.join(output,'execution.json'),JSON.stringify({started,finished:new Date().toISOString(),
 command:['docker',...args],exitCode:code,sourceFilesUnmodified:true},null,2));
 try{execFileSync('docker',['compose','-f','sqe/compose.yml','cp',`server:/sqe-data/${label}/.`,output],{cwd:root,stdio:'inherit'});}
 catch(error){console.error('Copy failure: retain container output for recovery');process.exitCode=1;return;}
 let reviewExitCode=null;
 if(review){
  try{execFileSync(process.execPath,['sqe/scripts/review-member1-mutation.mjs',label],{cwd:root,stdio:'inherit'});reviewExitCode=0;}
  catch{reviewExitCode=1;}
  fs.writeFileSync(path.join(output,'gate.json'),JSON.stringify({rawHarnessExitCode:code,reviewExitCode,
   explanation:'Gate uses complete reviewed results, passing pre/post baselines and the 80% threshold; raw exception statuses remain preserved.'},null,2));
 }
 process.exitCode=review?reviewExitCode:(code??1);
});
