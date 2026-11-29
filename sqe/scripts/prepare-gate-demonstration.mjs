// Prepare reviewable patches only. Never applies them or changes Git/source state.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const label=process.argv[2];
if(!label||!/^\w[\w-]*$/.test(label))throw Error('Fresh demonstration label required');
const target='src/backend/InvenTree/order/models.py';
const lines=fs.readFileSync(path.join(root,target),'utf8').split(/\r?\n/);
const index=lines.findIndex(line=>line.trim()==='if self.line.part is None:');
if(index<2||!lines[index+1].includes('Cannot allocate stock to a line without a part')
 ||!lines[index+2].includes('elif self.line.part != self.item.part:'))throw Error('Review changed source before preparing patches');
const fixed=lines.slice(index,index+3);
const baseline=[fixed[2].replace('elif ','if ')];
const prefix=lines.slice(index-2,index),suffix=lines.slice(index+3,index+5);
const directory=path.resolve(root,'..','submission-handoff',label);
fs.mkdirSync(directory,{recursive:true});
function patch(before,after){
 const body=[...prefix.map(line=>' '+line),...before.map(line=>'-'+line),
  ...after.map(line=>'+'+line),...suffix.map(line=>' '+line)];
 return [`diff --git a/${target} b/${target}`,`--- a/${target}`,`+++ b/${target}`,
  `@@ -${index-1},${prefix.length+before.length+suffix.length} +${index-1},${prefix.length+after.length+suffix.length} @@`,...body,''].join('\n');
}
fs.writeFileSync(path.join(directory,'retain-baseline-nullpart.patch'),patch(fixed,baseline),{flag:'wx'});
fs.writeFileSync(path.join(directory,'fix-nullpart.patch'),patch(baseline,fixed),{flag:'wx'});
fs.writeFileSync(path.join(directory,'README.txt'),`These patches support a genuine baseline-failure/fix PR demonstration.\nWAIT until local tests finish. The first patch retains the original nullable-part defect when publishing the new regression test/CI.\nThe second applies the already locally verified fix. Never merge the baseline-failure stage.\nUser reviews and performs all git apply/commit/push/PR actions. No source was changed by this generator.\nRecord actual failed/passed run URLs and enforced blocked-merge evidence; prepared patches are not that evidence.\n`,{flag:'wx'});
console.log(JSON.stringify({directory,target,sourceModified:false},null,2));
