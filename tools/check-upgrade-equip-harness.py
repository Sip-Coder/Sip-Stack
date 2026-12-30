"""Measure the apron straps against each skinned uniform, including the wine pour."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async ()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const staff=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human' && /apron/.test(r.look));
      const stats={aprons:staff.length,poses:0,studs:0,oldGap:0,crown:0,minimum:1,
        front:0,back:0,lower:0,tucked:1,step:0,loop:0,over:1,overMax:0,hits:0};
      const ray=new T.Ray(),v=new T.Vector3(),hit=v.clone();
      const inverse=new T.Matrix4();
      for(const row of staff) {
        const actor=await revision(row,new AbortController().signal);
        try {
          const {index,attributes:{position:p,skinIndex}}=actor.geometry;
          const {duration,animate,equipPanels:{x:waist}}=actor.userData;
          const thread=actor.getObjectByName('Service embroidery');
          const chest=actor.skeleton.bones[waist+1];
          const check=(ok,text)=>{if(!ok)throw Error(row.image+' '+text)};
          let shirt;
          for(let i=0;i<p.count;i++)if(skinIndex.getX(i)===waist && !p.getX(i)
            && p.getY(i)===Math.fround(.041) && p.getY(i+2)===Math.fround(.08)){shirt=i;break;}
          const surface=[],belt=[],bib=[];
          const pts=Array.from({length:389},()=>v.clone());
          for(let i=0;i<index.count;i+=3) {
            const k=index.getX(i)-shirt;
            if(k>=389 && k<440 || k>=455 && k<506)check(index.getX(i)===index.getX(i+1)
              && index.getX(i)===index.getX(i+2),'Detached strap still visible');
            if(k<0 || k>=389 || k>=224 && k<296)continue;
            const group=k<224?surface:k<344?belt:bib;
            group.push([pts[k],pts[index.getX(i+1)-shirt],pts[index.getX(i+2)-shirt]]);
          }
          // All comparisons in the chest frame. The belt and bottom rows
          // move independently, so project them against the posed geometry.
          function gap(group,point,shoulder=false) {
            ray.origin.set(point.x,shoulder?.369:point.y,0);
            ray.direction.subVectors(point,ray.origin).normalize();
            const length=point.distanceTo(ray.origin);
            let d=Infinity;
            for(const [a,b,c] of group) {
              if(ray.origin.x<Math.min(a.x,b.x,c.x) || ray.origin.x>Math.max(a.x,b.x,c.x))continue;
              if(ray.intersectTriangle(a,b,c,false,hit))d=Math.min(d,length-ray.origin.distanceTo(hit));
            }
            return d;
          }
          // Project the upper strap onto the lower one. The dye and
          // the raised edges should cross in the same order as the core.
          const under=Array.from({length:16*15},()=>v.clone()),patch=[];
          for(let r=0;r<15;r++)for(let j=0;j<14;j++) {
            const i=r*15+j;
            patch.push([under[i],under[i+1],under[i+16]],[under[i],under[i+16],under[i+15]]);
          }
          function overlap(){
            for(let i=0;i<under.length;i++)thread.getVertexPosition(63*15+i,under[i]).applyMatrix4(inverse);
            const before=stats.hits;
            for(let r=65;r<=76;r++)for(let j=0;j<15;j++) {
              thread.getVertexPosition((104+r)*15+j,v).applyMatrix4(inverse);
              const d=gap(patch,v);
              if(!Number.isFinite(d))continue;
              stats.over=Math.min(stats.over,d);
              stats.overMax=Math.max(stats.overMax,d);
              stats.hits++;
            }
            check(stats.hits>before,'Straps no longer cross');
          }
          const dense=[1,25,70,110].some(i=>row.image.endsWith('/shots-'+i+'.webp'));
          const count=dense?Math.ceil(60*duration):18;
          const first=[],last=[];
          for(let frame=0;frame<=count;frame++) {
            stats.poses++;
            animate(duration*frame/count);
            actor.updateMatrixWorld(true);
            inverse.copy(chest.matrixWorld).invert().multiply(actor.matrixWorld);
            const exact=!dense || frame%6===0 || frame===count;
            if(exact)for(let i=0;i<389;i++) {
              if(frame && i>=96 && i<296)continue;
              actor.getVertexPosition(shirt+i,pts[i]).applyMatrix4(inverse);
            }
            if(exact)overlap();
            if(!frame) {
              for(const i of [402,405,468,471]) {
                actor.getVertexPosition(shirt+i,v).applyMatrix4(inverse);
                stats.oldGap=Math.max(stats.oldGap,gap(surface,v,true));
              }
              for(let i=shirt+800;i<p.count;i++)if(skinIndex.getX(i)===waist+1
                && Math.abs(p.getX(i)+.102)<.001 && Math.abs(p.getY(i)-.361)<.001) {
                for(const start of [i,i+24]) {
                  let lo=1,hi=-1;
                  for(let j=start;j<start+24;j++) {
                    actor.getVertexPosition(j,v).applyMatrix4(inverse);
                    const d=gap(bib,v);
                    lo=Math.min(lo,d);
                    hi=Math.max(hi,d);
                  }
                  check(lo<0 && hi>.002 && hi<.015,'Stud left apron');
                  stats.studs++;
                }
                break;
              }
            }
            for(const side of [0,1])for(let r=0;r<104;r++) {
              // Both ends and the top of the shoulder share a rigid frame.
              // The lower cross-over and belt are sampled throughout.
              for(const j of frame?[7]:[1,7,13]) {
                const i=(side*104+r)*15+j;
                thread.getVertexPosition(i,v).applyMatrix4(inverse);
                if(!frame)first[i]=v.clone(),last[i]=v.clone();
                if(dense)stats.step=Math.max(stats.step,v.distanceTo(last[i]));
                if(frame===count)stats.loop=Math.max(stats.loop,v.distanceTo(first[i]));
                last[i].copy(v);
                if(!exact || (frame && r<=53))continue;
                if(r<=1 || r===103) {
                  const d=-gap(r===103?belt:bib,v);
                  stats.tucked=Math.min(stats.tucked,d);
                  continue;
                }
                const d=gap(surface,v,r<=53);
                if(r<5)stats.front=Math.max(stats.front,d);
                else if(r<=53)stats.crown=Math.max(stats.crown,d);
                else if(r<=81)stats.back=Math.max(stats.back,d);
                else stats.lower=Math.max(stats.lower,d);
                if(r>=5)stats.minimum=Math.min(stats.minimum,d);
              }
            }
          }
          check(stats.minimum>.0001 && stats.crown<.006 && stats.back<.012 && stats.lower<.014 &&
            stats.tucked>.0001 && stats.loop<.00001 && stats.step<.005 &&
            stats.front<.026 && stats.over>.0001 && stats.overMax<.011,JSON.stringify(stats));
        }finally{dispose(actor)}
      }
      if(staff.length!==27 || stats.studs!==54 || stats.oldGap<.01)throw Error(JSON.stringify(stats));
      return stats;
    }"""))
    browser.close()
