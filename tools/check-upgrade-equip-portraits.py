"""Check the fitted facial skin and eyes through both sides of the coffee-room dialogue."""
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
          check(position.count===1818 && g.index.count===3632*3,'Unexpected face topology');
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
          const count=duetSide ? Math.ceil(duration*60)+1 : 8;
          for(let i=0;i<count;i++) {
            const t=duetSide ? i/60 : duration*i/count;
            animate(t);
            actor.userData.eyeLine(anchor);
            check(Number.isFinite(anchor.length()),'No portrait anchor');
            root.updateMatrixWorld(true);
            skin.getVertexPosition(222,point).applyMatrix4(skin.matrixWorld);
            check(point.distanceTo(anchor)<.105,'Cheek detached '+entry.image+' '+point.distanceTo(anchor));
            frames++;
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
      return {faces:actors.length,frames,holds,fixations,worstCup,worstPartner,largestStep};
    }"""))
    browser.close()
