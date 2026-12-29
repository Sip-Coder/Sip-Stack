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
          let closed=0,open=0, peak=0;
          // Include at least one full blink even for a short walking clip,
          // and continue past the last frame to catch a snap at the seam.
          const frames=Math.ceil(Math.max(5.5,duration+.3)*60);
          for (let i=0;i<=frames;i++) {
            animate(i/60);
            samples++;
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
      return {staff:staff.length,wristMax,maxCafe,samples,maxHeadStep,maxEyeStep,beards,pairs,minGap};
    }""")
    print(stats)
    browser.close()
