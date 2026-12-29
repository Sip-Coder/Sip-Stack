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
      let samples=0, maxHeadStep=0, maxEyeStep=0, beards=0, pairs=0, minGap=Infinity;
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
          let closed=0,open=0, peak=0;
          // Include at least one full blink even for a short walking clip,
          // and continue past the last frame to catch a snap at the seam.
          const frames=Math.ceil(Math.max(5.5,duration+.3)*60);
          for (let i=0;i<=frames;i++) {
            animate(i/60);
            samples++;
            if (i) maxHeadStep=Math.max(maxHeadStep,head.quaternion.angleTo(previous)*180/Math.PI);
            previous.copy(head.quaternion);
            if (i) maxEyeStep=Math.max(maxEyeStep,focus.distanceTo(prior));
            prior.copy(focus);
            if (reading && !(i%8)) {
              root.updateMatrixWorld(true);
              const {skinIndex}=root.geometry.attributes;
              const {z:left,w:right}=actor.userData.equipPanels;
              for (const start of [left+3,right+3]) {
                let edge=Infinity;
                for (let k=0;k<skinIndex.count;k++) {
                  const slot=skinIndex.getX(k)-start;
                  if (slot>=0 && slot<3) edge=Math.min(edge,actor.getVertexPosition(k,v).y);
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
              for (let k=0;k<skinIndex.count;k++) {
                const j=skinIndex.getX(k);
                if (j<left+3 || (j>left+5 && j<right+3)) continue;
                person.getVertexPosition(k,v).applyMatrix4(person.matrixWorld);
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
          animate(3.1);
          animate(.82);
          check(point.equals(focus) && snapshot.every((x,i)=>x===p.array[i]),row.name+' skipped after seeking');
        } finally {
          dispose(root);
        }
      }
      check(maxEyeStep>.1 && maxEyeStep<.9,'Frozen gaze or a discontinuous target');
      check(maxHeadStep<3,'Fast head snap at 60 Hz');
      check(beards===19 && pairs===2,'Missing jaw or café study');
      check(minGap>0 && minGap<.08,'Check hand clearance from saucers and cups');
      return {staff:staff.length,samples,maxHeadStep,maxEyeStep,beards,pairs,minGap};
    }""")
    print(stats)
    browser.close()
