"""Check open-hand anatomy, support, and replay on both Sip Equip readers."""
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
    print(page.evaluate("""async () => {
      const T=await import('three');
      const {dispose}=await import('./models.js');
      const {revision}=await import('../upgrades/revision.js');
      const stats={frames:0,minimum:1,highestPad:0,minStagger:1,minThumb:1};
      const v=new T.Vector3(),a=v.clone(),b=v.clone(),c=v.clone(),n=v.clone();
      for(const id of [33,36]){
        const row=cast.find(r=>r.image.endsWith('/shots-'+id+'.webp'));
        const root=await revision(row,new AbortController().signal);
        const check=(ok,msg)=>{if(!ok)throw Error(row.image+' '+msg);};
        try {
          const {animate,duration,equipPanels}=root.userData;
          const mesh=root.getObjectByName('Fingertips');
          const {index,attributes:{position:p,normal}}=mesh.geometry;
          const {digits,palms,nails}=mesh.userData;
          const frames=Math.round(duration*60);
          let rest;
          const heights=[[],[]];
          // Coincident vertices straddle different UV zones at a web
          // and around the thumb. After welding, every edge must have
          // two opposite uses except at the opening under the cuff.
          function closed(s){
            const {head,tail,end}=palms[s], [lo,hi]=digits[s];
            const [plate,limit]=nails[s];
            const inHand=k=>(k>=lo&&k<hi)||(k>=head&&k<head+84)||(k>=tail&&k<end);
            const key=k=>v.fromBufferAttribute(p,k).toArray().map(x=>Math.round(1e6*x)).join(',');
            const edges=new Map();
            for(let i=0;i<index.count;i+=3){
              const face=[index.getX(i),index.getX(i+1),index.getX(i+2)];
              if(face[0]>=plate&&face[0]<limit){
                a.fromBufferAttribute(p,face[0]);
                b.fromBufferAttribute(p,face[1]).sub(a);
                c.fromBufferAttribute(p,face[2]).sub(a);
                check(b.cross(c).dot(n.fromBufferAttribute(normal,face[0]))>0,'inverted nail');
              }
              if(!face.every(inHand))continue;
              for(let j=0;j<3;j++){
                const from=face[j],to=face[(j+1)%3];
                if(from>=head&&from<head+28&&to>=head&&to<head+28)continue;
                const u=key(from),v=key(to);
                check(u!==v,'collapsed edge');
                const k=u<v?u+'/'+v:v+'/'+u;
                const edge=edges.get(k)||{uses:0,winding:0};
                edge.uses++;
                edge.winding+=u<v?1:-1;
                edges.set(k,edge);
              }
            }
            for(const {uses,winding} of edges.values())check(uses===2&&!winding,'open or folded seam');
          }
          for(let frame=0;frame<=frames;frame++){
            animate(frame*duration/frames);
            if(!frame)rest=p.array.slice();
            stats.frames++;
            for(const [s,[start]] of digits.entries()){
              if(!frame||frame===frames/2)closed(s);
              const joint=root.skeleton.bones[equipPanels.getComponent(s+2)+3];
              const inv=joint.quaternion.clone().invert();
              // PIP crest on the little finger relative to the palm.
              const crest=v.fromBufferAttribute(p,start+36).sub(joint.position).applyQuaternion(inv).divide(joint.scale);
              heights[s].push(Math.abs(crest.x));
              const reach=[];
              for(let f=0;f<5;f++){
                const first=start+144*f;
                const tip=v.fromBufferAttribute(p,first+132).sub(joint.position).applyQuaternion(inv).divide(joint.scale);
                reach.push(-tip.y);
                if(f===4)stats.minThumb=Math.min(stats.minThumb,tip.z);
                let pad=Infinity;
                for(let k=first;k<first+144;k++){
                  const y=p.getY(k);
                  stats.minimum=Math.min(stats.minimum,y);
                  if(k>=first+72)pad=Math.min(pad,y);
                }
                stats.highestPad=Math.max(stats.highestPad,pad);
              }
              stats.minStagger=Math.min(stats.minStagger,reach[2]-reach[0]);
              check(reach[2]>reach[1]&&reach[2]>reach[3]&&reach[1]>reach[0],'finger order');
            }
          }
          const [still,tracking]=heights.map(h=>Math.max(...h)-Math.min(...h));
          check(still<.0001&&tracking>.003&&tracking<.005,'unexpected reading hand flex');
          check(rest.every((x,i)=>Math.abs(x-p.array[i])<1e-6),'loop drift');
        } finally {dispose(root);}
      }
      if(!(stats.minimum>=.80565&&stats.highestPad<=.806&&stats.minStagger>.02&&stats.minThumb>.045))
        throw Error('Check page support, finger lengths and thumb opening '+JSON.stringify(stats));
      return stats;
    }"""))
    browser.close()
