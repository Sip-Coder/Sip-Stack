"""Move the key over held eyes in each of the five upgraded portrait rigs."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    errors = []
    page.on("console", lambda m: errors.append(m.text[:900]) if m.type == "error" else None)
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    print(page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {createSurface}=await import('../upgrades/surface.js');
      const {dispose}=await import('./models.js');
      const renderer=new T.WebGLRenderer({alpha:true});
      const w=224,h=152;
      renderer.setSize(w,h);
      const gl=renderer.getContext(),pixels=new Uint8Array(w*h*4);
      const scene=new T.Scene(),key=new T.DirectionalLight(0xffffff,3.11);
      scene.add(key,key.target,new T.HemisphereLight(0xfff4ed,0xced8ee,1.05));
      const cam=new T.OrthographicCamera(-1,1,1,-1,.001,6);
      const results=[];
      for(const id of [0,1,13,18,132]){
        const signal=new AbortController().signal;
        const actor=await revision(cast[id],signal),surface=await createSurface(actor,cast[id],signal);
        actor.userData.animate(.08,.08);
        actor.updateMatrixWorld(true);
        const meshes=[],lashes=[],brows=[];
        actor.traverseVisible(n=>{
          if(!n.isMesh)return;
          if(n.geometry.attributes.eyeOpening||n.name==='Cornea and iris'||
             n.material?.userData?.blueprintId==='sclera') meshes.push(n);
          if(n.name.includes('eyelashes'))lashes.push(n);
          if(n.name==='Brow strands')brows.push(n);
        });
        if(id<2){
          if(brows.length!==2||lashes.length!==4)throw Error('Missing brow or lash on '+id);
          for(const brow of brows)if(brow.geometry.attributes.position.count<1190)
            throw Error('Sparse brow '+id);
          if(!id)for(const lash of lashes){
            const lid=lash.parent;
            if(lid.morphTargetInfluences!==lash.morphTargetInfluences)throw Error('Blink out of sync');
            const hair=lash.geometry, skin=lid.geometry;
            const count=hair.attributes.position.count/15;
            for(let j=0;j<4;j++){
              const a=j?hair.morphAttributes.position[j-1]:hair.attributes.position;
              const b=j?skin.morphAttributes.position[j-1]:skin.attributes.position;
              const p=new T.Vector3(),q=new T.Vector3();
              const edge=new T.Line3();
              for(let k=0;k<count;k++){
                p.fromBufferAttribute(a,k*15);
                let d=1;
                for(let col=0;col<56;col++){
                  edge.start.fromBufferAttribute(b,col);
                  edge.end.fromBufferAttribute(b,col+1);
                  d=Math.min(d,p.distanceTo(edge.closestPointToPoint(p,true,q)));
                }
                if(d>.00025)throw Error('Loose lash '+d);
              }
            }
          }
        }
        surface.apply({detail:1,sheen:1,palette:'original'});
        // Isolate one existing cornea. This excludes reflections on glasses
        // and unrelated objects such as the vine in front of the picker.
        const part=id===0?meshes.find(n=>n.material.customProgramCacheKey().includes("hazel")):meshes[0],geo=part.geometry.clone();
        const {position,eyeOpening}=geo.attributes;
        const v=new T.Vector3(),center=new T.Vector3(),right=new T.Vector3(1,0,0);
        const forward=new T.Vector3(0,0,1);
        if(eyeOpening){
          let start=0;
          while(start<position.count&&!eyeOpening.getX(start))start++;
          if(start===position.count)throw Error('Missing iris');
          const end=start+41*17;
          geo.setIndex(Array.from(geo.index.array).filter(i=>i>=start&&i<end));
          center.fromBufferAttribute(position,start+348);
          right.fromBufferAttribute(position,start+40).sub(v.fromBufferAttribute(position,start)).normalize();
          forward.crossVectors(right,v.fromBufferAttribute(position,start+676)
            .sub(new T.Vector3().fromBufferAttribute(position,start+20))).normalize();
        }else if(id===13)center.fromBufferAttribute(position,382);
        else if(id===1)center.fromBufferAttribute(position,148);
        // The tour strips run from the temple toward the nose on the left eye.
        if(eyeOpening&&forward.z<0)forward.negate();
        const patch=new T.Mesh(geo,part.material);
        patch.frustumCulled=false;
        scene.add(patch);
        const span=id<2?.009:.0073;
        cam.left=-span;cam.right=span;cam.top=span*h/w;cam.bottom=-cam.top;
        cam.updateProjectionMatrix();
        cam.up.crossVectors(forward,right).normalize();
        cam.position.copy(center).addScaledVector(forward,1);
        cam.lookAt(center);
        key.target.position.copy(center);
        function read(side){
          key.position.copy(center).addScaledVector(forward,4).addScaledVector(right,side*3.9)
            .addScaledVector(cam.up,1.21);
          renderer.render(scene,cam);
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          let x=0,total=0;
          for(let k=0;k<pixels.length;k+=4){
            const weight=Math.max(0,pixels[k+2]-220)**2;
            total+=weight;
            x+=weight*((k/4)%w);
          }
          if(total===0||gl.getError())throw Error('Missing reflection '+id+' '+side);
          return x/total*span*2000/w;
        }
        const shift=read(1)-read(-1);
        results.push([cast[id].name,shift]);
        if(shift<1.5||shift>15)throw Error('Check reflection '+JSON.stringify(results));
        if(id===1){
          // Check both animated arches against the actual forehead through a greeting.
          const {profile}=await import('../upgrades/explorer-profile.js');
          const shell=actor.getObjectByName('face and band').children.find(
            n=>n.name==='Roma face and band'&&n.material.metalness<.1).geometry;
          const depth=profile(shell.attributes.position,shell.index,72*46*6*4,shell.attributes.normal,128);
          const pt=new T.Vector3();
          let lo=1,hi=-1,minLift=1,maxLift=-1;
          actor.userData.selectAction('Emote');
          for(let tick=0;tick<60;tick++){
            actor.userData.animate(tick/24,1/24);
            for(const strands of brows){
              const arch=strands.parent,group=arch.parent;
              group.updateMatrix();
              minLift=Math.min(minLift,group.position.y);
              maxLift=Math.max(maxLift,group.position.y);
              const p=arch.geometry.attributes.position;
              for(let i=0;i<p.count;i++){
                pt.fromBufferAttribute(p,i).applyMatrix4(group.matrix);
                const gap=pt.z-depth(pt.x,pt.y);
                lo=Math.min(lo,gap);hi=Math.max(hi,gap);
              }
            }
          }
          results.push(['Roma brow range and offset in mm',(maxLift-minLift)*1000,lo*1000,hi*1000]);
          if(!(maxLift-minLift>.001&&lo>.00035&&hi<.0014))throw Error(JSON.stringify(results));
        }
        scene.remove(patch);geo.dispose();surface.dispose();dispose(actor);
      }
      renderer.dispose();
      return results;
    }"""))
    assert not errors, errors
    browser.close()
