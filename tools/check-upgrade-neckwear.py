"""Exercise the actual Original and Upgrade II collar meshes in both campuses."""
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
    result = page.evaluate("""async () => {
      const {model,dispose}=await import('./models.js'), {revision}=await import('../upgrades/revision.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1'), {Vector3,Box3}=await import('three');
      const members=await (await fetch('./campus-data/roster.json')).json();
      const signal=new AbortController().signal;
      // The selected actor is built before any conversation partner.
      let rig;
      for(const name of ['createCrew','createVisitor','fromMesh']){
        const make=TourPeople[name];
        TourPeople[name]=(...args)=>{const r=make(...args); rig??=r; return r};
      }
      function delta(a,b){
        let d=0;
        for(let i=0;i<a.length;i++)d=Math.max(d,Math.abs(a[i]-b[i]));
        return a.length===b.length?d:Infinity;
      }
      const report={bow:0,ribbon:0,tie:0,kerchief:0,poses:0,anchorMM:0,replay:0,travelMM:0,stretchMM:0,clasps:0};
      for(const edition of ['uni','pedia_uni'])for(const [id,m] of members.entries()){
        const kind={...m.spec,...(edition==='pedia_uni'&&m.changes)}.neckwear;
        if(!kind)continue;
        const key=edition+'-'+id, row=cast.find(r=>r.image.endsWith('/'+key+'.webp'));
        const check=(ok,what)=>{if(!ok)throw Error(key+' '+what)};
        const target=kind==='bow'||kind==='ribbon';
        report[kind]++;
        async function collar(make){
          rig=null;
          const root=await make(row,signal);
          let body;
          root.traverse(o=>{if(o.geometry?.attributes.position?.array===rig.positions)body=o});
          const mesh=body.parent.children.find(o=>o!==body&&!o.matrixAutoUpdate&&o.geometry?.attributes.stitch);
          check(mesh?.visible,'missing collar');
          return {root,body,mesh,geo:mesh.geometry};
        }
        const original=await collar(model);
        const {root,body,mesh,geo}=await collar(revision);
        const {position,normal}=geo.attributes, P=position.array, N=normal.array;
        const before=original.geo.attributes;
        check(!('drape' in original.mesh.userData)&&P!==before.position.array,'changed or shared Original');
        check(target===(delta(P,before.position.array)>0),'wrong retrofit');
        if(!target){
          for(const [key,a] of Object.entries(geo.attributes))
            check(delta(a.array,before[key].array)===0,'control changed '+key);
          check(delta(geo.index.array,original.geo.index.array)===0,'control triangles changed');
        }
        check(geo.index.array.every(i=>i<position.count),'index outside mesh');
        for(const a of Object.values(geo.attributes))
          check(a.count===position.count&&a.array.every(Number.isFinite),'bad attributes');
        const neck=rig.groups.find(g=>g.name==='Neck');
        const n=rig.indices[neck.start+2]-rig.indices[neck.start];
        const centre=new Vector3(),p=new Vector3(),base=P.slice();
        // Optional waistcoats occupy an unchanged prefix of this same draw call.
        const first=P.findIndex((x,i)=>x!==before.position.array[i]);
        const box=new Box3();
        if(target){
          for(let i=first-first%3;i<P.length;i+=3)box.expandByPoint(p.fromArray(P,i));
          const {min,max}=box, half=Math.max(-min.x,max.x);
          check(first>=0&&min.z>0&&-min.x>.6*half&&max.x>.6*half&&max.y>0,'missing or misplaced wings');
          check(kind!=='ribbon'||min.y<0,'missing ribbon tails');
        }
        const {stitch}=geo.attributes;
        const edges=[];
        if(target){
          let clasp=0,silk=0;
          for(let j=0;j<position.count;j++){
            if(stitch.getW(j)===-32){
              clasp++;
              check(stitch.getZ(j)===0,'brass dyed as fabric');
            }
            if(stitch.getW(j)===-31)silk++;
          }
          check(silk>2000,'missing silk');
          check(clasp===(id===33&&kind==='ribbon'?225:0),'wrong clasp');
          if(clasp)report.clasps++;
          if(kind==='ribbon'){
            // Two panel grids, each with 19 columns and 25 rows. Their
            // stitch v is the unrolled length and u stays fixed per column.
            for(let j=19;j<position.count;j++){
              if(stitch.getW(j)!==-31||stitch.getX(j)!==stitch.getX(j-19))continue;
              const step=stitch.getY(j)-stitch.getY(j-19);
              if(step>110&&step<165)edges.push(j*3);
            }
            check(edges.length===2*19*24,'missing vertical strips '+edges.length);
          }
        }
        const length=(a,i)=>Math.hypot(a[i]-a[i-57],a[i+1]-a[i-56],a[i+2]-a[i-55]);
        let saved,travel=0;
        for(const t of [0,.18,.42,.68,1.21,2.64,4.81,5.33,8.02,.42]){
          root.userData.animate(t,1/60);
          root.updateMatrixWorld(true);
          report.poses++;
          check(P.every(Number.isFinite)&&N.every(Number.isFinite),'bad pose '+t);
          // Measure the posed neck ring in the accessory frame, after all motion.
          const frame=mesh.matrixWorld.clone().invert().multiply(body.matrixWorld);
          centre.set(0,0,0);
          let right=0,front=0;
          for(let i=0;i<n;i++){
            p.fromBufferAttribute(body.geometry.attributes.position,neck.from/3+i).applyMatrix4(frame);
            centre.add(p);
            right+=p.x*Math.sin(2*Math.PI*i/n);
            front+=p.z*Math.cos(2*Math.PI*i/n);
          }
          const drift=1000*centre.length()/n;
          report.anchorMM=Math.max(report.anchorMM,drift);
          check(drift<.1&&right>0&&front>0,'collar alignment '+t+' drift mm '+drift);
          for(let i=0;i<P.length;i+=3){
            const d=Math.hypot(P[i]-base[i],P[i+1]-base[i+1],P[i+2]-base[i+2]);
            if(d>1e-6)check(kind==='ribbon'&&i>=first&&base[i+1]<box.max.y*.5,'moving sewn area');
            travel=Math.max(travel,1000*d);
          }
          for(const i of edges)
            report.stretchMM=Math.max(report.stretchMM,1000*Math.abs(length(P,i)-length(base,i)));
          check(report.stretchMM<.001,'tail stretch mm '+report.stretchMM);
          if(t===.42){
            const buffers=[P,N,mesh.matrixWorld.elements];
            if(!saved)saved=buffers.map(b=>b.slice());
            else for(const [j,b] of buffers.entries())
              report.replay=Math.max(report.replay,delta(b,saved[j]));
            check(report.replay<1e-5,'reverse seek '+report.replay);
          }
        }
        report.travelMM=Math.max(report.travelMM,travel);
        check(travel<15&&(!(m.walk&&kind==='ribbon')||travel>.25),'tail travel mm '+travel);
        dispose(original.root);
        dispose(root);
      }
      return report;
    }""")
    browser.close()
    print(result)
    assert result["clasps"] == 2
    assert [result[k] for k in ("bow", "ribbon", "tie", "kerchief")] == [26, 6, 2, 9]
