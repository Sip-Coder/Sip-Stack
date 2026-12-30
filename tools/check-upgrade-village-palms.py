"""Verify continuous Village palms, winding and moving thumb and finger webs."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.on('console', lambda message: print(message.text, flush=True) if message.type == 'log' else None)
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    page.evaluate("""async () => {
      const {villageModel}=await import('./village-live.js');
      const {villageStudy}=await import('../upgrades/village.js');
      const {dispose}=await import('./models.js');
      const T=await import('three');
      // The high-detail worker uses dual quaternions. Interpolating
      // matrices here would measure different skin from the GPU pose.
      function posed(body) {
        const palette=body.userData.dualPalette.image.data;
        const {skinIndex,skinWeight}=body.geometry.attributes;
        const real=new T.Quaternion(),dual=real.clone(),q=real.clone(),d=real.clone();
        const v=new T.Vector3();
        return (i,p)=>{
          T.Mesh.prototype.getVertexPosition.call(body,i,p);
          real.set(0,0,0,0);
          dual.set(0,0,0,0);
          for(let k=0;k<4;k++) {
            const n=8*skinIndex.getComponent(i,k),w=skinWeight.getComponent(i,k);
            if(!w)continue;
            q.fromArray(palette,n);
            d.fromArray(palette,n+4);
            const f=q.dot(real)<0?-w:w;
            real.set(real.x+q.x*f,real.y+q.y*f,real.z+q.z*f,real.w+q.w*f);
            dual.set(dual.x+d.x*f,dual.y+d.y*f,dual.z+d.z*f,dual.w+d.w*f);
          }
          const length=real.length();
          p.applyQuaternion(real.normalize());
          dual.multiply(real.conjugate());
          return p.addScaledVector(v.set(dual.x,dual.y,dual.z),2/length);
        };
      }
      const ray=new T.Ray(),q=new T.Vector3();
      const crosses=(f,g)=>{
        for(let k=0;k<3;k++){
          const a=f.p[k],b=f.p[(k+1)%3];
          ray.origin.copy(a);
          ray.direction.subVectors(b,a);
          if(ray.intersectTriangle(...g.p,false,q)&&q.distanceToSquared(a)<a.distanceToSquared(b)-1e-11)return true;
        }
        return false;
      };
      const workers=cast.filter(r=>r.tab==='Village' && r.kind==='Human');
      if(workers.length!==11)throw Error('Unexpected Village roster');
      for(const row of workers){
        const root=villageModel(row,true),actor=root.userData.worker;
        villageStudy(root,row);
        const body=actor.tiers[0][0],skin=posed(body);
        const tri=body.geometry.index.array;
        const {skinIndex,handDetail:h,uv}=body.geometry.attributes;
        const times=Array.from({length:97},(_,f)=>f/8);
        if(actor.motion?.tread)times.push(...Array.from({length:53},(_,f)=>62+f/8));
        for(const {s,fingers,hand} of actor.rig.sides) {
          const label=row.name+(s<0?' L':' R');
          const group=new Map([[hand,5]]);
          fingers.forEach((chain,d)=>chain.forEach(k=>group.set(k,d)));
          const part=i=>group.get(skinIndex.getX(i));
          const coords=new Map(),faces=[],edges=new Map();
          const add=i=>{
            if(!coords.has(i))coords.set(i,new T.Vector3());
            return coords.get(i);
          };
          // Include the full skin in the broad phase. Exclude nail plates.
          // Restrict self-contact checks to the moving root and web bands.
          const near=i=>part(i)<5?h.getY(i)>=4:uv.getY(i)<.23;
          const joined=new Set();
          for(let j=0;j<tri.length;j+=3){
            const ix=Array.from(tri.slice(j,j+3));
            if(!ix.every(i=>part(i)!==undefined&&h.getW(i)<2.9))continue;
            for(let k=0;k<3;k++){
              const a=ix[k],b=ix[(k+1)%3],key=Math.min(a,b)*h.count+Math.max(a,b);
              if(part(a)===5 && part(b)<5)joined.add(part(b));
              const record=edges.get(key)??{n:0,w:0,inner:near(a)||near(b)};
              record.n++;record.w+=a>b?1:-1;
              edges.set(key,record);
            }
            faces.push({ix,p:ix.map(add),box:new T.Box3(),near:ix.some(near)});
          }
          if(joined.size!==5)throw Error(label+' · detached digit');
          for(const {n,w,inner} of edges.values())if(inner&&(n!==2||w!==0))
            throw Error(label+' · open edge or reversed winding');
          let low=Infinity;
          const v1=new T.Vector3(),v2=v1.clone();
          for(const time of times){
            root.userData.animate(time);root.updateMatrixWorld(true);body.onBeforeRender();
            for(const [i,v] of coords)skin(i,v);
            for(const f of faces) {
              f.box.setFromPoints(f.p);
              if(f.near)low=Math.min(low,5e5*v1.subVectors(f.p[1],f.p[0]).cross(v2.subVectors(f.p[2],f.p[0])).length());
            }
            // Sweep sorted triangle bounds, testing both edge directions.
            faces.sort((a,b)=>a.box.min.y-b.box.min.y);
            for(const [j,f] of faces.entries()){
              for(let k=j+1;k<faces.length;k++){
                const g=faces[k];
                if(g.box.min.y>f.box.max.y)break;
                if(!(f.near||g.near)||!f.box.intersectsBox(g.box)||f.ix.some(i=>g.ix.includes(i)))continue;
                if(crosses(f,g)||crosses(g,f))
                  throw Error(label+' · crossed triangles at '+time+' s · '+f.ix+' / '+g.ix);
              }
            }
          }
          if(!Number.isFinite(low)||low<.1)throw Error(label+' · collapsed web');
          console.log(label+' · '+times.length+' poses · minimum triangle '+low.toFixed(3)+' mm²');
        }
        dispose(root);
      }
    }""")
    browser.close()
