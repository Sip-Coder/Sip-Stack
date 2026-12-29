"""Test the actual posed skin triangles against the Village stemware and opposing fingers."""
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
      function surface(geometry,include=()=>true) {
        const vertices=new Map(),faces=[],groups=[];
        function add(i) {
          if(!vertices.has(i))vertices.set(i,new T.Vector3());
          return vertices.get(i);
        }
        const ix=geometry.index.array;
        for(let j=0;j<ix.length;j+=3){
          const ids=ix.subarray(j,j+3);
          if(!ids.every(include))continue;
          const t=new T.Triangle(...Array.from(ids,add));
          t.bounds=new T.Box3();
          if(faces.length%16===0)groups.push({box:new T.Box3(),list:[]});
          groups.at(-1).list.push(t);
          faces.push(t);
        }
        if(!faces.length)throw Error('Empty collision surface');
        return {faces,groups,fit(move){
          for(const [i,v] of vertices)move(i,v);
          for(const {box,list} of groups) {
            box.makeEmpty();
            for(const t of list)box.union(t.bounds.set(t.a,t.a).expandByPoint(t.b).expandByPoint(t.c));
          }
        }};
      }
      const ray=new T.Ray(),near=new T.Vector3();
      function crosses(t,a,b) {
        ray.origin.copy(a);
        ray.direction.subVectors(b,a).normalize();
        return ray.intersectTriangle(t.a,t.b,t.c,false,near)&&near.distanceToSquared(a)<a.distanceToSquared(b);
      }
      function edges(t,u){return crosses(t,u.a,u.b)||crosses(t,u.a,u.c)||crosses(t,u.b,u.c)}
      function hits(a,b) {
        for(const f of a.groups)for(const g of b.groups)if(f.box.intersectsBox(g.box))
          for(const t of f.list)for(const u of g.list)
            if(t.bounds.intersectsBox(u.bounds)&&(edges(t,u)||edges(u,t)))return true;
        return false;
      }
      // Upper bound on pad to shaft clearance. Sample the closest point
      // of each posed triangle to the centreline along the tapered stem.
      const point=new T.Vector3();
      function gap(face,low,high) {
        let best=Infinity;
        for(const t of face.faces) {
          if(t.bounds.min.y>high.y||t.bounds.max.y<low.y)continue;
          for(let y=low.y;y<=high.y;y+=.001) {
            if(y<t.bounds.min.y-.002||y>t.bounds.max.y+.002)continue;
            point.set(0,y,0);
            t.closestPointToPoint(point,near);
            const r=T.MathUtils.lerp(low.x,high.x,(y-low.y)/(high.y-low.y));
            best=Math.min(best,point.distanceTo(near)-r);
          }
        }
        return best;
      }
      for(const [name,offset] of [['Cantina host',0],['Terrace taster',1.93]]) {
        const row=cast.find(r=>r.tab==='Village'&&r.name===name);
        const root=villageModel(row,true),actor=root.userData.worker;
        villageStudy(root,row);
        const body=actor.tiers[0][0],skin=posed(body);
        const side=actor.rig.sides[1],index=body.geometry.attributes.skinIndex;
        const pads=[...side.fingers,[side.hand]].map(chain=>surface(body.geometry,i=>chain.includes(index.getX(i))));
        const web=actor.rig.bones[side.hand].getObjectByName('Thenar pad');
        const thenar=surface(web.geometry);
        const bowl=actor.wine.liquid.parent;
        const glass=bowl.children.find(m=>m.geometry?.type==='LatheGeometry').geometry;
        const shaft=glass.parameters.points.filter(p=>Math.abs(p.y-.013)<1e-5||Math.abs(p.y-.079)<1e-5);
        const shell=surface(glass);
        shell.fit((i,p)=>p.fromBufferAttribute(glass.attributes.position,i));
        const transform=new T.Matrix4();
        let thumb=0,pad=0;
        for(let j=0;j<=64;j++){
          const t=offset+j*.08;
          root.userData.animate(t);
          root.updateMatrixWorld(true);
          body.onBeforeRender();
          transform.copy(bowl.matrixWorld).invert().multiply(body.matrixWorld);
          for(const surface of pads)surface.fit((i,p)=>skin(i,p).applyMatrix4(transform));
          transform.copy(bowl.matrixWorld).invert().multiply(web.matrixWorld);
          thenar.fit((i,p)=>p.fromBufferAttribute(web.geometry.attributes.position,i).applyMatrix4(transform));
          const time=name+' '+t.toFixed(2)+' s';
          for(const [i,digit] of [...pads,thenar].entries()) {
            if(hits(digit,shell))throw Error(time+' · glass crossing digit '+i);
            for(let k=i+1;k<5;k++)if(hits(digit,pads[k]))throw Error(time+' · crossed fingers '+i+' '+k);
          }
          thumb=Math.max(thumb,gap(pads[4],...shaft));
          pad=Math.max(pad,gap(pads[1],...shaft));
        }
        console.log(name+' · no triangle crossings · maximum thumb and middle pad gap bounds '+
          (1000*thumb).toFixed(3)+' / '+(1000*pad).toFixed(3)+' mm');
        if(thumb>.0008||pad>.0008)throw Error('Lost stem contact');
        dispose(root);
      }
    }""")
    browser.close()
