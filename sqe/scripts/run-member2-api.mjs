import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const label=process.argv[2];
if(!label||!/^\w[\w-]*$/.test(label))throw Error('Fresh run label required');
const output=path.join(root,'sqe/evidence/member2',label);fs.mkdirSync(output);
const args=['compose','-f','sqe/compose.yml','exec','-T','server','python','sqe/tests/member2/test_m2_api.py'];
const started=new Date().toISOString();let stdout='',stderr='';
const child=spawn('docker',args,{cwd:root,windowsHide:true});
child.stdout.on('data',data=>{stdout+=data;});
child.stderr.on('data',data=>{stderr+=data;});
child.on('close',code=>{
 fs.writeFileSync(path.join(output,'stdout.log'),stdout);
 fs.writeFileSync(path.join(output,'stderr.log'),stderr);
 fs.writeFileSync(path.join(output,'execution.json'),JSON.stringify({started,finished:new Date().toISOString(),command:['docker',...args],exitCode:code},null,2));
 try{
  const start=stdout.indexOf('{');const result=JSON.parse(stdout.slice(start));
  fs.writeFileSync(path.join(output,'regression.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify({collected:result.collected,counts:result.counts}));
 }catch(error){console.error('No valid complete API report; raw logs retained');process.exitCode=1;return;}
 process.exitCode=code??1;
});
