import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

import {checkMesh} from './mesh-check.mjs';

const read=path=>readFileSync(new URL(path,import.meta.url));
export function shellEvidence(campus) {
  const bytes=read('.bench/mesh.json');
  if (createHash('sha256').update(bytes).digest('hex')!==read('.bench/mesh.sha256').toString())
    throw Error('Modified mesh observations');
  const m=JSON.parse(bytes);
  if (m.source.docs!==campus.receipt.docs || m.browser!==campus.receipt.browser ||
      m.version!=='0.8.3' ||
      m.probe!==createHash('sha256').update(read('mesh.mjs')).update(read('pad-fit.mjs')).digest('hex') ||
      Object.entries(campus.receipt.probes).some(([k,v])=>m.source.probes[k]!==v))
    throw Error('Stale mesh observations');
  return {...checkMesh(campus.data,m.data),measurements:m.data};
}
