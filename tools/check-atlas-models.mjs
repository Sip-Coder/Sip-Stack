#!/usr/bin/env node
// Exercise the actual model factories and shader hooks without a GPU.
// Canvas text rasterization and WebGL compilation still need a browser.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInThisContext} from 'node:vm';

runInThisContext(readFileSync(new URL('../docs/isg/three.min.js',import.meta.url),'utf8'));
const T=globalThis.THREE;
globalThis.window=globalThis;
globalThis.innerWidth=1100;
globalThis.innerHeight=800;
globalThis.matchMedia=()=>({matches:false});
globalThis.Path2D=class{};
globalThis.document={createElement:()=>({
  getContext(){
    const image=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
    const context=new Proxy({
      canvas:this,createImageData:image,getImageData:(x,y,w,h)=>image(w,h),
      measureText:t=>({width:t.length*14}),createRadialGradient:()=>context,createLinearGradient:()=>context
    },{get:(obj,key)=>obj[key]||(()=>{})});
    return context;
  }
})};
const {catalog}=await import('../docs/campus/equipment-catalog.js');
const {buildMachine}=await import('../docs/campus/machines.js');
const {finishMachine}=await import('../docs/campus/machine-studio.js');
const {lightAssembly}=await import('../docs/campus/atlas-relief.js');
const {refineAssembly}=await import('../docs/campus/atlas-parts.js');
let added=0,count=0,compared=0,lit=0,peak=0;
const failures=[],studies=[];
for(const [academy,rooms] of Object.entries(catalog)){
  for(const room of rooms)for(const [i,s] of room.tour.stations.entries()){
    const key=academy+'/'+s.id;
    try{
      const model=s.build?s.build():buildMachine(room,i);
      const {root}=model;
      const releaseParts=refineAssembly(T,model,s);
      if(['tea-1','tea-3'].includes(s.id)){
        const bed=root.getObjectByName('Tea leaf bed');
        assert(bed?.isInstancedMesh && bed.count>=200 && bed.material.map,'Missing textured tea bed');
        assert(model.pitch>.6,'Rim blocks the default leaf view');
        assert(model.partRoot.children.some(o=>o.userData.demoParticle && o.geometry.parameters?.radius===.035),'Missing airflow');
        model.update(0,0);
        const height=bed.scale.y,green=bed.material.color.g;
        model.update(.9,7);
        if(s.id==='tea-1')assert(bed.scale.y<height,'Withering must lower the leaf bed');
        else assert(bed.material.color.g<green,'Oxidation must change leaf colour');
      }
      if(s.detail){
        assert(s.comparison?.note?.trim()&&s.comparison?.label?.trim(),'Missing comparison');
        assert.equal(new URL(s.comparison.url).protocol,'https:');
        assert(!/undefined|\[object Object\]/.test(s.comparison.note),'Incomplete comparison');
        let fittings=0;
        root.traverse(o=>{
          if(o.isMesh&&o.name.startsWith('Atlas fittings · '))fittings+=o.geometry.attributes.position.count;
        });
        assert(fittings>0,'Empty detail assembly');
        studies.push({key,title:s.title,...s.comparison});
        added++;
      }
      const release=finishMachine(T,root,!!s.build);
      const bounds=new T.Box3(),box=new T.Box3(),moving=new Set(),sweep=new Map();
      for(const phase of [.24,.55,.79,1,0]){
        model.update(phase,phase*8);
        root.updateMatrixWorld(true);
        root.traverseVisible(o=>{
          if(!o.isMesh)return;
          const g=o.isInstancedMesh?o:o.geometry;
          g.computeBoundingBox();
          box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
          if(box.isEmpty())return;
          if(sweep.has(o)&&!sweep.get(o).equals(box))moving.add(o);
          sweep.set(o,box.clone());
          bounds.union(box);
        });
      }
      assert(!bounds.isEmpty()&&[...bounds.min,...bounds.max].every(Number.isFinite),'Bad animation bounds');
      const releaseLight=lightAssembly(T,root,bounds,moving,true);
      const fields=new Set();
      let tris=0;
      root.traverse(o=>{
        if(!o.isMesh)return;
        const g=o.geometry;
        tris+=(g.index?.count??g.attributes.position.count)/3;
        for(const attr of Object.values(g.attributes)){
          if(!attr.array.every(Number.isFinite))throw Error('Invalid vertex data on '+o.name);
        }
        for(const mat of [].concat(o.material)){
          if(!mat.customProgramCacheKey().endsWith('|relief1'))continue;
          const shader={...T.ShaderLib.standard,uniforms:{}};
          mat.onBeforeCompile(shader);
          assert(shader.fragmentShader.includes('textureLod(shells'),'Missing relief shader');
          fields.add(shader.uniforms.shells.value);
        }
      });
      assert(tris>0,'No geometry');
      peak=Math.max(peak,Math.ceil(tris));
      if(fields.size){
        assert.equal(fields.size,1,'Per-material volume allocation');
        const [field]=fields;
        assert(field.image.data.some((v,i)=>i%4===0&&v===255),'Empty occupancy field');
        field.addEventListener('dispose',()=>lit++);
      }
      releaseLight();
      release();
      releaseParts();
      model.dispose();
      if(s.comparison)compared++;
      count++;
    }catch(error){
      failures.push(key+' '+error.message);
    }
  }
}
const notes=new Set(studies.map(s=>s.note)),sources=new Set(studies.map(s=>s.url));
if(!process.argv.includes('--json'))console.log({count,lit,compared,added,peak,
  notes:notes.size,sources:sources.size,failed:failures.length});
assert.deepEqual(failures,[]);
assert.equal(count,584);
assert.equal(lit,count);
assert.equal(added,count);
assert.equal(compared,count);
assert.equal(notes.size,count,'Review repeated comparison text across academy variants');
if(process.argv.includes('--json'))console.log(JSON.stringify(studies,null,2));
