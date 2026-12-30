"""Measure Sofia's posed tweezers grip at pickup, transfer and release, in mm."""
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
      const T=await import('three'),{revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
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
      const normal=V(),probe=V(),centre=V(),zero=V();
      const palm=23*19, digit=9*16, total=palm+5*digit;
      const palmIndices=23*18*6, digitIndices=9*15*6;
      const rows=[];
      for(const index of [116,257]){
        const actor=await revision(cast[index],new AbortController().signal);
        let body;
        actor.traverse(n=>{if(n.geometry?.attributes.locks)body=n});
        const tool=actor.getObjectByName('Plating tweezers');
        const buttons=['Index pad','Thumb pad'].map(name=>tool.getObjectByName(name));
        const clasp=buttons[0].parent;
        const P=body.geometry.attributes.position.array;
        const {indices,groups}=rigs.get(P);
        const hand=groups.find(g=>g.name==='Hand R');
        if(hand.to-hand.from!==3*total || hand.end-hand.start!==palmIndices+5*digitIndices)
          throw Error(index+' unexpected hand topology');
        const point=Array.from({length:total},()=>V());
        const at=i=>indices[hand.start+i]-hand.vert;
        const face=i=>tri.set(point[at(i)],point[at(i+1)],point[at(i+2)]);
        const toGrip=new T.Matrix4();
        const count=hand.end-hand.start;
        const row={index,gap:0,folds:0,root:Infinity,stem:Infinity,free:Infinity,
          spread:Infinity,wide:0,narrow:Infinity,seek:0};
        const times=[0,.69,.9,1.9,3.1,3.86,4.3,5.51,6.26,8.71,9.4,0];
        const before=point.map(()=>V());
        for(const [frame,t] of times.entries()){
          actor.userData.animate(t);
          actor.updateMatrixWorld(true);
          toGrip.copy(clasp.matrixWorld).invert().multiply(body.matrixWorld);
          for(const [k,p] of point.entries()){
            p.fromArray(P,hand.from+3*k).applyMatrix4(toGrip).multiplyScalar(1000);
            if(!frame)before[k].copy(p);
            if(frame===times.length-1)row.seek=max(row.seek,p.distanceTo(before[k]));
          }
          // A triangle can cut the shaft between vertices. Project the
          // entire hand onto the cross section of the widest metal band.
          for(let j=0;j<count;j+=3){
            face(j);
            tri.a.y=tri.b.y=tri.c.y=0;
            const r=tri.closestPointToPoint(zero,probe).length();
            row.stem=min(row.stem,r-2.9);
            if(j>=palmIndices+digitIndices&&j<palmIndices+4*digitIndices)row.free=min(row.free,r-2.9);
          }
          const rings=[];
          for(let d=0;d<5;d++){
            const first=palm+d*digit,begin=palmIndices+d*digitIndices;
            // Close the wrist and knuckle ends for a ray parity check
            // that every uncapped root is entirely under the skin.
            for(const p of point.slice(first,first+9)){
              ray.origin.copy(p);
              let hits=0,depth=Infinity;
              for(let j=0;j<palmIndices;j+=3){
                face(j);
                if(ray.intersectTriangle(tri.a,tri.b,tri.c,false,probe))hits++;
                depth=min(depth,tri.closestPointToPoint(p,probe).distanceToSquared(p));
              }
              for(const base of [0,23*18])for(let j=1;j<22;j++)
                if(ray.intersectTriangle(point[base],point[base+j],point[base+j+1],false,probe))hits++;
              row.root=min(row.root,(hits%2?1:-1)*Math.sqrt(depth));
            }
            const centres=[];
            for(let r=0;r<16;r++){
              const ring=point.slice(first+9*r,first+9*r+9);
              const c=ring.reduce((a,p)=>a.add(p),V()).divideScalar(9);
              const radius=max(...ring.map(p=>p.distanceTo(c)));
              for(const other of rings)if(other.d!==d)
                row.spread=min(row.spread,c.distanceTo(other.c)-radius-other.radius);
              rings.push({d,c,radius});
              centres.push(c);
            }
            for(let j=begin;j<begin+digitIndices;j+=3){
              face(j);
              centre.set(0,0,0);
              for(let k=j;k<j+3;k++)centre.add(centres[floor((at(k)-first)/9)]);
              centre.divideScalar(3);
              if(!(tri.getNormal(normal).dot(tri.getMidpoint(probe).sub(centre))>0))row.folds++;
            }
          }
          // Check each fingertip against the flat middle of its button,
          // not an arbitrary knuckle or a point farther up the shaft.
          const contact=buttons.map((pad,i)=>{
            const first=palm+4*i*digit,side=i?1:-1;
            const surface=1000*(abs(pad.position.x)+pad.scale.x);
            let gap=Infinity;
            for(let j=0;j<digit;j++){
              const p=point[first+j];
              const delta=side*p.x-surface;
              if(j>=10*9&&abs(p.y-1000*pad.position.y)<5&&abs(p.z)<.15)gap=min(gap,abs(delta));
              if(abs(p.y-1000*pad.position.y)<12&&abs(p.z)<4&&delta<-.05)
                throw Error(index+' finger through button at '+t);
            }
            row.gap=max(row.gap,gap);
            return point[first+9*12];
          });
          const width=contact[0].distanceTo(contact[1]);
          row.wide=max(row.wide,width);
          row.narrow=min(row.narrow,width);
          const food=actor.getObjectByName('Garnish');
          if(food.position.y>1.048&&width>10)throw Error('open pinch during lift at '+t);
        }
        rows.push(row);
        dispose(actor);
      }
      return rows;
    }""")
    browser.close()
for row in rows:
    print(row)
    assert row["gap"] < .18 and row["stem"] > 1 and row["free"] > 3, row
    assert row["root"] > 0 and not row["folds"] and row["spread"] > 0, row
    assert 3 < row["wide"] - row["narrow"] < 4 and row["seek"] < .01, row
