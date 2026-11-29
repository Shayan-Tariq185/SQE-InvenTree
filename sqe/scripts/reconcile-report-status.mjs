// Reconcile report prose after the accepted full run; raw results stay unchanged.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const file=fileURLToPath(new URL('./build-team-report.mjs',import.meta.url));
let text=fs.readFileSync(file,'utf8');
const edits=[
 ['HOLD. This is a dated integration draft, not a final claim that the whole team suite or CI has passed.',
  'HOLD for production release and final submission closure. Local unit/API/mutation results and the combined 33-case browser pass are recorded; real GitHub/Sonar enforcement and final publication remain unverified.'],
 ['Final merge, integrated rerun, gate enforcement and packaging pending',
  'Local combined run passed; final Git revision, external gates and packaging pending'],
 ['A final crosswalk and consistent naming are required; numerical IDs must not be merged as though they have identical definitions.',
  'The explicit crosswalk maps their meanings to the canonical integration register; numerical IDs are not treated as identical definitions.'],
 ['Recorded completion/recovery plus fresh unit passes; combined browser regression pending',
  'Recorded completion/recovery, fresh unit passes and complete 33-case browser pass'],
 ['All member cases have latest passing evidence; final combined run and packaging pending',
  'All 33 cases passed together; final publication/account evidence and packaging pending'],
 ['missing unit/mutation/Sonar gates', 'unverified external Sonar/GitHub enforcement'],
 ['Fresh scoped unit/API protection verified; combined browser regression pending',
  'Scoped unit/API checks and all 33 browser cases pass; partial-quantity fix verified'],
 ['Finish M1 evidence/gate/flow fixes and inspect the actual PRs and checks.',
  'Complete real Sonar/gate/blocked-PR evidence and review the hand CFG; local verification is complete.'],
 ['Run integrated checks and publish genuine reports, preserving existing historical evidence.',
  'Retain the accepted 33-case run and verify final committed source identity; publish genuine CI/report evidence.']
];
for(const [before,after]of edits){
 if(text.includes(before))text=text.replaceAll(before,after);
 else if(!text.includes(after))throw Error('Expected report prose changed; review before reconciling');
}
fs.writeFileSync(file,text);
console.log('Reconciled completed local verification with remaining account/publication steps.');
