"""Check the roots and highlight direction on each Village groom."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    check_grooms = """async tier => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {hairTier}=await import('../upgrades/hair-fibre.js');
      if(hairTier()!==tier)throw Error('Expected '+tier+' density');
      const rows=cast.filter(r=>r.tab==='Village' && r.kind==='Human');
      if(rows.length!==11)throw Error('Unexpected Village roster');
      const ray=new T.Raycaster(),u=new T.Vector3(),q=new T.Vector3(),point=new T.Vector3();
      const centre=new T.Vector3(0,.127,0);
      const skins=['Face skin','Swept hair','Hair wisps'];
      for(const row of rows){
        const actor=await revision(row,new AbortController().signal);
        const check=(ok,msg)=>{if(!ok)throw Error(row.name+' · '+msg)};
        try{
          actor.userData.animate(.42,1/60);
          actor.updateMatrixWorld(true);
          const [face,hair,wisps]=skins.map(n=>actor.getObjectByName(n));
          check(hair.parent===face.parent && wisps.parent===face.parent,'Detached lock');
          const {position:p,strandTangent:direction,uv}=hair.geometry.attributes;
          let stride=1;
          while(stride<p.count && uv.getY(stride)===0)stride++;
          check(stride>1 && stride<p.count/2,'Missing comb lines');
          // Compare the highlight vector against the actual swept lock.
          let alignment=1;
          for(let i=stride;i<p.count-stride;i++){
            u.fromBufferAttribute(p,i+stride).sub(q.fromBufferAttribute(p,i-stride)).normalize();
            alignment=Math.min(alignment,u.dot(point.fromBufferAttribute(direction,i)));
          }
          check(alignment>.999,'Highlight cuts across the lock');
          const {position,normal,strandRoot,strandTangent}=wisps.geometry.attributes;
          for(const attr of [position,normal,strandTangent])check(attr.array.every(Number.isFinite),'Invalid strand');
          let strands=0,peak=-Infinity,samples=0;
          for(let i=0;i<position.count;i+=2) {
            if(strandRoot.getX(i)!==0)continue;
            if(++strands%7!==0)continue;
            // From inside the head, find the outer intersection at this
            // root. The base of the strip must meet the skull or hair.
            point.fromBufferAttribute(position,i).lerp(q.fromBufferAttribute(position,i+1),.5);
            // Village and Tidelight have different scene scales, and each
            // actor has their own stature. Measure both radii in head space.
            const radius=point.distanceTo(centre);
            wisps.localToWorld(point);
            wisps.localToWorld(q.copy(centre));
            ray.set(q,u.subVectors(point,q).normalize());
            const hits=ray.intersectObjects([face,hair],false);
            check(hits.length,'Missing scalp');
            const scalp=wisps.worldToLocal(hits.at(-1).point);
            peak=Math.max(peak,radius-scalp.distanceTo(centre));
            samples++;
          }
          check(strands===(tier==='low'?344:580),'Incorrect strand count');
          check(samples>40 && peak<.00025,'Exposed root '+(1000*peak).toFixed(3)+' mm');
          console.log(tier+' · '+row.name+' · '+strands+' strips, '+samples+' sampled, largest exposed gap '+
            (1000*Math.max(0,peak)).toFixed(3)+' mm, minimum alignment '+alignment.toFixed(5));
        }finally{dispose(actor)}
      }
    }"""
    for tier in ('high', 'low'):
        page = browser.new_page(reduced_motion='reduce', has_touch=tier == 'low')
        try:
            # Vary pointer type with enough RAM for the desktop groom.
            page.add_init_script("Object.defineProperty(navigator, 'deviceMemory', {value:8})")
            page.on('console', lambda msg: print(msg.text, flush=True) if msg.type == 'log' else None)
            page.goto(args.url.rstrip('/') + '/people/')
            page.wait_for_selector('article')
            page.evaluate(check_grooms, tier)
        finally:
            page.close()
    browser.close()
