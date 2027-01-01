// Reports are diagnostics. A rejected baseline must never produce a green exit.
import {evidence,sources} from './evidence.mjs';
import {shellEvidence} from './shell-evidence.mjs';
import {checks} from './checks.mjs';

const mesh=process.argv.includes('--mesh');
const requested = process.argv.slice(2).filter(x=>x!=='--mesh');
const captures = evidence(requested.length?requested:sources);
for (const [scene,{data,receipt}] of Object.entries(captures)) {
  let result=checks[scene](data);
  if (mesh && scene==='campus') {
    const {ok,reports}=shellEvidence(captures.campus);
    result={ok,reports,surface:'triangles',analytical:result};
  }
  console.log(JSON.stringify({scene,receipt,...result}));
  if (!result.ok) process.exitCode = 1;
}
