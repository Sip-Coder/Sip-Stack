"""Campus measured pours, arm motion and eye targets, both editions."""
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
        const g=(obj.getObjectByName('Bottle body')||obj.getObjectByName('Flight base')).geometry;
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
      for(const base of [27,168])for(const id of [50,60,69,86]){
        const row=cast[base+id],signal=new AbortController().signal;
        const check=(pass,msg)=>{if(!pass)throw Error(row.image+' '+msg)};

        const original=await model(row,signal);
        check(!original.getObjectByName('Decanter'),'prop leaked to original');
        dispose(original);
        const root=await revision(row,signal);
        try {
          let body;
          root.traverse(n=>{if(n.geometry?.attributes.locks)body=n;});
          const {position,stitch}=body.geometry.attributes;
          const {groups,indices}=rigs.get(position.array);
          const {cycle,duration,ml}=body.userData.service;
          const arms=[-1,1].map(side=>{
            const hand=groups.find(g=>g.wrist&&g.side===side);
            const fore=groups.find(g=>g.name.startsWith('Forearm')&&g.side===side);
            const obj=root.getObjectByName(side<0?'Decanter':'Tasting glass');
            return {side,hand,fore,obj,first:hand.vert+(side<0?437:209),prior:V(),oldWrist:V(),holds:0,
              start:obj.position.clone(),minY:Infinity,maxY:0,rest:0,held:0};
          });

          const [rightHand,leftHand]=arms;
          const bottle=rightHand.obj,cup=leftHand.obj;
          const bodyG=bottle.getObjectByName('Bottle body').geometry;
          bodyG.computeBoundingBox();
          const mouth=bodyG.boundingBox.max.y;
          const f=cup.getObjectByName('Clear bowl').geometry.attributes.position;
          const pool=cup.getObjectByName('Measured pour'),jet=root.getObjectByName('Airborne pour');
          const slats=[];
          root.traverse(obj=>{if(obj.name==='Shutter')slats.push(obj);});
          const tray=root.getObjectByName('Rail tray');
          const trayY=tray.position.y+.0045;
          check(slats.length===12,'hatch');
          const bottom=f.count/53-2, edge=(bottom+3)/2;
          const rim=f.getY(edge), lip=f.getZ(edge);
          function volume(level){
            let ml=0;
            for(let i=bottom;i>edge;i--){
              const h=f.getY(i),r=f.getZ(i), y=Math.min(level,f.getY(i-1));
              if(y<=h)break;
              const b=T.MathUtils.lerp(r,f.getZ(i-1),(y-h)/(f.getY(i-1)-h));
              ml+=1e6*Math.PI*(y-h)*(r*r+r*b+b*b)/3;
            }
            return ml;
          }
          const stream=i=>V().fromBufferAttribute(jet.geometry.attributes.position,i*29)
            .lerp(V().fromBufferAttribute(jet.geometry.attributes.position,i*29+14),.5);
          const start=3.08,cutoff=start+duration,jetPoints=jet.geometry.attributes.position;
          const probe=new T.Raycaster(),down=V().set(0,-1,0);
          let lipGap=0,fold=0,contactError=0;
          let poured=0,covered=0,hatch=1,drip=0,impact=0,lipRoom=Infinity,measured=0,jetCount=0;
          let maxVolume=0,tracking=0,passage=1,door=1;
          const initial=V();
          const point=i=>V().fromBufferAttribute(position,i);
          const ring=(g,k)=>{
            const n=Math.max(indices[g.start+1],indices[g.start+2])-g.vert;
            const start=g.vert+n*k;
            const c=V();
            for(let i=0;i<n;i++) c.add(point(start+i));
            return c.divideScalar(n);
          };
          const {slant,length}=identity(roster[id].identity);
          const inner=-.12-.5*slant,zero=inner*(inner<0?length:1)-.046;
          const eyes=[];
          for(let i=0;i<stitch.count;i++) if(stitch.getZ(i)===-2&&stitch.getZ(i-1)!==-2)eyes.push(i);
          const fps=16,previousHead=V(),target=V(),qpoint=V();
          let height=Infinity,gap=0,closest=1,miss=0,bend=0,headSpeed=0,velocity=0,speed=0,last=0;
          let support=0,release=Infinity,drift=0,slip=0,pads=0,separation=Infinity;
          const count=Math.ceil(cycle*fps)+3;
          // Save only visible geometry. A hidden mesh can retain its last buffers.
          const liquids=[jet,pool],frames=[];
          let reverseError=0;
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

              const u=t%cycle,late=u-duration;
              const ground=side<0?.936-bodyG.boundingBox.min.y:trayY+.05;
              const hold=obj.position.y>ground+.00001;
              const away=late>7.2&&late<10;
              if(!hold){
                support=Math.max(support,Math.abs(obj.position.y-ground));
                if(side>0)drift=Math.max(drift,Math.hypot(tray.position.x-obj.position.x,tray.position.z-obj.position.z));
              }
              const joint=ring(fore,15), low=ring(fore,9), palm=ring(hand,12);
              const wristAngle=joint.clone().sub(low).angleTo(palm.sub(joint))*deg;
              if(wristAngle>bend){bend=wristAngle;last=side*u;}
              if(j){
                speed=Math.max(speed,prior.distanceTo(obj.position)*fps);
                velocity=Math.max(velocity,oldWrist.distanceTo(joint)*fps);

              }
              arm.minY=Math.min(arm.minY,obj.position.y);arm.maxY=Math.max(arm.maxY,obj.position.y);
              if(hold)arm.holds++;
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
                height=Math.min(height,p.y-.93);
                // For the entire transfer, keep the hand outside both the
                // bowl's widest radius and the path of the moving shutter.
                if(side>0&&late>=6.678&&late<=11.10){
                  const q=Math.max(Math.hypot(p.x-cup.position.x,p.z-cup.position.z)-.045,
                    p.y-cup.position.y-rim,cup.position.y-.05-p.y);
                  passage=Math.min(passage,q);
                  door=Math.min(door,Math.max(.38-p.x,Math.abs(p.z-cup.position.z)-.108,p.y-1.21));
                }
                separation=Math.min(separation,p.distanceTo(other.position));
                const {x,y,z}=p.applyMatrix4(inverse);

                const d=side<0?Math.max(Math.hypot(x,z)-.0385,y-.071,bodyG.boundingBox.min.y-y)
                  :Math.max(Math.hypot(x,z)-.036,y-.035,-.044-y);
                closest=Math.min(closest,d);
                if(away)release=Math.min(release,d);
                const stride=side<0?144:96;
                const k=Math.floor((i-first)/stride);
                if(k>=0&&i>=first+k*stride+(side<0?9*9:7*8)){
                  digit[k]=Math.min(digit[k],Math.abs(d));
                  if(capture)mesh[k]=Math.min(mesh[k],surfaceDistance(p));
                }
              }
              if(capture){pads=Math.max(pads,...mesh);arm.measured=true;}
              if(hold)gap=Math.max(gap,...digit);
            }
            const gate=Math.min(...slats.map(n=>n.position.y-n.geometry.parameters.height/2));
            if(cup.position.x>.31&&cup.position.x<.457) hatch=Math.min(hatch,gate-cup.position.y-rim);
            const level=pool.visible?pool.geometry.attributes.position.getY(29*16):f.getY(bottom);
            const amount=volume(level);
            if(t<=start)check(!jet.visible&&!pool.visible,'liquid before release at '+t);
            if(t>=3 && t<=duration+3.5){
              frames.push({t,meshes:liquids.map(m=>m.visible?m.geometry.attributes.position.array.slice():null)});
            }
            if(cup.position.x>.47&&gate<.931)covered++;
            if(amount<poured-.0001){
              check(gate<.931&&cup.position.x>.47,'visible reset');
              measured++;
            }
            poured=amount;
            maxVolume=Math.max(maxVolume,poured);
            if(jet.visible){
              jetCount++;
              check(bottle.rotation.z<-Math.PI/2,'vertical neck');
              const source=V().set(0,mouth,0).applyMatrix4(bottle.matrix);
              const neck=V().set(0,1,0).applyQuaternion(bottle.quaternion);
              const radius=bodyG.attributes.position.getZ(14);
              if(t<cutoff){
                drip=Math.max(drip,Math.abs(stream(0).sub(source).dot(neck)));
                // Project gravity into the plane of the tilted aperture.
                const low=down.clone().projectOnPlane(neck).normalize();
                let edge=-Infinity;
                for(let r=0;r<28;r++){
                  const p=V().fromBufferAttribute(jetPoints,r);
                  check(p.distanceTo(source)<radius,'jet misses spout');
                  edge=Math.max(edge,p.sub(source).dot(low));
                }
                lipGap=Math.max(lipGap,radius-edge);
                for(let k=29;k<jetPoints.count;k++)
                  fold=Math.max(fold,-qpoint.fromBufferAttribute(jetPoints,k).sub(source).dot(neck));
              }
              if(pool.visible){
                impact=Math.max(impact,Math.abs(stream(24).y-cup.position.y-level));
                // The jet centre can meet the fill line while the edge hangs
                // above a ripple. Measure the actual surface around the exit.
                pool.updateWorldMatrix(true,false);
                pool.geometry.computeBoundingSphere();
                jet.updateWorldMatrix(true,false);
                for(let k=0;k<28;k++){
                  const p=qpoint.fromBufferAttribute(jetPoints,29*24+k).applyMatrix4(jet.matrixWorld);
                  probe.set(p.addScaledVector(down,-.01),down);
                  const [hit]=probe.intersectObject(pool);
                  check(hit,'no liquid below jet at '+t);
                  contactError=Math.max(contactError,Math.abs(hit.distance-.01));
                }
              }
              for(let r=0;r<25;r++){
                if(stream(r).y-cup.position.y>rim+.006)continue;
                for(let k=0;k<28;k++){
                  const p=qpoint.fromBufferAttribute(jet.geometry.attributes.position,29*r+k).sub(cup.position);
                  if(p.y<=rim+.002)lipRoom=Math.min(lipRoom,lip-Math.hypot(p.x,p.z));
                }
              }
              if(!pool.visible)continue;
              target.set(0,level,0).applyMatrix4(cup.matrix);
              for(const i of eyes){
                const top=point(i+12+275),bottom=point(i+12);
                if(top.distanceTo(bottom)<.004)continue;
                const ray=forward.clone().addScaledVector(right,-stitch.getX(i+12)/10000)
                  .addScaledVector(up,zero-stitch.getY(i)/10000);
                const error=target.clone().sub(top.lerp(bottom,.5)).angleTo(ray)*deg;
                miss=Math.max(miss,error);tracking++;
              }
            }
          }
          // Track the leading tip and the detached tail in free flight. Each
          // is the same parcel at three evenly spaced instants.
          const gravity=[];
          for(const [release,ring] of [[start,24],[cutoff,0]]){
            const [a,b,c]=[.02,.06,.10].map(dt=>{
              root.userData.animate(release+dt);
              check(jet.visible&&pool.visible===(release===cutoff),'flight timing at '+(release+dt));
              return stream(ring);
            });
            const acceleration=c.add(a).addScaledVector(b,-2).divideScalar(.04**2);
            gravity.push(-acceleration.y);
            check(acceleration.distanceTo(down.clone().multiplyScalar(9.81))<.002,'gravity '+gravity);
          }
          root.userData.animate(cutoff+.2);
          check(!jet.visible&&pool.visible,'late cutoff');
          for(const {t,meshes} of frames.reverse()){
            root.userData.animate(t);
            liquids.forEach((m,i)=>{
              const expected=meshes[i];
              check(m.visible===!!expected,m.name+' visibility on reverse seek at '+t);
              if(!expected)return;
              const actual=m.geometry.attributes.position.array;
              for(let k=0;k<expected.length;k++)
                reverseError=Math.max(reverseError,Math.abs(actual[k]-expected[k]));
            });
          }
          check(reverseError<1e-6,'liquid moved on reverse seek '+reverseError);
          root.userData.animate(0);
          for(const a of arms){
            check(a.start.distanceTo(a.obj.position)<1e-6&&initial.distanceTo(point(eyes[0]))<1e-6,'non-repeatable seek');
            check(a.holds>=24&&a.rest>2&&a.maxY-a.minY>.1,'missing arm phase');
          }

          const metrics={cast:base+id,count,reverseFrames:frames.length,reverseError,lipGap,fold,contactError,
            tipGravity:gravity[0],tailGravity:gravity[1],passage,door,pads,support,miss,bend,last,speed,velocity,
            headSpeed,height,gap,closest,release,drift,slip,separation,covered,hatch,measured,drip,impact,lipRoom,maxVolume,jetCount,tracking};
          const detail=JSON.stringify(metrics);
          check(pads<.001&&gap<.001&&slip<.00002&&closest>-.0004&&release>.018,'grip '+detail);
          check(height>0&&separation>.194&&support<.0001&&drift<.0001,'station '+detail);
          check(bend<28&&speed<.59&&velocity<.56&&headSpeed<102,'motion '+detail);
          check(tracking>42&&miss<3.6,'gaze '+detail);
          check(passage>.017&&door>.008&&hatch>.012&&covered>fps*.57&&measured===1,'service '+detail);
          check(drip<.0001&&impact<.0001&&lipRoom>.005&&jetCount>24,'stream '+detail);
          check(lipGap<.00025&&fold<.000001&&contactError<.0001,'stream boundary '+detail);
          check(Math.abs(maxVolume-ml)<.05,'measurement '+detail);
          reports.push(Object.fromEntries(Object.entries(metrics).map(([k,v])=>[k,+v.toPrecision(4)])));
        }finally{dispose(root);}
      }
      return reports;
    }"""))
    browser.close()
