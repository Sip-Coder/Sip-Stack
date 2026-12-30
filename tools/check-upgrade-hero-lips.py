"""Check the moving mouth edges and rendered tooth exposure in both upgraded Heroes."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    for i in range(2):
        print(page.evaluate("""async id=>{
          const T=await import('three');
          const {revision}=await import('../upgrades/revision.js');
          const {dispose}=await import('./models.js');
          const actor=await revision(cast[id],new AbortController().signal);
          const head=actor.getObjectByName(id?'face and band':'sippy-head');
          const skin=id?head.children.find(n=>n.name==='Roma face and band'&&n.material.metalness<.1)
            :actor.getObjectByName('sippy-face-sculpt');
          const result={name:cast[id].name,seam:0}, lips=[];
          const check=(ok,what)=>{if(!ok)throw Error(what+' '+JSON.stringify(result))};
          actor.userData.selectAction('Idle');
          head.traverse(n=>{if(n.geometry?.attributes.oral)lips.push(n)});
          check(lips.length===(id?1:4),'missing mouth');
          const cols=id?35:33,rows=id?5:2;
          const a=new T.Vector3(),b=new T.Vector3();
          // Check the seams of every target. The same weights apply to
          // all four patches between targets, including asymmetric smiles.
          for(let j=0;j<=skin.morphTargetInfluences.length;j++){
            const [open,,upper,lower]=lips.map(({geometry:g})=>j?g.morphAttributes.position[j-1]:g.attributes.position);
            for(let k=0;k<cols;k++){
              a.fromBufferAttribute(open,k);
              b.fromBufferAttribute(id?open:lower,k+cols*(id?17:6));
              result.seam=Math.max(result.seam,a.distanceTo(b));
              a.fromBufferAttribute(open,k+rows*cols);
              b.fromBufferAttribute(id?open:upper,k+cols*(id?18:0));
              result.seam=Math.max(result.seam,a.distanceTo(b));
              check(open.getY(k)<=open.getY(k+rows*cols),'inverted opening');
            }
          }
          check(result.seam<1e-7,'lip separation');

          // Keep the face surface in the depth test. Colour the lips red,
          // enamel green and oral cavity blue on the actual posed meshes.
          const width=352,height=176;
          const camera=new T.OrthographicCamera(-.062,.062,.031,-.031,.01,2);
          const renderer=new T.WebGLRenderer(),scene=new T.Scene();
          renderer.setSize(width,height);
          const gl=renderer.getContext(),pixels=new Uint8Array(width*height*4);
          const restore=[];
          actor.traverse(n=>{
            if(!n.isMesh)return;
            if(n!==skin&&!lips.includes(n)) {n.visible=false;return}
            restore.push([n,n.material]);
            const g=n.geometry,part=g.attributes.oral;
            if(!part){n.material=new T.MeshBasicMaterial({color:0});return}
            const colors=new T.BufferAttribute(new Float32Array(part.count*3),3);
            for(let j=0;j<part.count;j++){
              const patch=part.getZ(j);
              colors.setXYZ(j,+(patch>=2),+(patch===1),+(patch===0));
            }
            g.setAttribute('color',colors);
            n.material=new T.MeshBasicMaterial({side:n.material.side,vertexColors:true});
          });
          scene.add(actor);
          actor.updateMatrixWorld(true);
          const center=new T.Vector3(0,.032,.053).applyMatrix4(head.matrixWorld);
          const see=(pose,turn=0,tilt=0,amount=1)=>{
            for(const part of [skin,...lips]){
              part.morphTargetInfluences.fill(0);
              if(pose>=0)part.morphTargetInfluences[pose]=amount;
            }
            camera.position.copy(center).add(
              new T.Vector3(Math.sin(turn),tilt,Math.cos(turn)).transformDirection(head.matrixWorld));
            camera.up.set(0,1,0).transformDirection(head.matrixWorld);
            camera.lookAt(center);
            renderer.render(scene,camera);
            gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
            check(gl.getError()===gl.NO_ERROR,'readback');
            let tissue=0,teeth=0,gap=0,step=0,min=height,last=null;
            for(let x=0;x<width;x++){
              let enamel=0;
              for(let y=0;y<height;y++){
                const j=4*(width*y+x);
                tissue+=pixels[j]>128;
                enamel+=pixels[j+1]>128;
                gap+=pixels[j+2]>128;
              }
              teeth+=enamel;
              if(Math.abs(x-width/2)<43){
                min=Math.min(min,enamel);
                if(last!==null)step=Math.max(step,Math.abs(last-enamel));
                last=enamel;
              }
            }
            return {tissue,teeth,gap,step,min};
          };
          result.rest=see(-1);
          result.focus=see(id?3:1,.72,-.3);
          result.vowel=see(id?1:2,.32,.2);
          result.smile=see(0);
          result.half=see(0,0,0,.5);
          for(const v of [result.rest,result.focus])
            check(v.tissue>700 && !v.teeth && !v.gap,'exposure through closed lips');
          check(result.vowel.teeth===0&&result.vowel.gap>500,'vowel');
          check(result.smile.min>5 && result.smile.step<=2,'broken tooth line');
          check(result.half.min>2 && result.half.step<=2,'partial smile');
          for(const [mesh,material] of restore){mesh.material.dispose();mesh.material=material}
          dispose(actor);
          renderer.dispose();
          return result;
        }""", i), flush=True)
    browser.close()
assert not errors, errors
