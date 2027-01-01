// Fail closed on missing receipts, mixed revisions, modified probes or
// incomplete raw traces. Hashes identify inputs, not the trust of a sender.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

export const sources=['picker','campus','porter','host','vat'];
const here=new URL('.',import.meta.url);
const read=path=>readFileSync(new URL(path,here));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');

export function verify(scene,bytes,receipt,docs,readProbe=read) {
  if (!sources.includes(scene) || receipt.scene!==scene || !receipt.browser ||
      !/^[0-9a-f]{40}$/.test(receipt.revision) || receipt.docs!==docs ||
      receipt.sha256!==digest(bytes)) throw Error('Invalid evidence for '+scene);
  for (const name of [scene+'.mjs','geometry.mjs','observe.mjs','capture.py']) {
    if (digest(readProbe(name))!==receipt.probes[name]) throw Error('Stale probe '+name);
  }
  return JSON.parse(bytes);
}

export function evidence(names=sources) {
  const git=(...args)=>execFileSync('git',args,{cwd:here,encoding:'utf8'}).trim();
  const docs=git('rev-parse','HEAD:docs');
  if (git('status','--porcelain','--','../../docs')) throw Error('Modified production tree');
  const captures={};
  for (const scene of names) {
    if (!sources.includes(scene)) throw Error('Unknown scene '+scene);
    const path='.bench/'+scene;
    const receipt=JSON.parse(read(path+'.receipt.json'));
    captures[scene]={receipt,data:verify(scene,read(path+'.json'),receipt,docs)};
  }
  return captures;
}
