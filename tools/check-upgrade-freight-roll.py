"""Measure signed travel, tire rotation and floor contact on Upgrade II freight."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    rows = page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {shopJobs}=await import('../upgrades/campus-stockroom.js');
      const {dispose}=await import('./models.js');
      const results=[];
      for(const offset of [27,168]) for(const id of [75,77,82]){
        const row=cast[offset+id], {period}=shopJobs[id];
        const root=await revision(row,new AbortController().signal);
        const truck=root.getObjectByName(id===82?'Pallet jack':'Case dolly');
        const wheels=truck.children.filter(n=>n.name==='Caster');
        const check=(ok,msg)=>{if(!ok)throw Error(row.name+' '+msg)};
        check(wheels.length===4,'missing wheels');
        // The kit batches concentric cylinders. Measure the outer ring from
        // the actual instance vertices, independently of the roll controller.
        const tires=wheels.map(wheel=>{
          const mesh=wheel.children.find(n=>n.geometry.type==='CylinderGeometry');
          const pos=mesh.geometry.attributes.position, m=new T.Matrix4();
          let radius=0,rim;
          for(let i=0;i<mesh.count;i++){
            mesh.getMatrixAt(i,m);
            const points=Array.from({length:pos.count},(_,k)=>
              new T.Vector3().fromBufferAttribute(pos,k).applyMatrix4(m));
            const r=Math.max(...points.map(p=>Math.hypot(p.y,p.z)));
            if(r>radius){radius=r;rim=points;}
          }
          check(radius>.05&&radius<.07,'invalid tire');
          return {mesh,radius,rim};
        });
        let slip=0,hover=0,sink=0,replay=0,rest=0;
        function sample(u){
          root.userData.animate(period*u);
          root.updateMatrixWorld(true);
          return tires.map(({mesh,rim})=>{
            const hub=mesh.getWorldPosition(new T.Vector3());
            const spoke=rim[0].clone().applyMatrix4(mesh.matrixWorld).sub(hub);
            let low=Infinity;
            const v=new T.Vector3();
            for(const p of rim)low=Math.min(low,v.copy(p).applyMatrix4(mesh.matrixWorld).y);
            hover=Math.max(hover,low);
            sink=Math.max(sink,-low);
            return {hub,angle:Math.atan2(spoke.z,spoke.y)};
          });
        }
        const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
        const start=sample(0);
        let prev=start,paused,moving;
        const travel=tires.map(()=>0),arc=tires.map(()=>0);
        // Small steps keep the spoke's signed angular change below half a turn.
        for(let j=1;j<=80;j++){
          const now=sample(j/80);
          if(j===16)moving=now;
          if(j===40)paused=now;
          for(const [i,{hub,angle}] of now.entries()){
            const dz=hub.z-prev[i].hub.z;
            const ds=tires[i].radius*delta(prev[i].angle,angle);
            travel[i]+=dz;
            arc[i]+=ds;
            slip=Math.max(slip,Math.abs(dz-ds),Math.abs(travel[i]-arc[i]));
            if(j>=30&&j<=50)rest=Math.max(rest,Math.abs(dz),Math.abs(ds));
            if(j===40)check((id===82?-1:1)*travel[i]>.24,'wrong outbound travel');
            if(j===80)check(Math.abs(travel[i])<1e-7,'did not return');
          }
          prev=now;
        }
        // Seek back from the end, repeat a paused frame, then revisit motion.
        const compare=(a,b)=>a.forEach(({hub,angle},i)=>{
          replay=Math.max(replay,hub.distanceTo(b[i].hub),
            tires[i].radius*Math.abs(delta(angle,b[i].angle)));
        });
        compare(sample(.5),paused);
        compare(sample(.5),paused);
        compare(sample(.2),moving);
        results.push({name:row.name,edition:row.tab,radius:tires[0].radius,
          outbound:paused[0].hub.z-start[0].hub.z,slip,hover,sink,rest,replay});
        dispose(root);
      }
      return results;
    }""")
    browser.close()

for row in rows:
    print(row)
assert len(rows) == 6
for row in rows:
    assert row['slip'] < 1e-6 and row['replay'] < 1e-7, row
    assert row['rest'] < 1e-7, row
    assert row['hover'] < .00004 and row['sink'] < 1e-6, row
