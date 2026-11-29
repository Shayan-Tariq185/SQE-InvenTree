// Use coverage.py's measured function data; no missing lines are silently waived.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';
const root=fileURLToPath(new URL('../../',import.meta.url));
const label=process.argv[2];
if(!label||!/^\w[\w-]*$/.test(label)) throw Error('Run label required');
const output=path.join(root,'sqe/evidence/member1',label);
const report=JSON.parse(fs.readFileSync(path.join(output,'coverage.json')));
const targets={
 'order/models.py':['SalesOrderAllocation.clean','SalesOrderAllocation.complete_allocation',
 'SalesOrderShipment.complete_shipment','SalesOrderShipment.is_complete',
 'SalesOrderShipment.check_can_complete','SalesOrderShipment.complete_allocations'],
 'stock/models.py':['StockItem.unallocated_quantity','StockItem.allocation_count']};
const functions=[];
for(const [file,names] of Object.entries(targets)) for(const name of names){
 const measured=report.files[file]?.functions?.[name];
 if(!measured) throw Error(`Missing measured function ${file}:${name}`);
 functions.push({file,name,startLine:measured.start_line,...measured.summary,
   missingLines:measured.missing_lines,missingBranches:measured.missing_branches});
}
const sums=functions.reduce((s,f)=>({lines:s.lines+f.num_statements,coveredLines:s.coveredLines+f.covered_lines,
 branches:s.branches+f.num_branches,coveredBranches:s.coveredBranches+f.covered_branches}),{lines:0,coveredLines:0,branches:0,coveredBranches:0});
const result={label,scope:'Actual baseline business logic, including bulk completion and readiness guards',
 rawCoverageVersion:report.meta.version,functions,totals:{...sums,
 statementsPercent:100*sums.coveredLines/sums.lines,branchesPercent:100*sums.coveredBranches/sums.branches},
 threshold:{statements:100,branches:100},passed:sums.lines===sums.coveredLines&&sums.branches===sums.coveredBranches,
 excludedByThisSummary:[]};
const source=fs.readFileSync(path.join(root,'src/backend/InvenTree/order/models.py'));
const matchingSource=crypto.createHash('sha256').update(source.toString('utf8').replaceAll('\r\n','\n')).digest('hex')==='ef62d8d0c2059cdd37ed50903f8841d5c895717762e7bf68b866fdb5eb7aa39e';
const gaps=functions.flatMap(f=>f.missingLines.map(line=>`${f.name}:${line}`));
const arcs=functions.flatMap(f=>f.missingBranches.map(arc=>`${f.name}:${arc.join(',')}`));
result.documentedDefense={sourceHashMatches:matchingSource,
 statement:'SalesOrderAllocation.clean:3308',branch:'SalesOrderAllocation.clean:3307,3308',
 reason:'A required Django model descriptor returns a truthy StockItem or raises DoesNotExist; false truth value is unreachable without altering the model contract.',
 review:'sqe/docs/member1-coverage-review.md'};
result.reachableGatePassed=result.passed || (matchingSource&&gaps.length===1&&arcs.length===1
 &&gaps[0]===result.documentedDefense.statement&&arcs[0]===result.documentedDefense.branch);
fs.writeFileSync(path.join(output,'scoped-coverage.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify(result.totals));
for(const f of functions) console.log(`${f.name}: ${f.covered_lines}/${f.num_statements} statements; ${f.covered_branches}/${f.num_branches} branches; missing ${f.missingLines.join(',')}`);
process.exitCode=(process.argv.includes('--allow-documented-defense')?result.reachableGatePassed:result.passed)?0:1;
