"""Check Tess's right hand against the phone in both roles and campus editions."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    rows = page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      // Identify Tess by the rendered position buffer, regardless of
      // which half of the transaction was loaded first.
      const rigs=new WeakMap();
      for(const key of ['createCrew','createVisitor','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const rig=build(...args);
          rigs.set(rig.positions,rig);
          return rig;
        };
      }
      const V=(...args)=>new T.Vector3(...args);
      const {min,max,abs,floor}=Math;
      const tri=new T.Triangle(),ray=new T.Ray(V(),V(.641,.273,.717).normalize());
      const normal=V(),probe=V(),centre=V();
      const palmCount=23*19, digitCount=9*16, handCount=palmCount+5*digitCount;
      const palmIndices=23*18*6, digitIndices=9*15*6;
      // Millimetres in the Mobile frame. A triangle can slice the corner
      // with all three vertices outside. Allow only 0.05 mm of inset.
      const solid=new T.Box3(V(-37,-31.5,-6),V(37,121.5,6)).expandByScalar(-.05);
      const screen=new T.Box3(V(-34,-27.5,-6.2),V(34,117.5,-6)).expandByScalar(-.05);
      const reports=[];
      for(const offset of [27,168])for(const id of [73,72]){
        const index=offset+id;
        const actor=await revision(cast[index],new AbortController().signal);
        const home=actor.children[id===73?0:1],phone=home.getObjectByName('Mobile');
        let body;
        home.traverse(n=>{if(n.geometry?.attributes.locks)body=n});
        if(!phone||!body)throw Error(index+' missing phone or customer');
        const P=body.geometry.attributes.position.array;
        const {indices,groups}=rigs.get(P);
        const hand=groups.find(g=>g.name==='Hand R');
        if(hand.to-hand.from!==3*handCount || hand.end-hand.start!==palmIndices+5*digitIndices)
          throw Error(index+' unexpected mobile hand topology');
        const point=Array.from({length:handCount},()=>V());
        const at=i=>indices[hand.start+i]-hand.vert;
        const face=i=>tri.set(point[at(i)],point[at(i+1)],point[at(i+2)]);
        const centres=Array.from({length:16},()=>V());
        const report={index,pads:[0,0,0,0,0],folds:[0,0,0,0,0],root:Infinity,
          palmCuts:0,fingerCuts:0,seek:0,travel:0,swipe:0,drift:0};
        const toPhone=new T.Matrix4(),previous=Array.from(point,()=>V());
        const start=V(),origin=V();
        const times=[0,3.11,3.32,3.44,3.62,3.94,4.28,4.5,5.25,5.91,6.26,8.03,0];
        for(const [frame,t] of times.entries()){
          actor.userData.animate(t);
          actor.updateMatrixWorld(true);
          toPhone.copy(phone.matrixWorld).invert().multiply(body.matrixWorld);
          origin.setFromMatrixPosition(phone.matrixWorld);
          if(frame===0)start.copy(origin);
          report.travel=max(report.travel,1000*origin.distanceTo(start));
          for(const [k,p] of point.entries()){
            p.fromArray(P,hand.from+3*k).applyMatrix4(toPhone).multiplyScalar(1000);
            if(!frame)previous[k].copy(p);
            if(k>=palmCount+5*digitCount-9)
              report.swipe=max(report.swipe,p.distanceTo(previous[k]));
            if(k>=palmCount && k<palmCount+4*digitCount)
              report.drift=max(report.drift,p.distanceTo(previous[k]));
            if(frame===times.length-1)report.seek=max(report.seek,p.distanceTo(previous[k]),1000*origin.distanceTo(start));
          }
          let palmCuts=0,fingerCuts=0;
          for(let j=0;j<hand.end-hand.start;j+=3){
            face(j);
            if(solid.intersectsTriangle(tri)||screen.intersectsTriangle(tri)){
              if(j<palmIndices)palmCuts++;
              else fingerCuts++;
            }
          }
          report.palmCuts=max(report.palmCuts,palmCuts);
          report.fingerCuts=max(report.fingerCuts,fingerCuts);
          for(let d=0;d<5;d++){
            const first=palmCount+d*digitCount;
            const begin=palmIndices+d*digitIndices;
            // The circular root has no cap. Every boundary vertex must
            // be buried in the palm. Close its two ends for ray parity.
            for(const p of point.slice(first,first+9)){
              ray.origin.copy(p);
              let hits=0,depth=Infinity;
              for(let j=0;j<palmIndices;j+=3){
                face(j);
                if(ray.intersectTriangle(tri.a,tri.b,tri.c,false,probe))hits++;
                tri.closestPointToPoint(p,probe);
                depth=min(depth,probe.distanceToSquared(p));
              }
              for(const base of [0,23*18])for(let j=1;j<22;j++)
                if(ray.intersectTriangle(point[base],point[base+j],point[base+j+1],false,probe))hits++;
              report.root=min(report.root,(hits%2?1:-1)*Math.sqrt(depth));
            }
            // The base of a finger brushing a rail says nothing about
            // its pad. Require a distal point over the correct flat face.
            let gap=Infinity;
            for(let r=0;r<16;r++){
              const c=centres[r].set(0,0,0);
              for(let k=first+9*r;k<first+9*(r+1);k++){
                const p=point[k];
                c.add(p);
                if(r<10)continue;
                const thumb=d===4;
                if(abs(p.x)<(thumb?34:37)&&abs(p.y-45)<(thumb?72.5:76.5))
                  gap=min(gap,abs(p.z-(thumb?-6.2:6)));
              }
              c.divideScalar(9);
            }
            if(!Number.isFinite(gap))throw Error(index+' pad misses phone '+d+' at '+t);
            report.pads[d]=max(report.pads[d],gap);
            // A tube triangle must face away from its local centreline.
            let folds=0;
            for(let j=begin;j<begin+digitIndices;j+=3){
              face(j);
              centre.set(0,0,0);
              for(let k=j;k<j+3;k++)centre.add(centres[floor((at(k)-first)/9)]);
              centre.divideScalar(3);
              if(!(tri.getNormal(normal).dot(tri.getMidpoint(probe).sub(centre))>0))folds++;
            }
            report.folds[d]=max(report.folds[d],folds);
          }
        }
        reports.push(report);
        dispose(actor);
      }
      return reports;
    }""")
    browser.close()
for row in rows:
    print(row)
assert len(rows) == 4
for row in rows:
    assert not row["palmCuts"] and not row["fingerCuts"], row
    assert max(row["pads"]) < .5, row
    assert not any(row["folds"]) and row["root"] > 0, row
    assert 10 < row["swipe"] < 18 and row["drift"] < .005, row
    assert row["travel"] > 100 and row["seek"] < .005, row
