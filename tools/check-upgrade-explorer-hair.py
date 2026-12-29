"""Check both upgraded Heroes' groom geometry, motion and ownership."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="no-preference")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    print(page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {model,dispose}=await import('./models.js');
      const {createSurface}=await import('../upgrades/surface.js');
      const signal=new AbortController().signal;
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const renderer=new T.WebGLRenderer();
      renderer.setSize(160,160);
      const camera=new T.OrthographicCamera(-.28,.28,.28,-.28,.01,10);
      const scene=new T.Scene();
      scene.add(new T.HemisphereLight(0xfff6da,0xb9b7b0,1.6));
      const a=new T.Vector3(),b=a.clone(),mid=a.clone(),diff=a.clone();
      const result={};
      for(const row of cast.slice(0,2)){
        const group=row.name.toLowerCase()+' authored hair';
        const original=await model(row,signal);
        const left=original.getObjectByName(group);
        const locks=left.children.filter(m=>m.isMesh&&m.userData.hairPart!=='headband');
        const saved=locks.map(m=>m.geometry.attributes.position.array.slice());
        const studio=await revision(row,signal);
        const right=studio.getObjectByName(group);
        const tuft=right.getObjectByName('Hairline and loose fibres');
        const monitor=new Set([tuft.geometry,tuft.material]);
        const p=tuft.geometry.attributes.position;
        check(!left.getObjectByName(tuft.name)&&p.count>0&&p.count<15000,'Loose hair budget');
        const scalp=right.children.find(m=>m.name.includes('scalp'));
        let peak=0,slip=0,parts=0;
        const edges=[];
        for(const lock of locks){
          const mesh=right.getObjectByName(lock.name);
          check(mesh.geometry!==lock.geometry&&mesh.material!==lock.material,'Shared asset');
          monitor.add(mesh.geometry);
          monitor.add(mesh.material);
          const src=lock.geometry.attributes.position,g=mesh.geometry,points=g.attributes.position;
          const scale=mesh.isSkinnedMesh?mesh.skeleton.boneInverses[0].getMaxScaleOnAxis():mesh.scale.x;
          if(mesh.isSkinnedMesh)parts++;
          for(let i=0;i<src.count;i++)peak=Math.max(peak,
            a.fromBufferAttribute(src,i).distanceTo(b.fromBufferAttribute(points,i))*scale);
          if(mesh.isSkinnedMesh)continue;
          // Static hairs must start on authored vertices or scalp rim edges.
          for(let i=0;i<points.count;i++) {
            const v=new T.Vector3().fromBufferAttribute(points,i);
            edges.push([mesh,v,new T.Vector3()]);
          }
          if(mesh===scalp)for(let i=0;i<g.index.count;i++){
            const j=g.index.getX(i),k=g.index.getX(i%3===2?i-2:i+1);
            if(g.attributes.uv.getX(j)||g.attributes.uv.getX(k))continue;
            const v=new T.Vector3().fromBufferAttribute(points,j);
            edges.push([mesh,v,new T.Vector3().fromBufferAttribute(points,k).sub(v)]);
          }
        }
        check(parts>=3&&peak<.0046,'Groom displacement');
        right.updateWorldMatrix(true,true);
        const lively=right.children.filter(o=>o.isSkinnedMesh);
        const rest=lively.map(o=>o.skeleton.bones.at(-1).quaternion.clone());
        let swing=0;
        const roots=[];
        for(let i=0;i<p.count;i+=2){
          if(i&&a.fromBufferAttribute(p,i-2).distanceTo(b.fromBufferAttribute(p,i-1))>1e-8)continue;
          mid.fromBufferAttribute(p,i).lerp(b.fromBufferAttribute(p,i+1),.5);
          for(const [mesh,base,d] of edges) {
            a.copy(mid).sub(mesh.position).divide(mesh.scale);
            const t=T.MathUtils.clamp(diff.subVectors(a,base).dot(d)/(d.lengthSq()||1),0,1);
            if(a.distanceToSquared(b.copy(base).addScaledVector(d,t))<1e-12) {
              roots.push([i,mesh,b.clone()]);
              break;
            }
          }
          check(roots.at(-1)?.[0]===i,'Detached strand '+i);
        }
        check(roots.length>=100,'Thin groom');
        const surface=await createSurface(studio,row,signal);
        const released=new Set();
        for(const obj of monitor)obj.addEventListener('dispose',()=>released.add(obj));
        scene.add(studio);
        for(const action of ['Walk','Run','Emote','Roll']){
          studio.userData.selectAction(action);
          for(let k=0;k<12;k++){
            studio.userData.animate(0,1/15);
            studio.updateMatrixWorld(true);
            for(const [i,m] of lively.entries())
              swing=Math.max(swing,rest[i].angleTo(m.skeleton.bones.at(-1).quaternion));
            for(const [i,mesh,vertex] of roots) {
              mid.fromBufferAttribute(p,i).lerp(b.fromBufferAttribute(p,i+1),.5).applyMatrix4(tuft.matrixWorld);
              slip=Math.max(slip,mid.distanceTo(a.copy(vertex).applyMatrix4(mesh.matrixWorld)));
            }
          }
          if(action==='Emote'){
            right.getWorldPosition(camera.position);
            camera.position.z+=2;
            surface.apply({});
            renderer.render(scene,camera);
            surface.restore();
          }
        }
        check(swing>.0001,'No secondary motion');
        check(slip<.000001,'Roots moved off the head');
        surface.dispose();
        scene.remove(studio);
        dispose(studio);
        check(released.size===monitor.size,'Leaked studio hair');
        for(const [i,m] of locks.entries())
          check(saved[i].every((x,j)=>x===m.geometry.attributes.position.array[j]),'Changed original');
        result[row.name]={roots:roots.length,peakMm:peak*1000,slipMm:slip*1000,parts,swing,released:released.size};
        dispose(original);
      }
      renderer.dispose();
      return result;
    }"""))
    browser.close()
    if errors:
        raise RuntimeError(errors)
