import test from 'node:test';
import assert from 'node:assert/strict';
import {checkHost,checkVat} from './liquid-check.mjs';

function vat() {
  return {reverse:0,rows:Array.from({length:463},(_,k)=>{
    const phase=k%231;
    const state=phase===0?'rest':phase<100?'lower':phase<140?'press':'withdraw';
    return {id:'rake',position:[0,1,0],t:k/60,state,visible:true,hits:21,
      gaps:{hand0:0,hand1:0,recovery:0,error:0,overlap:0,depth:.085}};
  })};
}
test('vat requires both presses, two grips and marc recovery',()=>{
  assert.ok(checkVat(vat()).ok);
  for (const [k,key] of [[4,'hand1'],[120,'error'],[350,'overlap'],[462,'recovery']]) {
    const data=vat();
    data.rows[k].gaps[key]=.01;
    assert.equal(checkVat(data).ok,false);
  }
  const empty=vat();
  empty.rows[120].hits=0;
  assert.throws(()=>checkVat(empty));
});

function host() {
  const duration=13.5;
  const rows=Array.from({length:811},(_,k)=>{
    const held=k<300||k>600, base=k>=299&&k<=601?0:.01;
    const gap=held?0:.3, wet=k>=50&&k<=170;
    return {id:'bottle',glassId:'glass',position:[0,1,0],glass:[0,1,0],t:k/60,
      visible:true,level:.1+.0002*Math.max(0,Math.min(120,k-50)),fill:1,
      start:[0,1.3,0],scale:wet?[1,.2,1]:[0,0,0],
      gaps:{stem:gap,label:gap,stemPinky:gap,labelPinky:gap,bottleBase:base,glassBase:base,
        lip:0,axis:-.2,offset:0,impact:0}};
  });
  return {rows,duration,tiles:1,reverse:0,profile:[[],[[.19,.029]],[[-1,.003],[0,.004]]]};
}
test('host requires actual impact, tilt, a rim hit and continuous support',()=>{
  assert.ok(checkHost(host()).ok);
  for (const [key,value] of [['axis',.3],['lip',.02],['offset',.03],['impact',.04],['stem',.01]]) {
    const data=host();
    data.rows[100].gaps[key]=value;
    assert.equal(checkHost(data).ok,false,key);
  }
  const jump=host();
  jump.rows[299].gaps.glassBase=.01;
  assert.equal(checkHost(jump).glass.failures[0].reason,'transfer');
  const drain=host();
  drain.rows[500].fill=0;
  assert.equal(checkHost(drain).failures[0].reason,'unexplained drain');
});
