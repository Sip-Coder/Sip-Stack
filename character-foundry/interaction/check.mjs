// Reports are diagnostics. A rejected baseline must never produce a green exit.
import {evidence,sources} from './evidence.mjs';
import {checks} from './checks.mjs';

const requested = process.argv.slice(2);
const captures = evidence(requested.length?requested:sources);
for (const [scene,{data,receipt}] of Object.entries(captures)) {
  const result = checks[scene](data);
  console.log(JSON.stringify({scene,receipt,...result}));
  if (!result.ok) process.exitCode = 1;
}
