"""Check the upgraded Sip Equip portrait shells, response and sampling gaze."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async ()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const check=(pass,reason)=>{if(!pass)throw Error(reason)};
      const rows=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human');
      const counts={faces:0,sampling:0,harvests:0,spectacles:0,fixations:0,frames:0};
      const worst={earArea:Infinity,support:0,eyeError:0,gap:Infinity,smile:Infinity,brow:Infinity,
        eyeStep:0,headStep:0};
      const A=new T.Vector3(), B=A.clone(), C=A.clone();
      const look=A.clone(), target=A.clone(),origin=new T.Vector3(0,.13,.078);
      const p=A.clone(), oldEye=A.clone(), oldHead=new T.Quaternion();
      for(const row of rows) {
        const root=await revision(row,new AbortController().signal);
        try {
          const actor=root.userData.duetSide?root.children[0]:root;
          const skin=actor.getObjectByName('Facial contours');
          const eyes=actor.getObjectByName('Tracking irises'),head=eyes.parent;
          const ear=actor.getObjectByName('Ear folds');
          const harvest=actor.getObjectByName('Harvest sample');
          const sample=harvest || actor.getObjectByName('Sample surface');
          const lashes=actor.getObjectByName('Upper lashes');
          check(lashes?.parent===head,row.image+' missing lashes');
          const fringe=lashes.geometry.attributes.position;
          const lamp=actor.getObjectByName('Operator light');
          check(ear?.parent===head,row.image+' detached ear');
          const {index,attributes:{position:v}}=ear.geometry;
          const edges=new Set();
          for(let j=0;j<index.count;j+=3) {
            A.fromBufferAttribute(v,index.getX(j));
            B.fromBufferAttribute(v,index.getX(j+1)).sub(A);
            C.fromBufferAttribute(v,index.getX(j+2)).sub(A);
            const area=B.cross(C).length()*.5;
            worst.earArea=Math.min(worst.earArea,area);
            check(area>1e-10,row.image+' degenerate ear');
            for(let i=0;i<3;i++) {
              const key=index.getX(j+i)*v.count+index.getX(j+(i+1)%3);
              check(!edges.has(key),'overlapping ear edge');
              edges.add(key);
            }
          }
          for(const key of edges)check(edges.has((key%v.count)*v.count+Math.floor(key/v.count)),'open ear');
          const frame=actor.getObjectByName('Fitted spectacles');
          if(frame) {
            counts.spectacles++;
            check(frame.parent===head,row.image+' detached spectacles');
            const wire=frame.geometry.attributes.position;
            // Measure from the upper rim of each
            // ear to the nearest vertex on its spectacle temple.
            for(const side of [-1,1]) {
              A.set(0,0,0);
              for(let k=0;k<v.count;k++)
                if(side*v.getX(k)>0&&v.getY(k)>A.y)A.fromBufferAttribute(v,k);
              let support=Infinity;
              for(let k=0;k<wire.count;k++)
                support=Math.min(support,B.fromBufferAttribute(wire,k).distanceTo(A));
              worst.support=Math.max(worst.support,support);
            }
          }
          counts.faces++;
          if(sample)counts.sampling++;
          if(harvest)counts.harvests++;
          const {duration,animate}=root.userData;
          const n=Math.ceil((sample?duration:Math.max(duration,4.8))*24);
          let high=-Infinity,low=Infinity,browHigh=-Infinity,browLow=Infinity;
          for(let i=0;i<=n;i++) {
            animate(i/24);
            const aim=eyes.userData.focus;
            const [smile,brow]=skin.morphTargetInfluences;
            high=Math.max(high,smile);low=Math.min(low,smile);
            browHigh=Math.max(browHigh,brow);browLow=Math.min(browLow,brow);
            const front=eyes.geometry.attributes.position;
            for(let k=0;k<front.count;k+=5) {
              const aperture=front.getY(k+4)-front.getY(k);
              check(aperture>=0 && aperture<.014,'invalid lid aperture '+aperture+' '+row.image);
            }
            // All lashes travel with the upper margin through blinking.
            for(let k=0;k<fringe.count;k+=3) {
              const length=A.fromBufferAttribute(fringe,k).distanceTo(B.fromBufferAttribute(fringe,k+2));
              check(length>0 && length<.006,row.image+' disconnected lashes');
            }
            counts.frames++;
            if(!sample)continue;
            if(i) {
              worst.eyeStep=Math.max(worst.eyeStep,aim.distanceTo(oldEye));
              worst.headStep=Math.max(worst.headStep,head.quaternion.angleTo(oldHead)*180/Math.PI);
            }
            oldEye.copy(aim);oldHead.copy(head.quaternion);
            const cup=sample.parent;
            // Check the facial surface against the upper rim in cup space.
            actor.updateMatrixWorld(true);
            const rim=actor.geometry.attributes.position.getZ(48);
            for(const k of [48,72,96,120,144,168,192,216,240]) {
              skin.getVertexPosition(k,p).applyMatrix4(skin.matrixWorld);
              cup.worldToLocal(p);
              const gap=Math.hypot(Math.hypot(p.x,p.z)-rim,p.y-.046);
              worst.gap=Math.min(worst.gap,gap);
            }
            if(!eyes.visible || lamp)continue;
            if(harvest)target.set(0,harvest.geometry.boundingBox.max.y,0);
            else target.fromBufferAttribute(sample.geometry.attributes.position,0);
            sample.localToWorld(target);
            head.worldToLocal(target).sub(origin);
            const {x,y}=aim;
            look.set(x,y,Math.sqrt(144-x*x-y*y));
            const error=look.angleTo(target)*180/Math.PI;
            worst.eyeError=Math.max(worst.eyeError,error);
            counts.fixations++;
          }
          worst.smile=Math.min(worst.smile,high-low);
          worst.brow=Math.min(worst.brow,browHigh-browLow);
        }finally{dispose(root)}
      }
      const report=JSON.stringify({...counts,...worst});
      check(counts.faces===125 && counts.sampling===60 && counts.harvests===9 && counts.fixations>5000,report);
      check(counts.spectacles===54 && worst.support<.003,report);
      check(worst.gap>.01 && worst.eyeError<2 && worst.smile>.05 && worst.brow>.16,report);
      check(worst.eyeStep<2.2 && worst.headStep<7.5,report);
      return {...counts,...worst};
    }"""))
    browser.close()
    if errors:
        raise RuntimeError(errors)
