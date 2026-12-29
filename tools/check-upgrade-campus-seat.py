"""Measure chair support, limb and furniture contact for all eight campus duets."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    rows = page.evaluate("""async () => {
      const T=await import('three'), {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const {min,max,abs,hypot}=Math, rows=[], rigs=new WeakMap();
      for(const name of ['createCrew','fromMesh']){
        const build=TourPeople[name];
        TourPeople[name]=(...args)=>{
          const rig=build(...args);
          rigs.set(rig.positions,rig);
          return rig;
        };
      }
      function probe(body,index) {
        const {indices:I,positions:p,groups}=rigs.get(body.geometry.attributes.position.array);
        const width=g=>max(I[g.start+1],I[g.start+2])-g.vert;
        const A=new T.Vector3(), B=A.clone(), C=A.clone();
        const row={index,low:1,high:-1,brace:1,seat:1,patch:1,spread:1,cuffs:1,
          column:1,bottom:1,table:1,elbow:1,boot:0,reach:1,turn:0,slip:0,skid:0,knee:1};
        rows.push(row);
        const legs=groups.filter(g=>g.trouser||g.shoe);
        const arms=groups.filter(g=>g.name.startsWith('Forearm'));
        const rest=p.slice();
        const joints=legs.filter(g=>g.trouser).map(g=>{
          // The two cuts have different panel topology. Only rows
          // across the actual knee, excluding the inseam, are tested.
          const w=width(g),from=w===27?13:10;
          const points=Array.from({length:w===27?10:12},()=>new T.Vector3());
          return ()=>{
            for(const [j,center] of points.entries()){
              center.setScalar(0);
              const start=g.from+3*(j+from)*w;
              for(let i=start;i<start+3*(w-1);i+=3)center.add(A.fromArray(p,i));
              center.divideScalar(w-1);
              for(let i=start;i<start+3*(w-1);i+=3)
                row.knee=min(row.knee,A.fromArray(p,i).distanceTo(center));
              if(j>1){
                A.subVectors(center,points[j-1]);
                B.subVectors(points[j-1],points[j-2]);
                row.turn=max(row.turn,A.angleTo(B)*180/Math.PI);
              }
            }
          };
        });
        return ()=>{
          const side=Math.sign(body.localToWorld(A.setScalar(0)).x);
          for(const sample of joints)sample();
          for(const g of legs) {
            let low=1,near=1,far=-1,left=1,right=-1,sole=1;
            for(let i=g.from;i<g.to;i+=3){
              const x=p[i],y=p[i+1],z=p[i+2];
              if(y>.75)continue;
              if(g.shoe) {
                sole=min(sole,y);
                row.slip=max(row.slip,abs(rest[i]-x),abs(rest[i+1]-y),abs(rest[i+2]-z));
              } else {
                if(y>.39&&z<.167&&z>-.167&&abs(x)<.221){
                  low=min(low,y-.4425);
                  if(y<.4427&&y>=.44245){
                    near=min(near,z);far=max(far,z);left=min(left,x);right=max(right,x);
                    if(rest[i+1]<.4427)row.skid=max(row.skid,hypot(rest[i]-x,rest[i+2]-z));
                  }
                }
                if(z<.178&&z>-.178&&abs(x)<.232&&y>.396)row.seat=min(row.seat,y-.4415);
                if(y<.35)row.cuffs=min(row.cuffs,x*g.side);
              }
              if(y<.45) {
                const dz=.356*(.41-.08*y/.42);
                row.brace=min(row.brace,hypot(abs(x)-.199,z-dz)-.016);
                if(y<.19&&y>.161)row.bottom=min(row.bottom,max(abs(abs(x)-.199)-.0095,z-.14062));
              }
              const r=hypot(x,z-.492/Math.sin(.91));
              row.column=min(row.column,r-(y<.026?.109:.024));
              if(r<.335)row.table=min(row.table,.701-y);
              if(y<.657)row.reach=min(row.reach,side*A.fromArray(p,i).applyMatrix4(body.matrixWorld).x);
            }
            if(g.trouser){
              row.low=min(row.low,low);row.high=max(row.high,low);
              row.patch=min(row.patch,far-near);
              row.spread=min(row.spread,right-left);
            }else{
              row.boot=max(row.boot,abs(sole));
            }
          }
          for(const arm of arms){
            const w=width(arm);
            for(let j=2;j<=7;j++){
              C.setScalar(0);
              const start=arm.from+j*3*w;
              for(let i=start;i<start+3*w;i+=3)C.add(A.fromArray(p,i));
              C.divideScalar(w);
              for(let i=start;i<start+3*w;i+=3)row.elbow=min(row.elbow,A.fromArray(p,i).distanceTo(C));
            }
          }
        };
      }
      for(const offset of [27,168])for(const id of [12,84,99,101]){
        const pair=await revision(cast[offset+id],new AbortController().signal);
        const probes=[];
        pair.traverse(n=>{if(n.geometry?.attributes.locks)probes.push(probe(n,offset+id+probes.length))});
        for(let i=0;i<97;i++){
          pair.userData.animate(i/8);
          pair.updateMatrixWorld(true);
          for(const sample of probes)sample();
        }
        dispose(pair);
      }
      return rows;
    }""")
    browser.close()
    assert len(rows) == 16
    for row in rows:
        print(row["index"], " ".join(f"{k} {v * (1 if k=='turn' else 1e3):.3f}"
                                    for k,v in row.items() if k!="index"))
        assert row["low"] > -.00005 and row["high"] < .0002, row
        assert row["seat"] > 0 and min(row["spread"], row["patch"]) > .04, row
        assert row["skid"] < .0002 and row["boot"] < .0001 and row["slip"] < .0001, row
        assert min(row[k] for k in ("brace", "bottom", "reach", "column", "table")) > .01, row
        assert row["cuffs"] > .004 and row["knee"] > .06 and row["turn"] < 30, row
        assert row["elbow"] > .025, row
