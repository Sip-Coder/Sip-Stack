"""Campus grading stations, arm motion and eye targets, both editions."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('url')
args=parser.parse_args()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const {model,dispose}=await import('./models.js');
      const {identity}=await import('../campus/identity.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const T=await import('three');
      const roster=await (await fetch('./campus-data/roster.json')).json();
      const rigs=new WeakMap();
      for(const key of ['createCrew','fromMesh']) {
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const rig=build(...args);
          rigs.set(rig.positions,rig);
          return rig;
        };
      }
      // Closest distance to the actual indexed shape at one stable grasp per
      // hand, in addition to the radial envelope sampled on every frame.
      function surface(obj){
        const g=(obj.getObjectByName('Peel')||obj.getObjectByName('Stoneware')).geometry;
        const points=Array.from({length:g.attributes.position.count},(_,i)=>
          new T.Vector3().fromBufferAttribute(g.attributes.position,i));
        const triangles=[],nearest=new T.Vector3();
        for(let i=0;i<g.index.count;i+=3){
          const tri=new T.Triangle(...[0,1,2].map(k=>points[g.index.getX(i+k)]));
          if(tri.getArea()>1e-12)triangles.push(tri);
        }
        return point=>{
          let d=Infinity;
          for(const tri of triangles)
            d=Math.min(d,tri.closestPointToPoint(point,nearest).distanceToSquared(point));
          return Math.sqrt(d);
        };
      }
      const reports=[];
      const V=()=>new T.Vector3(), deg=180/Math.PI;
      for(const base of [27,168])for(const id of [34,35,44,51,52,53,56,57,58,62]){
        const row=cast[base+id],signal=new AbortController().signal;
        const check=(pass,msg)=>{if(!pass)throw Error(row.image+' '+msg)};
        const round=[44,56,62].includes(id);
        const original=await model(row,signal);
        check(!original.getObjectByName('Right sample'),'prop leaked to original');
        dispose(original);
        const root=await revision(row,signal);
        try {
          let body;
          root.traverse(n=>{if(n.geometry?.attributes.locks)body=n;});
          const {position,stitch}=body.geometry.attributes;
          const {groups,indices}=rigs.get(position.array);
          const {phase,seconds,lead}=body.userData.grading;
          const arms=[-1,1].map(side=>{
            const hand=groups.find(g=>g.wrist&&g.side===side);
            const fore=groups.find(g=>g.name.startsWith('Forearm')&&g.side===side);
            const obj=root.getObjectByName(side<0?'Right sample':'Left sample');
            return {side,hand,fore,obj,first:hand.vert+209,prior:V(),oldWrist:V(),mask:0,
              start:obj.position.clone(),minY:Infinity,maxY:0,rest:0,held:0};
          });
          // Detect the physical felt tops on both lanes, in actor space.
          const supports=[];
          root.traverse(obj=>{
            if(!obj.isInstancedMesh||obj.geometry.type!=='CylinderGeometry')return;
            const matrix=new T.Matrix4();
            for(let i=0;i<obj.count;i++){
              obj.getMatrixAt(i,matrix);
              const m=matrix.elements;
              if(Math.abs(m[5]-.002)<1e-7&&m[13]>.928)
                supports.push({x:m[12],y:m[13]+m[5]/2,z:m[14]});
            }
          });
          check(supports.length===4,'missing felt pads');
          const initial=V();
          const point=i=>V().fromBufferAttribute(position,i);
          const ring=(g,k)=>{
            // The sewn hand widens from 10 to 20 vertices per ring.
            // Sample its metacarpals at the same distance from the wrist.
            const sewn=round && g.wrist;
            const n=sewn?20:Math.max(indices[g.start+1],indices[g.start+2])-g.vert;
            const start=g.vert+(sewn?122:n*k);
            const c=V();
            for(let i=0;i<n;i++) c.add(point(start+i));
            return c.divideScalar(n);
          };
          const {slant,length}=identity(roster[id].identity);
          const inner=-.12-.5*slant,zero=inner*(inner<0?length:1)-.046;
          const eyes=[];
          for(let i=0;i<stitch.count;i++) if(stitch.getZ(i)===-2&&stitch.getZ(i-1)!==-2)eyes.push(i);
          const fps=15,previousHead=V(),target=V(),qpoint=V();
          let height=Infinity,gap=0,closest=1,miss=0,bend=0,headSpeed=0,velocity=0,speed=0,last=0;
          let support=0,release=Infinity,drift=0,slip=0,pads=0,separation=Infinity;
          const count=Math.ceil(2*seconds*fps)+3;
          for(let j=0;j<count;j++){
            const t=j/fps;
            root.userData.animate(t);
            if(!j)initial.copy(point(eyes[0]));
            const k=42*72;
            const forward=point(k+36).sub(point(k)).normalize();
            const right=point(k+54).sub(point(k+18)).normalize(),up=forward.clone().cross(right).normalize();
            if(j)headSpeed=Math.max(headSpeed,forward.angleTo(previousHead)*deg*fps);
            previousHead.copy(forward);
            for(const arm of arms){
              const {side,obj,hand,fore,first,prior,oldWrist}=arm;
              const c=(t/seconds+phase+(side===lead?0:.5))%2,u=c%1;
              const ground=round?.998:.979;
              const hold=obj.position.y>ground+.00001;
              const away=u>.832&&u<.895;
              if(!hold){
                const g=obj.getObjectByName(round?'Peel':'Stoneware').geometry;
                if(!g.boundingBox)g.computeBoundingBox();
                const {x,y,z}=obj.position;
                const pad=supports.find(p=>Math.hypot(p.x-x,p.z-z)<.0001);
                check(pad,'sample moved off pad');
                support=Math.max(support,Math.abs(y+g.boundingBox.min.y-pad.y));
              }
              const joint=ring(fore,15), low=ring(fore,9), palm=ring(hand,12);
              const wristAngle=joint.clone().sub(low).angleTo(palm.sub(joint))*deg;
              if(wristAngle>bend){bend=wristAngle;last=u;}
              if(j){
                speed=Math.max(speed,prior.distanceTo(obj.position)*fps);
                velocity=Math.max(velocity,oldWrist.distanceTo(joint)*fps);
                if(!hold&&!arm.held)drift=Math.max(drift,prior.distanceTo(obj.position));
              }
              arm.minY=Math.min(arm.minY,obj.position.y);arm.maxY=Math.max(arm.maxY,obj.position.y);
              if(hold)arm.mask|=c<1?1:2;
              if(away)arm.rest++;
              prior.copy(obj.position);oldWrist.copy(joint);
              obj.updateMatrix();
              const inverse=obj.matrix.clone().invert();
              const contact=point(first+8*8+4).applyMatrix4(inverse);
              if(arm.held&&hold)slip=Math.max(slip,contact.distanceTo(arm.contact)*fps);
              arm.held=hold;arm.contact=contact;
              const other=arms[side>0?0:1].obj;
              const digit=Array(5).fill(Infinity);
              const capture=hold&&!arm.measured;
              const mesh=capture?digit.slice():null;
              const surfaceDistance=capture?surface(obj):null;
              for(let i=hand.vert;i<hand.to/3;i++){
                const p=qpoint.fromBufferAttribute(position,i);
                height=Math.min(height,p.y-.9285);
                separation=Math.min(separation,p.distanceTo(other.position));
                const {x,y,z}=p.applyMatrix4(inverse);
                const d=round?Math.max(Math.hypot(x,z)-.0408*Math.sqrt(Math.max(0,1-(y/.0419)**2))*(1+.069*y/.0419),Math.abs(y)-.0419)
                  :Math.max(Math.hypot(x,z)-.036,y-.036,-.044-y);
                closest=Math.min(closest,d);
                if(away)release=Math.min(release,d);
                const f=Math.floor((i-first)/96);
                if(f>=0&&i>=first+f*96+7*8){
                  digit[f]=Math.min(digit[f],Math.abs(d));
                  if(capture)mesh[f]=Math.min(mesh[f],surfaceDistance(p));
                }
              }
              if(capture){pads=Math.max(pads,...mesh);arm.measured=true;}
              if(hold)gap=Math.max(gap,...digit);
              if(u<.285||u>.457)continue;
              target.set(0,round?.018:.048,0).applyMatrix4(obj.matrix);
              for(const i of eyes){
                const top=point(i+12+275),bottom=point(i+12);
                if(top.distanceTo(bottom)<.004)continue;
                const ray=forward.clone().addScaledVector(right,-stitch.getX(i+12)/10000)
                  .addScaledVector(up,zero-stitch.getY(i)/10000);
                const error=target.clone().sub(top.lerp(bottom,.5)).angleTo(ray)*deg;
                miss=Math.max(miss,error);arm.hits=(arm.hits||0)+1;
              }
            }
          }
          root.userData.animate(0);
          for(const a of arms){
            check(a.start.distanceTo(a.obj.position)<1e-6&&initial.distanceTo(point(eyes[0]))<1e-6,'non-repeatable seek');
            check(a.mask===3&&a.hits>16&&a.rest>2&&a.maxY-a.minY>.26,'missing arm phase');
          }
          const metrics={cast:base+id,count,pads,support,miss,bend,last,speed,velocity,headSpeed,height,gap,closest,release,drift,slip,separation};
          const detail=JSON.stringify(metrics);
          check(miss<4&&headSpeed<100,'gaze '+detail);
          check(support<.0001&&height>0&&separation>.096&&drift<.0001,'station '+detail);
          check(bend<30&&speed<.81&&velocity<1,'reach '+detail);
          check(gap<.001&&pads<.0016&&closest>-.00045&&release>.018&&slip<.0001,'contact '+detail);
          reports.push(Object.fromEntries(Object.entries(metrics).map(([k,v])=>[k,+v.toPrecision(4)])));
        }finally{dispose(root);}
      }
      return reports;
    }"""))
    browser.close()
