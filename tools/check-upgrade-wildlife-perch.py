"""Check digit contact through landing, hop and takeoff in the four Village studies."""
import argparse
import base64
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
parser.add_argument("--stills", type=Path, help="Save fixed-camera contact close-ups in this directory")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    results = page.evaluate("""async capture => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {SCENE_M}=await import('../life/scale.js');
      const {abs,hypot,min,max}=Math;
      const rows=[],fps=60,frames=27*fps;
      const renderer=capture?new T.WebGLRenderer({antialias:true}):null;
      if(renderer)renderer.setSize(640,360);
      for(const id of [398,399,400,401]){
        const root=await revision(cast[id],new AbortController().signal);
        const find=name=>root.getObjectByName(name);
        const perch=find('Perch'),toes=[find('Toes'),find('Hind toes')].filter(Boolean);
        const scale=perch.getWorldScale(new T.Vector3()).multiplyScalar(1000/SCENE_M.village);
        function pose(t,dt=1/fps){
          root.userData.animate(t,dt);
          root.updateMatrixWorld(true);
        }
        function snapshot(){
          const values=[perch.material.opacity];
          root.traverse(o=>values.push(Number(o.visible),...o.matrixWorld.elements));
          return values;
        }
        // Use a separate anchor for each stance. A minimum foot height alone
        // cannot catch toes skating sideways on a flat support.
        function anchors(t){
          pose(t);
          const inv=perch.matrixWorld.clone().invert();
          return toes.map(o=>inv.clone().multiply(o.matrixWorld));
        }
        const first=anchors(18),second=anchors(22);
        const inv=new T.Matrix4(),m=new T.Matrix4(),p=new T.Vector3(),q=new T.Vector3();
        let slide=0,gap=0,hop=0,depth=0,planted=0;
        function contact(t){
          const stance=t>=16.8&&t<=20.2?first:t>=20.59&&t<=24.46?second:null;
          if(!perch.visible){
            if(stance)throw Error('Missing support '+id+' at '+t);
            return;
          }
          inv.copy(perch.matrixWorld).invert();
          const low=[Infinity,Infinity];
          for(const [j,mesh] of toes.entries()){
            const points=mesh.geometry.attributes.position;
            m.multiplyMatrices(inv,mesh.matrixWorld);
            for(let i=0;i<points.count;i++){
              p.fromBufferAttribute(points,i).applyMatrix4(m);
              const side=points.getX(i)<0?0:1;
              // Same nominal plank top and branch cylinder as the garden check.
              const d=id===399?p.y+.233:hypot(p.y+.278,p.z)-.046;
              low[side]=min(low[side],d);
              if(stance){
                q.fromBufferAttribute(points,i).applyMatrix4(stance[j]);
                slide=max(slide,hypot((p.x-q.x)*scale.x,(p.z-q.z)*scale.z));
              }
            }
          }
          depth=max(depth,-min(...low));
          if(stance){
            planted++;
            gap=max(gap,abs(low[0]),abs(low[1]));
          }else if(t>20.2&&t<20.59)hop=max(hop,min(...low));
        }
        const samples=[];
        for(let k=0;k<=frames;k++){
          pose(k/fps);
          samples.push(snapshot());
          contact(k/fps);
        }
        // Include the exact boundaries between 60 Hz frames.
        for(const t of [20.59,24.46]){
          pose(t);
          contact(t);
        }
        function verify(k,dt,action){
          pose(k/fps,dt);
          if(!snapshot().every((x,j)=>abs(x-samples[k][j])<1e-8))
            throw Error(action+' changed '+id+' at frame '+k);
        }
        for(let k=frames;k>=0;k--){
          verify(k,-1/fps,'Reverse seek');
          verify(k,0,'Pause');
        }
        for(let k=0;k<=frames;k++)verify(k,1/fps,'Replay');
        const stills={};
        if(renderer){
          const scene=new T.Scene(),sun=new T.DirectionalLight(0xffefdc,2.18);
          sun.position.set(5,5,2);
          scene.background=new T.Color(0x8caab2);
          scene.add(root,sun,new T.HemisphereLight(0xfffaff,0xffe6da,1.8));
          const size=perch.scale.y,h=.17*size,w=h*16/9;
          const camera=new T.OrthographicCamera(-w,w,h,-h,.001,20);
          const target=new T.Vector3(0,-.173,.018).multiplyScalar(size);
          camera.position.set(1,.185,.405).multiplyScalar(4*size).add(target);
          camera.lookAt(target);
          for(const t of [16.87,20.27,20.39,20.517,24,24.32,24.46]){
            pose(t);
            renderer.render(scene,camera);
            stills[t]=renderer.domElement.toDataURL().split(',')[1];
          }
        }
        rows.push({id,name:cast[id].name,slide,gap,depth,hop,planted,stills});
        dispose(root);
      }
      return rows;
    }""", bool(args.stills))
    browser.close()

for r in results:
    stills = r.pop("stills")
    if args.stills:
        args.stills.mkdir(parents=True, exist_ok=True)
        for time, data in stills.items():
            (args.stills / f"{r['id']}-{time}.png").write_bytes(base64.b64decode(data))
    print(f"{r['id']} {r['name']} · {r['planted']} stance samples, slide {r['slide']:.5f} mm, "
          f"support error {r['gap']:.6f}, penetration {r['depth']:.6f}, hop {r['hop']:.6f}")
for r in results:
    assert r["planted"] > 430 and r["slide"] < .02, r
    assert r["gap"] < .001 and r["depth"] < .001, r
    assert r["hop"] > .077, r
