"""Check the underside of the cheek and both sides of the jaw through motion."""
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
    report = page.evaluate(r"""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const T=await import("three");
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

      const va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3();
      function normal(points,i,j,k,out){
        va.fromArray(points,i);
        vb.fromArray(points,j).sub(va);
        vc.fromArray(points,k).sub(va);
        return out.crossVectors(vb,vc);
      }
      const base=new T.Vector3(),current=new T.Vector3();
      const report={faces:0,poses:0,triangles:0,minDot:1,minArea:1,maxRatio:0,drift:0,examples:[]};
      // Compare the same triangles in the source and fitted head frame.
      // The back of the jaw wraps through column zero. Exclude the end
      // cap and the patches directly below the mobile lip and nose.
      function check({source,mesh},id) {
        const {V,indices:I}=mesh;
        for(let offset=0;offset<6*72*23;offset+=3) {
          const i=3*I[offset],j=3*I[offset+1],k=3*I[offset+2];
          if(min(i,j,k)<72*3 || min(source[i+2],source[j+2],source[k+2])>5.99)continue;
          normal(source,i,j,k,base);
          normal(V,i,j,k,current);
          const area=current.length()/base.length();
          const dot=current.normalize().dot(base.normalize());
          if(!Number.isFinite(area+dot))throw Error('Invalid jaw triangle '+id+' '+offset);
          if(dot<report.minDot){report.minDot=dot;report.lowest=[id,offset,i/3];}
          report.minArea=min(report.minArea,area);
          report.triangles++;
        }
        // Span between the lateral extrema of two levels
        // at the mouth and the zygomatic arch, in millimetres.
        function span(row){
          let lo=Infinity,hi=-Infinity;
          for(let i=3*72*row;i<3*72*(row+1);i+=3) {
            lo=min(lo,V[i]); hi=max(hi,V[i]);
          }
          return 10*(hi-lo);
        }
        const mouth=span(13),arch=span(24);
        if(mouth/arch>report.maxRatio){
          report.maxRatio=mouth/arch;
          report.broadest=id;
        }
        return [mouth,arch];
      }
      for(const row of cast.filter(r=>r.kind==='Human' && ['Uni','Sip Academy'].includes(r.tab))) {
        const root=await revision(row,new AbortController().signal);
        try {
          const body=root.getObjectByName('Mouth lining').parent;
          const sample=heads.get(body.geometry.attributes.position.array)();
          const posedPoints=body.geometry.attributes.position.array;
          let start;
          for(const t of [0,.71,1.71,3.43,5.11,8.14,0]) {
            root.userData.animate(t,1/24);
            const spans=check(sample,row.image);
            if(!start) {
              start=posedPoints.slice(0,72*24*3);
              if(/\/(?:pedia_)?uni-(0|13|47)\.webp$/.test(row.image))
                report.examples.push([row.tab,row.name,...spans]);
            } else if(t===0) {
              for(let k=0;k<start.length;k++) report.drift=max(report.drift,abs(start[k]-posedPoints[k]));
            }
            report.poses++;
          }
          report.faces++;
        } finally {dispose(root);}
      }
      return report;
    }""")
    browser.close()

print(report)
assert report["faces"] == 210 and report["poses"] == 1470
assert report["triangles"] > 3_000_000
assert report["minDot"] > .7 and report["minArea"] > .35
assert report["maxRatio"] < .96 and len(report["examples"]) == 6
assert report["drift"] < 1e-6
