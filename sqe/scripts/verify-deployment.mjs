// Observe an actual local deployment; no public hosting or external writes.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const label=process.argv[2];
if(!label||!/^\w[\w-]*$/.test(label))throw Error('Fresh deployment label required');
const output=path.join(root,'sqe/evidence/deployment',label);fs.mkdirSync(output,{recursive:true});
const file=path.join(output,'http-health.json');if(fs.existsSync(file))throw Error('Evidence exists');
const observations=[];
for(const url of ['http://localhost:8000/api/','http://localhost:5173/web/login']){
 const deadline=Date.now()+120000;let last;
 while(Date.now()<deadline){
  try{
   const response=await fetch(url,{signal:AbortSignal.timeout(5000)});
   if(response.status!==200)throw Error(`HTTP ${response.status}`);
   const body=await response.text();
   if(url.includes('5173')&&!body.includes('<html'))throw Error('Frontend did not serve HTML');
   observations.push({url,status:response.status,bytes:Buffer.byteLength(body),observedAt:new Date().toISOString()});last=null;break;
  }catch(error){last=error;await new Promise(resolve=>setTimeout(resolve,1000));}
 }
 if(last){fs.writeFileSync(file,JSON.stringify({passed:false,observations,error:String(last)},null,2));throw last;}
}
fs.writeFileSync(file,JSON.stringify({passed:true,scope:'Real ephemeral/local application HTTP deployment health; no external or production deployment claimed',observations},null,2));
console.log(JSON.stringify({passed:true,observations}));
