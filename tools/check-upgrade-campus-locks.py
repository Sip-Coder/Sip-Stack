"""Check deterministic motion of attached hair on both campus rigs."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/")+"/people/")
    page.wait_for_selector("article")
    results = page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const T=await import('three');
      let mesh,rig;
      for(const key of ['createCrew','fromMesh']){
        const make=TourPeople[key];
        TourPeople[key]=(source,...args)=>{
          const spec=key==='fromMesh'?source.spec:source;
          const pose=spec.studioPose;
          spec.studioPose=(m,...params)=>{
            mesh=m;
            return pose(m,...params);
          };
          return rig=make(source,...args);
        };
      }
      let pinned=0,diameter=0,maxSpeed=0,seek=0,frames=0;
      const cases=[];
      for(const base of [27,168])for(const id of [0,1,2,5,6,8,31,32,33]) {
        const dynamic=[1,6,8,31,33].includes(id);
        const root=await revision(cast[base+id],new AbortController().signal);
        root.userData.animate(0);
        const {V,N,groups,head}=mesh;
        const hair=groups.find(g=>g.name==='Hair');
        const fixed=groups.filter(g=>/hat|cap|spectacles|earring/i.test(g.name));
        const rest=V.slice(),previous=V.slice(hair.from,hair.to);
        const point=i=>new T.Vector3().fromArray(rig.positions,i);
        const tips=[],neck=groups.find(g=>g.name==='Neck');
        for(let i=hair.from;i<hair.to;i+=3)if(V[i+1]<head-8.3)tips.push(i);
        const shirt=groups.find(g=>/sweater|blouse/i.test(g.name));
        let travel=0,last,collar=1,cloth=.025;
        const fps=10;
        const count=dynamic?Math.ceil(fps*({1:6.7,6:6.58,8:8.13,31:7.46,33:8.93}[id])):2;
        for(let frame=1;frame<=count;frame++) {
          root.userData.animate(dynamic?frame/fps:frame);
          frames++;
          for(const g of fixed) for(let i=g.from;i<g.to;i++)pinned=Math.max(pinned,Math.abs(V[i]-rest[i]));
          for(let i=hair.from;i<hair.to;i+=3) {
            const delta=Math.hypot(V[i]-rest[i],V[i+2]-rest[i+2]);
            if(!dynamic||rest[i+1]>=head-3.65)pinned=Math.max(pinned,delta);
            pinned=Math.max(pinned,Math.abs(V[i+1]-rest[i+1]));
            if(!dynamic)continue;
            const k=i-hair.from;
            const radius=Math.hypot(V[i],V[i+2]+2);
            diameter=Math.max(diameter,Math.abs(radius-Math.hypot(rest[i],rest[i+2]+2)));
            maxSpeed=Math.max(maxSpeed,fps*Math.hypot(V[i]-previous[k],V[i+2]-previous[k+2]));
            if(delta===0)continue;
            const norm=Math.hypot(N[i],N[i+1],N[i+2]);
            if(!(norm>.99&&norm<1.01))throw Error('invalid strand normal');
            travel=Math.max(travel,delta);
          }
          previous.set(V.subarray(hair.from,hair.to));
          if(frame===1)last=previous.slice();
          if(!dynamic||frame%5)continue;
          // Check the posed lower locks against the actual nearest neck
          // triangles. The ears and frames are entirely above these tips.
          const f=new T.Triangle(),q=new T.Vector3();
          const ends=tips.map(point);
          const minY=Math.min(...ends.map(v=>v.y));
          for(let j=shirt.start;j<shirt.end;j+=3){
            const i0=3*rig.indices[j],i1=3*rig.indices[j+1],i2=3*rig.indices[j+2];
            const a=rig.positions,limit=minY-cloth;
            if(a[i0+1]<limit&&a[i1+1]<limit&&a[i2+1]<limit)continue;
            f.set(point(i0),point(i1),point(i2));
            for(const p of ends)cloth=Math.min(cloth,p.distanceTo(f.closestPointToPoint(p,q)));
          }
          for(let j=neck.start;j<neck.end;j+=3){
            f.set(...[0,1,2].map(k=>point(3*rig.indices[j+k])));
            for(const a of ends)collar=Math.min(collar,a.distanceTo(f.closestPointToPoint(a,q)));
          }
        }
        root.userData.animate(dynamic?1/fps:1);
        for(let i=0;i<last.length;i++)seek=Math.max(seek,Math.abs(V[hair.from+i]-last[i]));
        if(dynamic){
          cases.push({index:base+id,travelMM:10*travel,neckMM:1000*collar,shirtMM:1000*cloth});
        }
        dispose(root);
      }
      return {frames,cases,pinned,diameter,maxSpeed,seek};
    }""")
    browser.close()

print(results)
assert len(results["cases"]) == 10
assert results["seek"] == 0 and results["pinned"] == 0
assert results["diameter"] < .00001  # cm
assert 0 < results["maxSpeed"] < 11  # cm/s, sampled at 10 Hz
for result in results["cases"]:
    assert 2 < result["travelMM"] < 11, result
    assert result["neckMM"] > .75 and result["shirtMM"] > .75, result
