import {assessFit} from './fit-check.mjs';
import {evidence} from './evidence.mjs';
import {shellEvidence} from './shell-evidence.mjs';

const {measurements,reports}=shellEvidence(evidence(['campus']).campus);
for (const {scene,edition,trial} of measurements) {
  if (scene!=='apple') continue;
  if (!trial) throw Error('Run python mesh.py --fit first');
  const result=assessFit(trial);
  console.log(JSON.stringify({edition,baseline:reports[edition+'/apple'].ok,trial:result}));
  if (!result.ok) process.exitCode=1;
}
