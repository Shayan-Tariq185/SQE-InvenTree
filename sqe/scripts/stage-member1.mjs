// Materialize only new M1 files for local verification. Never overwrite an existing file.
// This reads Git objects; it does not change branches, index, history or remotes.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const ref = 'origin/member1/code-quality-unit-mutation-ci';
const head = execFileSync('git', ['rev-parse', ref], {cwd:root,encoding:'utf8'}).trim();
const files = execFileSync('git', ['diff','--name-only','--diff-filter=A','HEAD',head], {cwd:root,encoding:'utf8'}).trim().split('\n').filter(Boolean);
const label=process.argv[2]??'staged-source';
if(!/^\w[\w-]*$/.test(label))throw Error('Safe fresh receipt label required');
const added=[];
for (const file of files) {
  const destination=path.resolve(root,file);
  if (!destination.startsWith(root)) throw new Error('Path outside workspace');
  if (fs.existsSync(destination)) continue;
  const data=execFileSync('git',['show',`${head}:${file}`],{cwd:root,maxBuffer:16*1024*1024});
  fs.mkdirSync(path.dirname(destination),{recursive:true});
  fs.writeFileSync(destination,data,{flag:'wx'});
  added.push(file);
}
const evidence=path.join(root,'sqe/evidence/member1/integration');
fs.mkdirSync(evidence,{recursive:true});
fs.writeFileSync(path.join(evidence,`${label}.json`),JSON.stringify({head,added,recordedAt:new Date().toISOString(),purpose:'Local integration verification; original M1 authorship retained. No Git mutation.'},null,2),{flag:'wx'});
console.log(`Materialized ${added.length} new files from ${head}`);
