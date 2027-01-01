import {readFileSync} from 'node:fs';
import {freeDrop,parcels} from './release.mjs';
import {checkPicker} from './picker-check.mjs';
const read=name=>JSON.parse(readFileSync(new URL('./.bench/'+name+'.json',import.meta.url)));
const picker=read('picker'), host=read('host');
const baseline=checkPicker(picker), trial=checkPicker(freeDrop(picker));
const {releases,ledger}=parcels(host);
console.log(JSON.stringify({
  picker:{baseline,trial},
  host:{releases:releases.length,firstImpact:Math.min(...releases.map(p=>p.arrival)),
    lastImpact:Math.max(...releases.map(p=>p.arrival)),
    minRimMargin:Math.min(...releases.map(p=>p.margin)),
    maxResidual:Math.max(...ledger.map(r=>Math.abs(1-r.source-r.flight-r.received-r.spill))),
    final:ledger.at(-1)}
},null,2));
