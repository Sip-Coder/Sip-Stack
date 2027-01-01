// Reports are diagnostics. A rejected baseline must never produce a green exit.
import {readFileSync} from 'node:fs';
import {checkPicker} from './picker-check.mjs';

import {checkCampus,checkGrip} from './grips.mjs';
import {checkHost,checkVat} from './liquid-check.mjs';
const checks = {host:checkHost,vat:checkVat,picker:checkPicker,campus:checkCampus,porter:rows=>checkGrip('porter',rows)};
const requested = process.argv.slice(2);
for (const scene of requested.length?requested:Object.keys(checks)) {
  if (!Object.hasOwn(checks,scene)) throw Error('Unknown scene '+scene);
  const input = new URL('./.bench/'+scene+'.json',import.meta.url);
  const result = checks[scene](JSON.parse(readFileSync(input)));
  console.log(JSON.stringify({scene,...result}));
  if (!result.ok) process.exitCode = 1;
}
