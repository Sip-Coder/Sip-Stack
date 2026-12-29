"""Check the nape, inner elbow volume and wrist normals across both workshops."""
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
      const {min,max}=Math, rows=[];
      let rig;
      for(const key of ['createCrew','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{const created=build(...args);rig??=created;return created;};
      }
      const v=new T.Vector3(), c=v.clone(), x=v.clone(), y=v.clone(), z=v.clone();
      const tri=new T.Triangle(x,y,z);
      for(const offset of [27,168])for(const id of [34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,80,81,82,83,86,87,88,89,90,91,92,93,94,95,96,97,98,103,104]){
        rig=null;
        const actor=await revision(cast[offset+id],new AbortController().signal);
        const {indices:I,positions:p,normals:n,groups}=rig;
        const joint=name=>groups.find(g=>g.name===name);
        const width=g=>max(I[g.start+1],I[g.start+2])-g.vert;
        const neck=joint('Neck'), face=joint('Portrait');
        const arms=[' R',' L'].map(side=>joint('Forearm'+side));
        const head=face.vert+24*72,point=i=>v.fromArray(p,3*i);
        const skull=()=>c.copy(point(head+18)).lerp(point(head+54),.5);
        // Compute the largest ball inscribed in the neutral skull around
        // the ear plane, using triangle distances on the posed skin.
        let radius=1,margin=1,elbow=1,wrist=1,unit=1;
        skull();
        for(let i=face.start;i<face.start+6*72*42;i+=3) {
          x.copy(point(I[i]));y.copy(point(I[i+1]));z.copy(point(I[i+2]));
          // A compressed Academy cell at the pole may collapse to
          // an edge. Use all three segments for a zero-area facet.
          if(tri.getArea()>1e-12){
            radius=min(radius,tri.closestPointToPoint(c,v).distanceTo(c));
          }else for(const [a,b] of [[x,y],[y,z],[z,x]]){
            const t=a.equals(b)?a:new T.Line3(a,b).closestPointToPoint(c,true,v);
            radius=min(radius,t.distanceTo(c));
          }
        }
        for(let i=0;i<=54;i++){
          actor.userData.animate(i*.221,.221);
          skull();
          for(let j=neck.to/3-width(neck);j<neck.to/3;j++)
            margin=min(margin,radius-point(j).distanceTo(c));
          for(const arm of arms){
            const w=width(arm);
            for(const r of [2,3,4,5,6,7,14,15,16]){
              const start=arm.vert+w*r;
              c.set(0,0,0);
              for(let j=0;j<w;j++)c.add(point(start+j));
              c.divideScalar(w);
              for(let j=0;j<w;j++){
                const d=point(start+j).distanceTo(c);
                if(r<8)elbow=min(elbow,d);
                else wrist=min(wrist,d);
                unit=min(unit,v.fromArray(n,3*(start+j)).length());
              }
            }
          }
        }
        rows.push({index:offset+id,radius,margin,elbow,wrist,unit});
        dispose(actor);
      }
      return rows;
    }""")
    browser.close()
    assert len(rows) == 128
    for key in ("margin", "elbow", "wrist", "unit"):
        print(key, min(rows, key=lambda r:r[key]))
    for row in rows:
        assert row["margin"] > .01 and row["elbow"] > .012, row
        assert row["wrist"] > .014 and row["unit"] > .98, row
