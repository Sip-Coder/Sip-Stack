"""Check the seam, fastening and exposed face of each upgraded Village collar."""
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
      const villagers=cast.filter(r=>r.tab==='Village' && r.kind==='Human');
      if(villagers.length!==11) throw Error('Unexpected Village roster');
      for(const row of villagers) {
        const root=villageModel(row,true),actor=root.userData.worker;
        const body=actor.tiers[0][0],a=body.geometry.attributes;
        const neck=a.tissue.array.indexOf(0);
        const check=(ok,msg)=>{if(!ok)throw Error(row.name+' · '+msg)};
        const chest=actor.rig.bones[actor.rig.chest];
        check(!chest.getObjectByName('Turned collar'),'Collar in unmodified rig');
        villageStudy(root,row);
        const collar=chest.getObjectByName('Turned collar');
        const throat=body.parent.getObjectByName('Throat skin');
        check(throat?.skeleton===body.skeleton,'Neck rig mismatch');
        const skull=actor.rig.bones[actor.rig.head];
        const bind=throat.geometry.attributes.position;
        const p=collar.geometry.attributes.position;
        const {widthSegments:cols,heightSegments:rows}=collar.geometry.parameters;
        const ix=body.geometry.index.array;
        const local=new T.Matrix4();
        const vertex=new Map(),triangles=[];
        function add(i) {
          if(!vertex.has(i))vertex.set(i,new T.Vector3());
          return vertex.get(i);
        }
        for(let j=0;j<ix.length;j+=3) {
          const x=ix[j],y=ix[j+1],z=ix[j+2];
          if(x>=neck||y>=neck||z>=neck||a.position.getY(x)<1.34)continue;
          triangles.push([add(x),add(y),add(z)]);
        }
        const ray=new T.Ray(new T.Vector3(0,.11,0)),hit=new T.Vector3();
        const v=new T.Vector3(),w=new T.Vector3();
        let seam=0,outside=Infinity,widest=0;
        for(const t of [0,.58,1.46,2.53,3.72,4.53,5.5,6.92,8.61,10.3,11.76]) {
          root.userData.animate(t);
          root.updateMatrixWorld(true);
          // Verify the upper ring follows the skull through nods and turns.
          local.copy(skull.matrixWorld).invert().multiply(throat.matrixWorld);
          for(let j=0;j<=throat.geometry.parameters.widthSegments;j+=4) {
            const i=bind.count-1-j;
            const rest=w.fromBufferAttribute(bind,i).sub(actor.rig.bind[actor.rig.head]);
            const moving=throat.getVertexPosition(i,v).applyMatrix4(local);
            check(rest.distanceTo(moving)<.0001,'Neck pulled away from jaw');
          }
          local.copy(chest.matrixWorld).invert().multiply(body.matrixWorld);
          for(const [i,point] of vertex)body.getVertexPosition(i,point).applyMatrix4(local);
          for(let col=0;col<cols;col+=4) {
            for(const k of [0,2,6]) {
              v.fromBufferAttribute(p,k*(cols+1)+col);
              // Bias the ray by 0.1 micron off the exact centre-front edge.
              ray.direction.subVectors(v,ray.origin);
              ray.direction.x+=1e-7;
              ray.direction.normalize();
              let radius=0;
              for(const [a,b,c] of triangles)if(ray.intersectTriangle(a,b,c,false,hit))
                radius=Math.max(radius,hit.distanceTo(ray.origin));
              const offset=1000*(v.distanceTo(ray.origin)-radius);
              if(!k)seam=Math.max(seam,Math.abs(offset));
              else outside=Math.min(outside,offset);
            }
          }
        }
        for(let i=0;i<p.count;i++) {
          if(i%(cols+1)===0)continue;
          widest=Math.max(widest,v.fromBufferAttribute(p,i).distanceTo(w.fromBufferAttribute(p,i-1)));
        }
        const studs=chest.children.filter(c=>c.name==='Collar stud');
        check(studs.length===(actor.rig.style==='scarf'?0:2),'Stud count');
        for(const stud of studs){
          let closest=Infinity;
          for(let i=0;i<p.count;i++)closest=Math.min(closest,stud.position.distanceTo(v.fromBufferAttribute(p,i)));
          check(closest<.002,'Stud detached');
        }
        console.log(row.name+' · maximum seam offset '+seam.toFixed(2)+' mm, minimum outside clearance '+
          outside.toFixed(2)+' mm, maximum transverse edge '+(1000*widest).toFixed(1)+' mm');
        check(widest<.015,'Discontinuous yoke');
        check(seam<2&&outside>0,'Lifting or buried edge');
        dispose(root);
      }
    }""")
    browser.close()
