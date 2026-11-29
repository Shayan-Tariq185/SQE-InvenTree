// Preserve the exact source identified by run hashes before later formatting/review edits.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const unit=JSON.parse(fs.readFileSync(path.join(root,'sqe/evidence/member1/m1-strong-06/source-hashes.json')));
for(const label of ['m1-mutation-initial-01','m1-mutation-final-01']){
 const directory=path.join(root,'sqe/evidence/member1',label,'source-snapshot');
 fs.mkdirSync(directory);
 const hashes=JSON.parse(fs.readFileSync(path.join(root,'sqe/evidence/member1',label,'source-hashes.json')));
 for(const [file,hash] of Object.entries(unit)){
  if(!file.endsWith('.py')||file.includes('/browser/'))continue;
  if(label.includes('initial')&&file.endsWith('test_source_decisions.py'))continue;
  hashes[file]=hash;
 }
 const archived=[];
 for(const [file,hash] of Object.entries(hashes)){
  const data=fs.readFileSync(path.join(root,file));
  if(crypto.createHash('sha256').update(data).digest('hex')!==hash)throw Error(`Source drift before snapshot: ${file}`);
  const destination=path.resolve(directory,`${file}.txt`);
  if(!destination.startsWith(directory+path.sep))throw Error('Unsafe snapshot path');
  fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,data,{flag:'wx'});
  archived.push({file,sha256:hash,snapshot:path.relative(directory,destination).replaceAll('\\','/')});
 }
 fs.writeFileSync(path.join(directory,'manifest.json'),JSON.stringify({label,
  note:'Byte-for-byte source snapshots. Core source hashes match the phase receipt; test hashes match the passing stronger baseline. Initial phase excludes the added source-decision module.',archived},null,2));
 console.log(`${label}: ${archived.length} exact source files archived`);
}
