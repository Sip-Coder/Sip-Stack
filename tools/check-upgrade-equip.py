"""Exercise the complete staff loops, including café contact and turn-taking."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    stats = page.evaluate("""async () => {
      const T = await import('three');
      const {revision} = await import('../upgrades/revision.js');
      const {dispose} = await import('./models.js');
      const staff = cast.filter(row=>row.tab==='Sip Equip' && row.kind==='Human');
      function check(value, message) { if (!value) throw Error(message); }
      check(staff.length===125, 'Incomplete staff list');
      let wristMax=0, maxCafe=0, samples=0, maxHeadStep=0, maxEyeStep=0, beards=0, pairs=0, minGap=Infinity;
      let servers=0, pours=0, maxTipStep=0, maxStemGap=0, minFlex=Infinity;
      const v=new T.Vector3(), previous=new T.Quaternion();
      for (const row of staff) {
        const root=await revision(row,new AbortController().signal);
        try {
          const {duration,duetSide,animate}=root.userData;
          const guests=duetSide ? root.children.filter(g=>g.userData.staffImage) : [];
          const actor=duetSide ? guests[0] : root;
          const head=actor.skeleton.bones[actor.userData.equipPanels.y];
          const eyes=actor.getObjectByName('Tracking irises');
          if (actor.getObjectByName('Fitted beard')) beards++;
          check(eyes?.parent===head,row.name+' cornea disconnected');
          const p=eyes.geometry.attributes.position;
          const focus=eyes.userData.focus, prior=new T.Vector3();
          const reading=root.userData.action==='Follow a line of text';
          const speaking=guests.map(g=>g.getObjectByName('Speech aperture'));
          const active=[0,0];
          if (duetSide) {
            pairs++;
            check(guests.length===2 && guests[0].userData.staffImage===row.image,'Wrong café partner');
            check(root.getObjectByName('Shared café table'),'Missing café furniture');
          }
          const digitMesh=actor.getObjectByName('Fingertips');
          check(digitMesh?.userData.digits.length===2,'Missing finger pads');
          const forearm=new T.Vector3(),palm=new T.Vector3();
          const arms=actor.userData.equipPanels.toArray().slice(2);
          const bones=actor.skeleton.bones;
          const id=Number(row.image.match(/shots-([0-9]+)/)[1]);
          const serving=[1,10,18,54,62,70,78,86,94,102,110,118].includes(id);
          if(serving) servers++;
          const waist=actor.userData.equipPanels.x;
          const bottle=bones[1], stream=bones[waist-2], glass=bones[waist-4];
          const inverse=new T.Quaternion(), tip=new T.Vector3(), lip=new T.Vector3();
          const positions=digitMesh.geometry.attributes.position;
          const previousTips=Array.from({length:10},()=>new T.Vector3());
          const initial=Array.from({length:10},()=>new T.Vector3());
          let flex=0;
          // Measure the full pad, not the centreline, against the glass and label.
          function radialDistance(side,digit,item) {
            const start=digitMesh.userData.digits[side][0]+144*digit;
            inverse.copy(item.quaternion).invert();
            let min=Infinity;
            for(let j=start;j<start+144;j++) {
              v.fromBufferAttribute(positions,j).sub(item.position).applyQuaternion(inverse);
              min=Math.min(min,Math.hypot(v.x,v.z));
            }
            return min;
          }
          let closed=0,open=0, peak=0;
          // Include at least one full blink even for a short walking clip,
          // and continue past the last frame to catch a snap at the seam.
          // Include the full eye / head shift to a near load and back to
          // the aisle, even for the staff with the slowest glance cadence.
          const moving=actor.userData.action.startsWith('Carry') || actor.userData.action==='Walk the aisle';
          const frames=Math.ceil(Math.max(moving?12:5.5,duration+.3)*60);
          for (let i=0;i<=frames;i++) {
            animate(i/60);
            samples++;
            // Independent motion must remain after removing the palm transform.
            for(let s=0;s<2;s++) {
              const hand=bones[arms[s]+3];
              inverse.copy(hand.quaternion).invert();
              for(let f=0;f<5;f++) {
                const j=5*s+f;
                tip.fromBufferAttribute(positions,digitMesh.userData.digits[s][0]+144*f+132)
                  .sub(hand.position).applyQuaternion(inverse);
                if(!i) initial[j].copy(tip);
                if(i && serving) maxTipStep=Math.max(maxTipStep,tip.distanceTo(previousTips[j]));
                previousTips[j].copy(tip);
              }
              // A single rigid hinge cannot vary the pinky-to-index span.
              const d=5*s;
              flex=Math.max(flex, Math.abs(initial[d].distanceTo(initial[d+3])-
                previousTips[d].distanceTo(previousTips[d+3])));
            }
            if(serving && ![10,102].includes(id)) {
              inverse.copy(bottle.quaternion).invert();
              v.copy(stream.position).sub(bottle.position).applyQuaternion(inverse);
              if(!i) lip.copy(v);
              if(stream.scale.y>.01) {
                pours++;
                check(v.distanceTo(lip)<.001, row.name+' stream missed the lip');
                if(![78,118].includes(id))
                  check(v.set(0,1,0).applyQuaternion(bottle.quaternion).y<0,
                    id+' pours uphill at '+i/60);
              }
              if(id===1 && i<190) for(const f of [3,4]) {
                const stem=radialDistance(0,f,glass), label=radialDistance(1,f,bottle);
                maxStemGap=Math.max(maxStemGap,stem-.004);
                check(stem>.003 && stem<.0055 && label>.036 && label<.040, 'Lost grip on wine service');
              }
            }
            for (const side of arms) {
              forearm.set(0,-1,0).applyQuaternion(bones[side+1].quaternion);
              palm.set(0,-1,0).applyQuaternion(bones[side+3].quaternion);
              const angle=forearm.angleTo(palm)*180/Math.PI;
              wristMax=Math.max(wristMax,angle);
              if(duetSide) maxCafe=Math.max(maxCafe,angle);
            }
            if (i) maxHeadStep=Math.max(maxHeadStep,head.quaternion.angleTo(previous)*180/Math.PI);
            previous.copy(head.quaternion);
            if (i) maxEyeStep=Math.max(maxEyeStep,focus.distanceTo(prior));
            prior.copy(focus);
            if (reading && !(i%8)) {
              root.updateMatrixWorld(true);
              const {skinIndex}=root.geometry.attributes;
              const {z:left,w:right}=actor.userData.equipPanels;
              for (const [side,start] of [left+3,right+3].entries()) {
                let edge=Infinity;
                const [lo,hi]=digitMesh.userData.digits[side];
                for(let k=lo;k<hi;k++) edge=Math.min(edge,digitMesh.geometry.attributes.position.getY(k));
                for (let k=0;k<skinIndex.count;k++) {
                  const slot=skinIndex.getX(k)-start;
                  if (slot===0 && root.geometry.attributes.position.getY(k)>-.04) edge=Math.min(edge,actor.getVertexPosition(k,v).y);
                }
                check(edge>=.805 && edge<.806,'Fingers missed the page');
              }
            }
            for (const c of [25,80]) {
              const aperture=p.getY(c+4)-p.getY(c);
              check(aperture>=0 && aperture<.014,row.name+' inverted or stretched lid');
              if (!i) check(aperture>.004,row.name+' opened in a blink');
              if (aperture<.0001) closed++;
              if (aperture>.004) open++;
            }
            if (!duetSide) continue;
            check(!speaking.every(m=>m.visible),'Both guests speak at once');
            for (const [j,mouth] of speaking.entries()) {
              if (!mouth.visible) continue;
              const lips=mouth.geometry.attributes.position;
              const width=lips.getY(34)-lips.getY(30);
              peak=Math.max(peak,width);
              if (width>.003) active[j]++;
            }
            if (i%4 || duetSide>0) continue;
            root.updateMatrixWorld(true);
            for (const person of guests) {
              const {skinIndex}=person.geometry.attributes;
              const {z:left,w:right}=person.userData.equipPanels;
              let contact=Infinity;
              const pads=person.getObjectByName('Fingertips');
              const vertices=pads.geometry.attributes.position;
              for (let k=0;k<vertices.count+skinIndex.count;k++) {
                if(k<vertices.count) v.fromBufferAttribute(vertices,k).applyMatrix4(pads.matrixWorld);
                else {
                  const i=k-vertices.count, bone=skinIndex.getX(i);
                  if((bone!==left+3 && bone!==right+3) || person.geometry.attributes.position.getY(i)<-.04) continue;
                  person.getVertexPosition(i,v).applyMatrix4(person.matrixWorld);
                }
                if (Math.abs(v.x)>.393 || Math.abs(v.z-.233)>.333) continue;
                contact=Math.min(contact,v.y-.785);
                const radius=Math.hypot(Math.abs(v.x)-.19,v.z-.464);
                if (v.y<.795) minGap=Math.min(minGap,radius-.073);
                if (v.y<.873) minGap=Math.min(minGap,radius-.048);
              }
              check(contact>=0 && contact<.001,'Resting hand lost table contact');
            }
          }
          minFlex=Math.min(minFlex,flex);
          if (duetSide) check(active.every(n=>n>48) && peak<.012,'Conversation has no alternating phrases');
          check(closed && open,row.name+' failed to blink');
          animate(.82);
          const snapshot=p.array.slice(), point=focus.clone();
          const pads=digitMesh.geometry.attributes.position.array, handPose=pads.slice();
          animate(3.1);
          animate(.82);
          check(handPose.every((x,i)=>x===pads[i]),row.name+' fingertips shifted after seeking');
          check(point.equals(focus) && snapshot.every((x,i)=>x===p.array[i]),row.name+' skipped after seeking');
        } finally {
          dispose(root);
        }
      }
      check(maxEyeStep>.1 && maxEyeStep<.9,'Frozen gaze or a discontinuous target');
      check(wristMax<68 && maxCafe<36,'Wrist bends too far');
      check(maxHeadStep<3,'Fast head snap at 60 Hz');
      check(beards===19 && pairs===2,'Missing jaw or café study');
      check(minGap>0 && minGap<.08,'Check hand clearance from saucers and cups');
      check(servers===12 && pours>1000,'Missing service phases');
      check(maxTipStep<.012,'Finger jumped during a handover');
      check(minFlex>.0001,'Rigid fingers');
      return {servers,pours,maxTipStep,maxStemGap,minFlex,staff:staff.length,wristMax,maxCafe,samples,maxHeadStep,maxEyeStep,beards,pairs,minGap};
    }""")
    print(stats)
    browser.close()
