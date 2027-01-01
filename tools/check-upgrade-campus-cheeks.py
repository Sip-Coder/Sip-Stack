"""Measure lower cheeks in the source head frame, independent of head turns."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="no-preference")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    report = page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {createSurface}=await import('../upgrades/surface.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const {abs,min,max}=Math;

      // Snapshot the wrapped head before the studio fit. Associate it
      // with the posed body buffer so a partner cannot replace the lead.
      const heads=new WeakMap();
      for(const key of ['createCrew','createVisitor','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const spec=key==='fromMesh'?args[0].spec:args[0];
          const pose=spec?.studioPose;
          if(!pose)return build(...args);
          let head;
          spec.studioPose=(mesh,...params)=>{
            head??={mesh,source:mesh.V.slice(0,72*61*3)};
            return pose(mesh,...params);
          };
          const rig=build(...args);
          heads.set(rig.positions,()=>head);
          return rig;
        };
      }

      // Follow the same three vertices per side, near the corner of
      // the mouth. Heading and jaw travel must not bias the result.
      function landmarks({mesh,source}){
        const {head,spec,V}=mesh;
        const {width,length}=spec.identity;
        const sides=[-1,1].map(sign=>{
          const candidates=[];
          for(let i=0;i<source.length;i+=3){
            if(source[i+2]<3.31)continue;
            const dx=source[i]/width-sign*4.72,dy=(source[i+1]-head)/length+5.86;
            candidates.push([dx*dx+dy*dy,i]);
          }
          return candidates.sort((a,b)=>a[0]-b[0]).slice(0,3).map(p=>p[1]);
        });
        const mean=(indices,axis)=>10*indices.reduce((sum,i)=>sum+(V[i+axis]-source[i+axis]),0)/indices.length;
        return ()=>[mean(sides[1],0)-mean(sides[0],0), ...sides.flatMap(s=>[mean(s,1),mean(s,2)])];
      }

      // UVs on the far cheek used to collapse into a narrow stripe
      // on actors who started the scene facing their partner.
      function checkGrain(body) {
        const {labRest:p}=body.geometry.attributes;
        for(let row=14;row<=25;row++)for(let col=23;col<=49;col++){
          const i=row*72+col;
          const across=p.getX(i+1)-p.getX(i),up=p.getY(i+72)-p.getY(i);
          if(!(across>.004 && across<.009 && up>.002 && up<.006 && p.getZ(i)===0))
            throw Error('Distorted face grain at '+[row,col,across,up]);
        }
      }

      const report={count:0,poses:0,minWidth:0,maxWidth:0,depth:0,drift:0,motion:[]};
      for(const prefix of ['uni','pedia_uni'])for(let id=0;id<105;id++){
        const row=cast.find(r=>r.image.endsWith('/'+prefix+'-'+id+'.webp'));
        const signal=new AbortController().signal;
        const root=await revision(row,signal);
        let surface;
        try {
          const body=root.getObjectByName('Mouth lining').parent;
          const snapshot=heads.get(body.geometry.attributes.position.array)?.();
          if(!snapshot)throw Error("Missing head frame for "+row.image);
          const read=landmarks(snapshot);
          const dense=id===0||id===13;
          if(dense)surface=await createSurface(root,row,signal);
          const times=dense?Array.from({length:301},(_,i)=>i/24):[0,.69,1.8,3.12,5.74,7.28];
          const at=t=>{root.userData.animate(t,1/24);return read();};
          const poses=times.map(at);
          for(const [width,,left,,right] of poses) {
            report.minWidth=min(report.minWidth,width);
            report.maxWidth=max(report.maxWidth,width);
            report.depth=max(report.depth,abs(left),abs(right));
          }
          if(dense){
            checkGrain(body);
            const range=i=>max(...poses.map(p=>p[i]))-min(...poses.map(p=>p[i]));
            const step=max(...poses.slice(1).flatMap((p,k)=>p.map((x,i)=>abs(x-poses[k][i]))));
            report.motion.push({name:row.name,tab:row.tab,rise:min(range(1),range(3)),
              travel:min(range(2),range(4)),step});
          }
          for(const k of [Math.floor(times.length/2),0])
            at(times[k]).forEach((x,i)=>report.drift=max(report.drift,abs(x-poses[k][i])));
          report.count++;
          report.poses+=poses.length;
        } finally {surface?.dispose();dispose(root);}
      }
      return report;
    }""")
    browser.close()

print(report)
assert report["count"] == 210 and len(report["motion"]) == 4
# Millimetres relative to the source. The former stacked fit added
# over 3 mm of width and roughly 2 mm of projection, even in silence.
assert report["minWidth"] > -2.5 and report["maxWidth"] < 2.5
assert report["depth"] < 1.6 and report["drift"] < .001
for actor in report["motion"]:
    assert .6 < actor["rise"] < 3 and .35 < actor["travel"] < 2
    assert actor["step"] < 1
