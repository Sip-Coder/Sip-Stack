"""Check the distinct Village waistcoats against the posed shirt, arms and collar."""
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
      const {skinPoint}=await import('../life/deformation.js');
      const {dispose}=await import('./models.js');
      const T=await import('three');
      const ray=new T.Ray(),near=new T.Vector3(),extent=new T.Box3();
      function crosses(t,a,b) {
        ray.origin.copy(a);
        ray.direction.subVectors(b,a).normalize();
        return ray.intersectTriangle(t.a,t.b,t.c,false,near)&&near.distanceToSquared(a)<a.distanceToSquared(b);
      }
      function edges(t,u){return crosses(t,u.a,u.b)||crosses(t,u.a,u.c)||crosses(t,u.b,u.c)}
      function surface(mesh,filter,local) {
        const ids=new Map(),faces=[],index=mesh.geometry.index.array;
        function point(i) {
          if(!ids.has(i))ids.set(i,new T.Vector3());
          return ids.get(i);
        }
        for(let j=0;j<index.length;j+=3) {
          if(!filter(index[j])||!filter(index[j+1])||!filter(index[j+2]))continue;
          const t=new T.Triangle(point(index[j]),point(index[j+1]),point(index[j+2]));
          t.id=index[j];
          t.box=new T.Box3();
          faces.push(t);
        }
        return {ids,faces,pose(){
          for(const [i,p] of ids) {
            if(local)p.fromBufferAttribute(mesh.geometry.attributes.position,i).applyMatrix4(local);
            else skinPoint(mesh,i,p);
          }
          for(const t of faces)t.box.set(t.a,t.a).expandByPoint(t.b).expandByPoint(t.c);
        }};
      }
      function bins(box,apply) {
        const lo=box.min,hi=box.max;
        for(let x=Math.floor(35*lo.x);x<=35*hi.x;x++)
          for(let y=Math.floor(35*lo.y);y<=35*hi.y;y++)
            for(let z=Math.floor(35*lo.z);z<=35*hi.z;z++)apply(x+100*y+10000*z);
      }
      const roster=cast.filter(r=>r.tab==='Village'&&/cast-(porter|talk|pier-hand|cooper)[.]webp$/.test(r.image));
      if(roster.length!==4)throw Error('Waistcoat roster changed');
      for(const row of roster){
        const root=villageModel(row,true),actor=root.userData.worker,body=actor.tiers[0][0];
        const check=(ok,msg)=>{if(!ok)throw Error(row.name+' · '+msg)};
        check(!root.getObjectByName('Fitted waistcoat'),'Layer visible before studio upgrade');
        villageStudy(root,row);
        const shell=body.parent.getObjectByName('Fitted waistcoat');
        check(shell?.skeleton===body.skeleton,'Waistcoat rig mismatch');
        const {uv,position}=shell.geometry.attributes;
        const {hardware,panel}=shell.geometry.userData;
        check(panel>0&&hardware>panel&&hardware<position.count,'Missing panel or closures');
        const collar=body.parent.getObjectByName('Turned collar'),local=new T.Matrix4();
        const lap=surface(collar,()=>true,local);
        const shirt=surface(body,i=>body.geometry.attributes.position.getY(i)>.75);
        // Inside returns deliberately tuck under the binding. Test every
        // outer triangle and the raised pocket, placket, cinch and hardware.
        const cover=surface(shell,i=>uv.getY(i)>=0||i>=panel);
        check(cover.faces.length>1000,'Empty cover');
        let high=0,low=Infinity;
        for(const time of [.15,.8,1.34,1.84,2.45,2.94,3.21,3.97,4.6,5.2,6.44,7.53,8.86,9.15,10.17,11.66]) {
          root.userData.animate(time);
          root.updateMatrixWorld(true);
          body.onBeforeRender();
          local.copy(body.matrixWorld).invert().multiply(collar.matrixWorld);
          shirt.pose();cover.pose();lap.pose();
          const cell=new Map();
          for(const s of [...shirt.faces,...lap.faces])bins(s.box,k=>{
            if(!cell.has(k))cell.set(k,[]);
            cell.get(k).push(s);
          });
          for(const t of cover.faces)bins(t.box,k=>{
            for(const u of cell.get(k)||[]) {
              if(t.box.intersectsBox(u.box)&&(edges(t,u)||edges(u,t)))
                throw Error(row.name+' · cloth crossing at '+time+' s, vertices '+t.id+' and '+u.id);
            }
          });
          // Bound ease over the moving shirt. Sample the outer layer only.
          for(const [i,p] of cover.ids) {
            if(i%59!==0||i>=panel)continue;
            let nearest=Infinity;
            bins(extent.set(p,p).expandByScalar(.015),k=>{
              for(const tri of cell.get(k)||[]) {
                tri.closestPointToPoint(p,near);
                nearest=Math.min(nearest,p.distanceTo(near));
              }
            });
            high=Math.max(high,nearest);
            low=Math.min(low,nearest);
          }
        }
        check(high<.015&&low>0,'Unexpected ease over shirt or collar');
        console.log(row.name+' · '+cover.faces.length+' exterior triangles, no crossings in 16 poses, '+
          'sampled clearance '+(low*1000).toFixed(2)+' to '+(high*1000).toFixed(2)+' mm');
        dispose(root);
      }
    }""")
    browser.close()
