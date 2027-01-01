"""Measure the host pockets against the posed apron from pour through rest."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    stats = page.evaluate("""async ()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const rows=cast.filter(r=>r.tab==='Sip Equip' && r.role==='Tasting host' && /apron/.test(r.look));
      const stats={hosts:rows.length,poses:0,waist:0,chest:0,minimum:Infinity,penPockets:0};
      const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1)),hit=new T.Vector3();
      const point=hit.clone(),frame=new T.Matrix4();
      for(const row of rows){
        const actor=await revision(row,new AbortController().signal);
        try {
          const {duration,animate,equipPanels:{x:waist}}=actor.userData;
          const {index,attributes:{position:p,skinIndex}}=actor.geometry;
          const hips=actor.skeleton.bones[waist];
          let shirt=0;
          while(shirt<p.count && !(skinIndex.getX(shirt)===waist &&
            p.getY(shirt)===Math.fround(.041) && !p.getX(shirt)))shirt++;
          if(shirt===p.count)throw Error(row.image+' shirt missing');
          const bib=shirt+344,patch=shirt+539;
          const chest=p.getY(patch+46)>.2 && p.getY(patch+46)<.24;
          if(chest)stats.penPockets++;
          const cloth=Array.from({length:45},()=>new T.Vector3()),faces=[];
          for(let i=0;i<index.count;i+=3){
            const tri=[0,1,2].map(j=>cloth[index.getX(i+j)-bib]);
            if(tri.every(Boolean))faces.push(tri);
          }
          // Probe the two pocket faces (not the brass trim) over their
          // full width, including the seams and the lip of the opening.
          const patches=[];
          for(let i=0;i<index.count;i+=3){
            const k=index.getX(i)-patch;
            if(k>=0 && k<18 || chest && k>=46 && k<55)
              patches.push([k<18?'waist':'chest',...index.array.slice(i,i+3)]);
          }
          if(patches.length!==(chest?24:16))throw Error(row.image+' pocket topology');
          const a=hit.clone(),b=hit.clone(),c=hit.clone();
          function sample(part,first,second,third){
            actor.getVertexPosition(first,a).applyMatrix4(frame);
            actor.getVertexPosition(second,b).applyMatrix4(frame).sub(a);
            actor.getVertexPosition(third,c).applyMatrix4(frame).sub(a);
            const x0=a.x+Math.min(0,b.x,c.x),x1=a.x+Math.max(0,b.x,c.x);
            const y0=a.y+Math.min(0,b.y,c.y),y1=a.y+Math.max(0,b.y,c.y);
            const nearby=faces.filter(([u,v,w])=>Math.max(u.x,v.x,w.x)>=x0 &&
              Math.min(u.x,v.x,w.x)<=x1 && Math.max(u.y,v.y,w.y)>=y0 && Math.min(u.y,v.y,w.y)<=y1);
            for(let j=0;j<=12;j++)for(let k=0;k<=12-j;k++){
              point.copy(a).addScaledVector(b,j/12).addScaledVector(c,k/12);
              // Bias the old hem 10 microns inside the lower bib boundary.
              ray.origin.set(point.x,Math.max(.03601,point.y),.5);
              let front=-Infinity;
              for(const [u,v,w] of nearby){
                if(point.x<Math.min(u.x,v.x,w.x) || point.x>Math.max(u.x,v.x,w.x))continue;
                if(ray.intersectTriangle(u,v,w,false,hit))front=Math.max(front,hit.z);
              }
              if(!Number.isFinite(front))throw Error(row.image+' missed bib');
              const gap=1000*(point.z-front);
              stats[part]=Math.max(stats[part],gap);
              if(gap<stats.minimum){
                stats.minimum=gap;
                stats.closest=[row.image,part,first-patch,j,k];
              }
            }
          }
          for(const t of [1.6,3.05,4.9,8.9,...Array.from({length:48},(_,k)=>duration*k/48)]){
            animate(t);
            actor.updateMatrixWorld(true);
            frame.copy(hips.matrixWorld).invert().multiply(actor.matrixWorld);
            cloth.forEach((v,i)=>actor.getVertexPosition(bib+i,v).applyMatrix4(frame));
            for(const patchFace of patches)sample(...patchFace);
            stats.poses++;
          }
        } finally {dispose(actor);}
      }
      return stats;
    }""")
    browser.close()
    print(stats)
    assert stats['hosts'] == 9 and stats['penPockets'] == 7
    assert stats['minimum'] > 0 and max(stats['waist'], stats['chest']) < 7
