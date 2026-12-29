"""Check facial skin, café eye contact and probe operators’ sightlines."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async ()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const actors=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human');
      const check=(pass,reason)=>{if(!pass) throw Error(reason)};
      let frames=0,holds=0,fixations=0,worstCup=0,worstPartner=0,largestStep=0;
      let technicians=0,readings=0,samples=0,worstProbe=0,worstSample=0;
      let maxEyeStep=0,maxHeadStep=0;
      const previous=new T.Quaternion();
      const point=new T.Vector3(), target=new T.Vector3(), gaze=new T.Vector3();
      const eye=new T.Vector3(0,.13,.078);
      const reference=[];
      for(const entry of actors) {
        const root=await revision(entry,new AbortController().signal);
        try {
          const {duetSide,animate,duration}=root.userData;
          const actor=duetSide?root.children[0]:root;
          const skin=actor.getObjectByName('Facial contours');
          check(skin?.skeleton===actor.skeleton,entry.image+' detached face');
          const g=skin.geometry, {position,skinWeight,normal}=g.attributes;
          // The number of edges refined around the nose depends on the profile.
          // Check a complete closed shell, then match both directions of every edge.
          check(position.count>5500 && position.count<8000 && g.index.count===(2*position.count-4)*3,
            'Unexpected face topology '+position.count);
          check(g.morphAttributes.position.length===4,'Missing flare channel');
          const edges=new Set();
          for(let j=0;j<g.index.count;j++) {
            const a=g.index.getX(j), b=g.index.getX(j%3===2?j-2:j+1);
            check(a!==b && !edges.has(a*position.count+b),'Collapsed or doubled edge');
            edges.add(a*position.count+b);
          }
          for(const key of edges) {
            check(edges.has(key%position.count*position.count+Math.floor(key/position.count)),'Open contour');
          }
          for(let k=0;k<position.count;k++) {
            check(Math.abs(skinWeight.getX(k)+skinWeight.getY(k)-1)<1e-5,'Invalid weights');
            check(Math.abs(point.fromBufferAttribute(normal,k).length()-1)<1e-4,'Broken normal');
          }
          const eyes=actor.getObjectByName('Tracking irises');
          // Follow a mid-cheek vertex through both speaking and listening.
          const last=new T.Vector3(),anchor=new T.Vector3(),oldAnchor=new T.Vector3();
          const lamp=actor.getObjectByName('Operator light');
          const sample=lamp && actor.getObjectByName('Sample surface');
          if(lamp) technicians++;
          const count=duetSide||lamp ? Math.ceil(duration*60)+1 : 8;
          for(let i=0;i<count;i++) {
            const t=duetSide||lamp ? i/60 : duration*i/count;
            animate(t);
            actor.userData.eyeLine(anchor);
            check(Number.isFinite(anchor.length()),'No portrait anchor');
            root.updateMatrixWorld(true);
            skin.getVertexPosition(222,point).applyMatrix4(skin.matrixWorld);
            check(point.distanceTo(anchor)<.105,'Cheek detached '+entry.image+' '+point.distanceTo(anchor));
            frames++;
            if(lamp) {
              const head=eyes.parent, aim=eyes.userData.focus;
              if(i) {
                maxEyeStep=Math.max(maxEyeStep,aim.distanceTo(last));
                maxHeadStep=Math.max(maxHeadStep,head.quaternion.angleTo(previous)*180/Math.PI);
              }
              last.copy(aim);
              previous.copy(head.quaternion);
              if(!eyes.visible) continue;
              // Score both holds independently of the eye lead during transitions.
              const phase=t/duration;
              const raised=phase>=.855 && phase<=.975;
              if(raised) lamp.getWorldPosition(target);
              else if(phase>=.18 && phase<=.63)
                sample.localToWorld(target.fromBufferAttribute(sample.geometry.attributes.position,0));
              else continue;
              head.worldToLocal(target).sub(eye);
              const {x,y}=aim;
              gaze.set(x,y,Math.sqrt(144-x*x-y*y));
              const miss=gaze.angleTo(target)*180/Math.PI;
              if(raised) {readings++;worstProbe=Math.max(worstProbe,miss);}
              else {samples++;worstSample=Math.max(worstSample,miss);}
              continue;
            }
            if(!duetSide) continue;
            if(i) largestStep=Math.max(largestStep,point.distanceTo(last),anchor.distanceTo(oldAnchor));
            last.copy(point);
            oldAnchor.copy(anchor);
            // Check the displayed offset on the 12 mm optical sphere. Do
            // not score the transition as a fixation or a blink as a look.
            const {x,y}=eyes.userData.focus;
            if(duetSide<0) reference.push(root.children[1].getObjectByName("Tracking irises").userData.focus.toArray());
            else check(x===reference[i][0] && y===reference[i][1],'Guest changed with selection');
            if(!eyes.visible) continue;
            const sec=(t+(duetSide<0?duration*.5:0))%duration;
            const drinking=sec>=3.24 && sec<=3.57;
            if(drinking) root.localToWorld(target.set(.19*duetSide,.873,.464));
            else if(sec<2.52 || sec>4.30) root.children[1].userData.eyeLine(target);
            else continue;
            eyes.parent.worldToLocal(target).sub(eye);
            gaze.set(x,y,Math.sqrt(144-x*x-y*y));
            const miss=gaze.angleTo(target)*180/Math.PI;
            if(drinking) {holds++;worstCup=Math.max(worstCup,miss);}
            else {fixations++;worstPartner=Math.max(worstPartner,miss);}
          }
        } finally {dispose(root);}
      }
      check(actors.length===125 && holds>20 && fixations>900,'Missing portrait sequences');
      check(worstCup<5 && worstPartner<3,'Missed target '+JSON.stringify({worstPartner,worstCup}));
      check(largestStep<.012,'Jump in the head track '+largestStep);
      const lab={technicians,readings,samples,worstProbe,worstSample,maxEyeStep,maxHeadStep};
      check(technicians===15 && readings>400 && samples>1500,'Missing probe sequences '+JSON.stringify(lab));
      check(maxEyeStep<.9 && maxHeadStep<3,'Probe track jumps '+JSON.stringify(lab));
      check(worstProbe<1 && worstSample<2,'Missed lab target '+JSON.stringify(lab));
      return {faces:actors.length,frames,holds,fixations,worstCup,worstPartner,largestStep,...lab};
    }"""))
    browser.close()
