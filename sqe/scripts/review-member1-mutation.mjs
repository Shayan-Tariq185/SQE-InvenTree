// Preserve raw statuses. Classify fault-induced test exceptions separately for scoring.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const label=process.argv[2];
if(!label||!/^\w[\w-]*$/.test(label))throw Error('Existing complete mutation run required');
const directory=path.join(root,'sqe/evidence/member1',label);
const read=file=>JSON.parse(fs.readFileSync(path.join(directory,file),'utf8'));
const raw=read('results.json'),inventory=read('inventory.json');
const baseline=read('baseline.json'),restored=read('restored-baseline.json');
const allowed=/(?:^|\n)(?:django\.core\.exceptions\.ValidationError|django\.db\.utils\.IntegrityError|AttributeError|TypeError|ValueError|KeyError|NameError|UnboundLocalError|AssertionError|ZeroDivisionError):/g;
const infrastructure=/ModuleNotFoundError|ImportError|OperationalError|InterfaceError|could not connect|server closed the connection|KeyboardInterrupt|SystemExit/;
const reviewed=raw.map(record=>{
 let classification=record.status,reason='Raw status retained';
 if(record.status==='test-error'){
  const output=record.execution.output;
  const observed=[...output.matchAll(allowed)].map(match=>match[0].trim().slice(0,-1));
  classification=observed.length&&!infrastructure.test(output)?'killed-by-exception':'needs-review';
  reason=classification==='killed-by-exception'
   ? 'Compiled mutant changes valid program behavior: baseline passes, the mutated method causes an unexpected program exception in a previously passing test, and the original method is restored. Full stack and test IDs retained.'
   : 'Exception is not automatically attributable to the mutation; excluded from kills and blocks the gate.';
  return {...record,classification,reason,exceptionTypes:[...new Set(observed)]};
 }
 return {...record,classification,reason};
});
const counts=Object.fromEntries(['killed','killed-by-exception','survived','needs-review','invalid'].map(status=>[status,reviewed.filter(r=>r.classification===status).length]));
const valid=reviewed.length-counts.invalid;
const kills=counts.killed+counts['killed-by-exception'];
const summary={label,counts,valid,kills,score:valid?100*kills/valid:0,threshold:80,
 equivalentExclusions:[],completeInventory:raw.length===inventory.length,
 baselinePassed:baseline.passed&&restored.passed,
 passed:raw.length===inventory.length&&baseline.passed&&restored.passed&&counts['needs-review']===0&&valid>0&&100*kills/valid>=80,
 note:'Raw test-error statuses remain intact. This report distinguishes fault-induced program exceptions from assertion kills and unresolved infrastructure errors.'};
fs.writeFileSync(path.join(directory,'reviewed-results.json'),JSON.stringify(reviewed,null,2));
fs.writeFileSync(path.join(directory,'reviewed-summary.json'),JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary));process.exitCode=summary.passed?0:1;
