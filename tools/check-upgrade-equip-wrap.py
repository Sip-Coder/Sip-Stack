"""Check posed tea uniforms against their own shirt, sash and skirt."""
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
      const stats={frames:0,top:0,hem:0,piping:0,collar:0,step:0,loop:0,cover:-1,knot:1};
      const v=new T.Vector3(),hit=v.clone(),q=new T.Quaternion(),ray=new T.Ray();
      for(const id of [38,39,42,78]) {
        const row=cast.find(r=>r.image.endsWith('/shots-'+id+'.webp'));
        const actor=await revision(row,new AbortController().signal);
        try {
          const {duration,animate,equipPanels:{x:waist}}=actor.userData;
          const {position:p,skinIndex,restPosition}=actor.geometry.attributes;
          const hips=actor.skeleton.bones[waist],index=actor.geometry.index.array;
          const trim=actor.getObjectByName('Service embroidery');
          let base=0;
          while(base<p.count && !(skinIndex.getX(base)===waist && p.getY(base)===Math.fround(.041)))base++;
          const points=Array.from({length:898},()=>v.clone());
          const triangles=(lo,hi)=>{
            const list=[];
            for(let i=0;i<index.length;i+=3) {
              const x=index[i]-base,y=index[i+1]-base,z=index[i+2]-base;
              if(Math.min(x,y,z)>=lo && Math.max(x,y,z)<=hi)
                list.push(new T.Triangle(points[x],points[y],points[z]));
            }
            return list;
          };
          const shirt=triangles(32,223),body=triangles(48,95),sash=triangles(380,469),skirt=triangles(862,897);
          const local=(obj,i,target)=>obj.getVertexPosition(i,target)
            .sub(hips.position).applyQuaternion(q).divide(hips.scale);
          const distance=(point,surface)=>{
            ray.origin.set(0,point.y,0);
            ray.direction.subVectors(point,ray.origin).normalize();
            let d=Infinity;
            for(const face of surface)if(ray.intersectTriangle(face.a,face.b,face.c,false,hit))
              d=Math.min(d,v.subVectors(point,hit).dot(ray.direction));
            return d;
          };
          const count=Math.ceil(60*duration);
          const spot=v.clone(),first=[],prior=[],pattern=restPosition.getZ(base+452);
          for(let frame=0;frame<=count;frame++) {
            animate(frame*duration/count);actor.updateMatrixWorld(true);
            q.copy(hips.quaternion).invert();
            stats.frames++;
            for(const [lo,hi] of [[32,223],[380,597],[862,897]])
              for(let i=lo;i<=hi;i++)local(actor,base+i,points[i]);
            for(let i=380;i<=597;i++) {
              const point=points[i];
              if(!frame){first[i]=point.clone();prior[i]=point.clone()}
              if(frame===count)stats.loop=Math.max(stats.loop,point.distanceTo(first[i]));
              stats.step=Math.max(stats.step,point.distanceTo(prior[i]));
              prior[i].copy(point);
            }
            // Radial distances are signed. Both hems turn into the cloth.
            // The piping stays proud of the coloured band.
            for(let i=0;i<18;i++) {
              const lower=380+(i<2?i:2*i);
              stats.top=Math.max(stats.top,Math.abs(distance(points[452+i],body)+.0015));
              stats.hem=Math.max(stats.hem,Math.abs(distance(points[lower],skirt)+.003));
            }
            for(let i=470;i<506;i++)stats.piping=Math.max(stats.piping,Math.abs(distance(points[i],sash)-.0024));
            for(let i=32;i<80;i++)stats.cover=Math.max(stats.cover,distance(points[i],sash));
            // Check between vertices too. A rib in the back of the
            // shirt used to pierce the cloth just beside the bow.
            for(let i=64;i<80;i++)for(const t of [.25,.5,.75]) {
              spot.copy(points[i]).lerp(points[i===79?64:i+1],t);
              stats.cover=Math.max(stats.cover,distance(spot,sash));
            }
            let anchor=1;
            for(let i=570;i<598;i++)anchor=Math.min(anchor,distance(points[i],sash));
            stats.knot=Math.min(stats.knot,-anchor);
            // The neckline is the first 133 sections of the trim. Check
            // from the sash to the nape and through the crossover.
            if(frame%6===0)for(let j=0;j<=132;j+=3) {
              local(trim,11*j+5,v);
              let d=1;
              for(const t of shirt)d=Math.min(d,t.closestPointToPoint(v,hit).distanceTo(v));
              stats.collar=Math.max(stats.collar,d);
            }
            if(restPosition.getZ(base+452)!==pattern)throw Error('Sliding grain');
          }
        }finally{dispose(actor)}
      }
      if(!(stats.top<.0001 && stats.hem<.0001 && stats.piping<.0001 && stats.collar<.006 &&
        stats.cover<0 && stats.knot>0 && stats.step<.02 && stats.loop<1e-6))throw Error(JSON.stringify(stats));
      return stats;
    }"""))
    browser.close()
