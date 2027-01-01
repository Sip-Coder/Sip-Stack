import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {verify} from './evidence.mjs';

test('reject changed observations, stale code and different production trees',()=>{
  const data=Buffer.from('[42]');
  const sha256=createHash('sha256').update(data).digest('hex');
  const probes=Object.fromEntries(['host.mjs','geometry.mjs','observe.mjs','capture.py'].map(k=>[k,sha256]));
  const receipt={revision:'a'.repeat(40),docs:'b'.repeat(40),browser:'test',scene:'host',sha256,probes};
  const read=()=>data;
  assert.deepEqual(verify('host',data,receipt,receipt.docs,read),[42]);
  assert.throws(()=>verify('host','[43]',receipt,receipt.docs,read));
  assert.throws(()=>verify('host',data,receipt,'other',read));
  assert.throws(()=>verify('host',data,receipt,receipt.docs,()=>'different probe'));
  assert.throws(()=>verify('vat',data,receipt,receipt.docs,read));
});
