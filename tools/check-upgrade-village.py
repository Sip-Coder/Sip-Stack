"""Exercise the Village transitions at 30 Hz in model metres, before camera tracking."""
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
        const root=villageModel(row,true);
        const actor=root.userData.worker;
        villageStudy(root,row);
        const head=actor.rig.bones[actor.rig.head];
        const eyes=[],mouths=[];
        root.traverse(n=>{
          if(n.name==='Cornea and iris') eyes.push(n);
          if(n.name==='Smile') mouths.push(n);
        });
        function check(condition,message) {
          if(!condition) throw Error(row.name+' · '+message);
        }
        const pair=root.userData.duetSide;
        const rowing=row.name==='Oarsman',cooper=row.name==='Cooper';
        const {capsules,names}=actor.dynamics;
        const trunk=names.filter(n=>/torso|pelvis|abdomen|thorax/.test(n));
        const body=names.filter(n=>trunk.includes(n)||/thigh|shin/.test(n)).map(n=>8*names.indexOf(n));
        const start=new T.Vector3(),line=new T.Vector3(),delta=new T.Vector3();
        // Use the rig's own tapered colliders, in unscaled metres.
        function clearance(p) {
          let min=Infinity;
          for(const k of body) {
            start.fromArray(capsules,k);
            line.fromArray(capsules,k+4).sub(start);
            const f=T.MathUtils.clamp(delta.copy(p).sub(start).dot(line)/line.lengthSq(),0,1);
            min=Math.min(min,p.distanceTo(start.addScaledVector(line,f))-
              T.MathUtils.lerp(capsules[k+3],capsules[k+7],f));
          }
          return min;
        }
        const caster=new T.Raycaster(),contact=[0,0],shifts=[0,0];
        let forearmGap=1,handleGap=1,graspRadius=1,nearest=1,farthest=0,fingerTurn=0;
        const handTurns=[new T.Quaternion(),new T.Quaternion()];
        const {sides,bones}=actor.rig;
        const lengths=sides.map(s=>[bones[s.elbow].position.length(),bones[s.hand].position.length()]);
        check(eyes.length===(pair?4:2) && mouths.length===eyes.length/2,'Incomplete portrait');
        const previous=actor.hands.map(()=>new T.Vector3());
        const point=new T.Vector3(), rotation=new T.Quaternion();
        const blinks=eyes.map(()=>false),speaks=mouths.map(()=>false);
        const duration=row.name==='Porter'?36:14;
        let wrist=0,turn=0,residual=0,level=0,bend=0,deviation=0;
        const inverse=new T.Quaternion(),axis=new T.Vector3();
        const samples=30;
        const grip=new T.Vector3(),pad=new T.Vector3(),segment=new T.Vector3();
        const lip=head.children.find(n=>n.name==='Lip skin');
        let rim=0,drink=0,span=0,thumb=0,finger=0,closest=1;
        const last=Array.from({length:5},()=>new T.Quaternion());
        let curlSpeed=0,maxHeight=0;
        const glassFrame=new T.Matrix4(),fingerFrame=new T.Matrix4();
        // Read the actual iris shader target through its uniform hook.
        const pupils=pair?eyes.map(eye=>{
          const shader={uniforms:{},vertexShader:'',fragmentShader:''};
          eye.material.onBeforeCompile(shader);
          return shader.uniforms.fixation.value;
        }):[];
        const attention=[0,0];
        const heels=[new T.Vector3(),new T.Vector3()];
        let skid=0,arm=1,submerge=0,lift=0,air=0,pressed=0,graspError=0;
        const centre=new T.Vector3();
        if(row.name==='Cellar worker') check(actor.vat,'Missing fermenter');
        for(let j=0;j<=duration*samples;j++) {
          root.userData.animate(j/samples);
          for(const [i,hand] of actor.hands.entries()) {
            actor.g.worldToLocal(hand.getWorldPosition(point));
            if(j>1) wrist=Math.max(wrist,previous[i].distanceTo(point)*samples);
            previous[i].copy(point);
            // Project the forearm into hand space. Axial roll is free,
            // but bending toward the thumb or little finger is limited.
            const q=hand.quaternion;
            axis.set(0,-1,0).applyQuaternion(inverse.copy(q).invert());
            bend=Math.max(bend,Math.acos(T.MathUtils.clamp(-axis.y,-1,1)));
            deviation=Math.max(deviation,Math.asin(Math.abs(axis.z)));
          }
          residual=Math.max(residual,...actor.gripErrors);
          if(j>1)turn=Math.max(turn,rotation.angleTo(head.quaternion));
          rotation.copy(head.quaternion);
          for(const [i,eye] of eyes.entries()) {
            const p=eye.geometry.attributes.position;
            const y=Math.floor(p.count/17);
            const aperture=p.getY(p.count-1-Math.floor(y/2))-p.getY(Math.floor(y/2));
            check(aperture>=-.00001 && aperture<.011,'Bad lid aperture at frame '+j);
            if(aperture<.0004) blinks[i]=true;
          }
          let speaking=0;
          for(const [i,face] of mouths.entries()) {
            const p=face.geometry.attributes.position;
            const width=Math.floor(p.count/11);
            const opening=p.getY(p.count-1-Math.floor(width/2))-p.getY(Math.floor(width/2));
            check(opening>0 && opening<.012,'Bad jaw opening at frame '+j);
            if(opening>.002) {
              speaks[i]=true;
              speaking++;
            }
          }
          if(pair) {
            check(speaking<=1,'Overlapping dialogue at frame '+j);
            for(const i of [0,1]) {
              const own=eyes[2*i].parent,other=eyes[2-2*i].parent;
              own.worldToLocal(other.localToWorld(pad.set(0,.113,.083)));
              const [left,right]=[pupils[2*i],pupils[2*i+1]];
              const dx=(left.x+right.x)*.5-12*Math.atan2(pad.x,pad.z-.083);
              const dy=(left.y+right.y)*.5-113.8-
                12*Math.atan2(pad.y-.113,Math.hypot(pad.x,pad.z-.083));
              if(Math.hypot(dx,dy)<.55) attention[i]++;
            }
          }
          if(rowing||cooper) {
            for(const [i,side] of sides.entries()) {
              const hand=actor.hands[i],target=actor.targets[i],foot=actor.feet[i];
              actor.g.worldToLocal(foot.ankle.localToWorld(point.copy(foot.heel)));
              if(!j) heels[i].copy(point);
              skid=Math.max(skid,point.distanceTo(heels[i]));
              if(j)check(handTurns[i].angleTo(hand.quaternion)<.08,'Wrist discontinuity');
              handTurns[i].copy(hand.quaternion);
              actor.g.worldToLocal(bones[side.arm].getWorldPosition(grip));
              actor.g.worldToLocal(bones[side.elbow].getWorldPosition(pad));
              check(Math.abs(grip.distanceTo(pad)-lengths[i][0])<.0001 &&
                Math.abs(pad.distanceTo(previous[i])-lengths[i][1])<.0001,'Arm stretch');
              for(let k=0;k<=8;k++) {
                point.lerpVectors(pad,previous[i],k/8);
                forearmGap=Math.min(forearmGap,clearance(point)-(.043-.019*k/8));
              }
              if(rowing) {
                const lock=target.parent,geo=lock.children[0].geometry;
                const tip=side.s>0?geo.boundingBox.max.z:geo.boundingBox.min.z;
                actor.g.worldToLocal(target.getWorldPosition(grip));
                actor.g.worldToLocal(actor.palms[i].getWorldPosition(point));
                graspError=Math.max(graspError,point.distanceTo(grip));
                actor.g.worldToLocal(head.getWorldPosition(pad));
                if(grip.z>.28 && pad.z>.03) shifts[0]++;
                if(grip.z<.035 && pad.z<-.10) shifts[1]++;
                for(let k=0;k<=8;k++) {
                  const z=T.MathUtils.lerp(target.position.z,tip,k/8);
                  actor.g.worldToLocal(lock.localToWorld(point.set(0,0,z)));
                  handleGap=Math.min(handleGap,clearance(point)-.019);
                }
                for(const chain of side.fingers) {
                  let radius=Infinity;
                  for(const id of chain) {
                    lock.worldToLocal(bones[id].getWorldPosition(point));
                    radius=Math.min(radius,Math.hypot(point.x,point.y)/actor.g.scale.y);
                  }
                  graspRadius=Math.min(graspRadius,radius);
                  check(radius<.037,'Open grip on oar');
                }
              } else {
                // Raycast the actual stave triangles and hoops from each
                // middle finger's pad. A ray can pass through a seam.
                const barrel=target.parent,digit=side.fingers[1],tip=bones[digit[2]];
                const joint=bones[digit[0]].quaternion;
                if(j)fingerTurn=Math.max(fingerTurn,joint.angleTo(last[i]));
                last[i].copy(joint);
                tip.localToWorld(pad.copy(tip.position).multiplyScalar(.54));
                barrel.worldToLocal(centre.copy(pad));
                barrel.localToWorld(centre.set(0,centre.y,0));
                caster.set(pad,centre.sub(pad).normalize());
                const hit=caster.intersectObjects(barrel.children,false)[0];
                if(hit) {
                  const distance=hit.distance/actor.g.getWorldScale(point).x;
                  if(distance<.016)contact[i]++;
                  nearest=Math.min(nearest,distance);
                  if(distance<.03)farthest=Math.max(farthest,distance);
                }
              }
            }
          }
          if(actor.vat) {
            const {vat,radius,height,level,fruit}=actor.vat;
            for(const [i,f] of actor.feet.entries()) {
              actor.g.worldToLocal(f.ankle.localToWorld(point.copy(f.heel)));
              if(!j) heels[i].copy(point);
              skid=Math.max(skid,heels[i].distanceTo(point),Math.abs(point.y));
              actor.rake.worldToLocal(actor.palms[i].getWorldPosition(point));
              graspError=Math.max(graspError,Math.hypot(point.x,point.z));
              // Check a tapering forearm capsule against the actual rim.
              const bone=actor.rig.bones[actor.rig.sides[i].elbow];
              actor.g.worldToLocal(bone.getWorldPosition(grip));
              for(let k=0;k<=16;k++) {
                point.lerpVectors(grip,previous[i],k/16);
                const r=Math.hypot(point.x-vat.position.x,point.z-vat.position.z);
                const dr=Math.max(0,Math.abs(r-radius+.0225)-.0225);
                arm=Math.min(arm,Math.hypot(dr,Math.max(0,point.y-height))-(.05-.021*k/16));
              }
            }
            // Read the deformed fruit mesh under the actual pressure plate,
            // independently of the animation phase or computed load.
            const plate=actor.rake.getObjectByName('Punch-down rake');
            vat.worldToLocal(plate.getWorldPosition(centre));
            check(Math.hypot(centre.x,centre.z)<radius-.19,'Plate outside fermenter');
            if(j%5===0) {
              const cap=fruit.geometry.attributes.position;
              let near=Infinity,y=0;
              for(let k=0;k<cap.count;k++) {
                const d=(cap.getX(k)-centre.x)**2+(cap.getZ(k)-centre.z)**2;
                if(d<near){near=d;y=cap.getY(k);}
              }
              if(centre.y>level+.1 && y>level) air++;
              if(centre.y<level-.05 && y<level-.05) pressed++;
              lift=Math.max(lift,centre.y-level);
              submerge=Math.max(submerge,level-centre.y);
            }
          }
          if(actor.wine) {
            const {liquid,goal}=actor.wine;
            const glass=liquid.parent;
            const angle=-goal.rotation.x-Math.PI*.5;
            if(angle>.69) {
              // Distance of the centre of the lower lip to the rim circle,
              // independent of both the axial grip roll and camera angle.
              const surface=lip.geometry.attributes.position;
              const centre=Math.floor(surface.count/11);
              pad.fromBufferAttribute(surface,2*centre+Math.floor(centre/2));
              glass.worldToLocal(lip.localToWorld(pad));
              rim=Math.max(rim,Math.hypot(Math.hypot(pad.x,pad.z)-.0286,pad.y-.187));
              drink++;
            }
            const {bones,sides}=actor.rig;
            // Check the closest approach of each digit's centreline to
            // the finite stem. Include the segment beyond the DIP joint.
            glass.updateWorldMatrix(true,false);
            glassFrame.copy(glass.matrixWorld).invert();
            actor.hands[1].updateWorldMatrix(true,true);
            const distance=sides[1].fingers.map((chain,digit)=>{
              const q=bones[chain[0]].quaternion;
              if(j)curlSpeed=Math.max(curlSpeed,q.angleTo(last[digit]));
              last[digit].copy(q);
              let near=Infinity;
              for(let b=0;b<3;b++) {
                const bone=bones[chain[b]];
                if(b===2) segment.copy(bone.position).multiplyScalar(digit===4?.8:.72);
                else segment.copy(bones[chain[b+1]].position);
                fingerFrame.multiplyMatrices(glassFrame,bone.matrixWorld);
                for(let k=0;k<=6;k++) {
                  grip.copy(segment).multiplyScalar(k/6).applyMatrix4(fingerFrame);
                  const dy=grip.y-T.MathUtils.clamp(grip.y,.013,.079);
                  near=Math.min(near,Math.hypot(grip.x,grip.z,dy));
                }
              }
              return near;
            });
            thumb=Math.max(thumb,distance[4]);
            finger=Math.max(finger,Math.min(...distance.slice(0,3)));
            closest=Math.min(closest,...distance);
            span=Math.max(span,Math.abs(bones[sides[1].fingers[3][0]].rotation.z-
              bones[sides[1].fingers[0][0]].rotation.z));
            const p=liquid.geometry.attributes.position;
            let low=Infinity,high=-Infinity;
            liquid.updateWorldMatrix(true,false);
            for(let i=p.count-48;i<p.count;i++) {
              maxHeight=Math.max(maxHeight,p.getY(i));
              point.fromBufferAttribute(p,i).applyMatrix4(liquid.matrixWorld);
              low=Math.min(low,point.y);
              high=Math.max(high,point.y);
            }
            level=Math.max(level,high-low);
          }
        }
        console.log(row.name+' · peak wrist '+wrist.toFixed(2)+' m/s, head turn '+
          T.MathUtils.radToDeg(turn).toFixed(2)+'°/frame, socket error '+
          (1000*residual).toFixed(2)+' mm, wrist bend '+T.MathUtils.radToDeg(bend).toFixed(1)+
          '°, deviation '+T.MathUtils.radToDeg(deviation).toFixed(1)+'°, wine level '+(1000*level).toFixed(3)+' mm');
        if(actor.wine) {
          console.log('  lip gap '+(rim*1000).toFixed(2)+' mm, max thumb radius '+
            (thumb*1000).toFixed(2)+' mm, opposing finger '+(finger*1000).toFixed(2)+
            ' mm, nearest '+(closest*1000).toFixed(2)+' mm, max curl step '+
            T.MathUtils.radToDeg(curlSpeed).toFixed(2)+'°');
          check(drink>0 && rim<.0015,'Missing rim contact');
          check(maxHeight>.1865 && maxHeight<.1871,'Liquid misses rim or spills');
          check(thumb<.015 && finger<.014 && closest>.006,'Stem grip');
          check(span>.18 && curlSpeed<.13,'Finger articulation');
        }
        if(rowing||cooper) {
          console.log('  forearm clearance '+(forearmGap*1000).toFixed(2)+' mm, heel slip '+
            (skid*1000).toFixed(2)+' mm');
          check(skid<.002 && forearmGap>.012,'Unstable support or forearm collision');
          if(rowing) {
            console.log('  handle clearance '+(handleGap*1000).toFixed(2)+' mm, grip offset '+
              (graspError*1000).toFixed(2)+' mm');
            check(shifts.every(n=>n>40),'Missing weight transfer');
            check(handleGap>.008 && graspError<.001 && graspRadius>.021,'Oar strike or loose grip');
          } else {
            console.log('  pads over wood or hoop '+contact.join(', ')+' samples, surface distance '+
              (nearest*1000).toFixed(2)+'–'+(farthest*1000).toFixed(2)+' mm, peak joint step '+
              T.MathUtils.radToDeg(fingerTurn).toFixed(2)+'°');
            check(nearest>.003 && contact.every(n=>n>.91*duration*samples),'Stave contact');
            check(fingerTurn<.075,'Discontinuous fingertip');
          }
        }
        if(actor.vat) {
          console.log('  plate above and below juice '+(lift*1000).toFixed(1)+' / '+
            (submerge*1000).toFixed(1)+' mm, forearm clearance '+(arm*1000).toFixed(2)+
            ' mm, heel slip '+(skid*1000).toFixed(2)+' mm, grip offset '+(graspError*1000).toFixed(2)+' mm');
          check(air>=10 && pressed>=10,'Cap fails to sink and refloat');
          check(arm>.008 && skid<.003 && graspError<.001,'Rim collision, foot slide or loose grip');
        }
        check(blinks.every(Boolean),'One or more eyelids never closed');
        if(pair) {
          check(speaks.every(Boolean),'One guest never took a turn');
          // Maintain eye contact between phrases. Break it for glances
          // toward gestures instead of locking on throughout the loop.
          const focus=attention.map(n=>n/(duration*samples+1));
          console.log('  gaze on partner '+focus.map(v=>(100*v).toFixed(1)+'%').join(', '));
          check(focus.every(v=>v>.73 && v<.98),'Guest eye contact or gesture glance missing');
        }
        check(residual<.001,'Unreachable grip');
        check(level<.0001,'Liquid surface tilts with bowl');
        check(bend<42*Math.PI/180,'Excessive wrist bend');
        check(deviation<30*Math.PI/180,'Excessive sideways wrist bend');
        check(wrist<3.1,'Wrist discontinuity');
        check(turn<.17,'Neck discontinuity');
        dispose(root);
      }
    }""")
    browser.close()
