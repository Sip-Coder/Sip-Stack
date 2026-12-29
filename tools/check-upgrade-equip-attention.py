"""Measure the staff's actual sightlines, short holds and café turn-taking at 60 Hz."""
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
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const pourers=[1,10,18,54,62,70,78,86,94,102,110,118];
      const rows=cast.filter(row=>row.tab==='Sip Equip' && row.kind==='Human');
      const v=new T.Vector3(),look=v.clone(),origin=v.clone(),target=v.clone();
      const previous=new T.Quaternion(),last=v.clone(),q=previous.clone();
      const totals={frames:0,flow:0,meanRim:0,maxRim:0,visible:0,ink:0,rows:0,
        headStep:0,eyeStep:0,blinkWidths:0,cafeDifference:0,maxSingleEye:0,maxInward:0,maxLateral:0};
      const widths=new Set();
      const turns=[];
      for(const id of [...pourers,33,36,34,35]) {
        const entry=rows.find(row=>row.image.endsWith('/shots-'+id+'.webp'));
        const root=await revision(entry,new AbortController().signal);
        try {
          const {duetSide,duration,animate}=root.userData;
          const actor=duetSide?root.children[0]:root;
          const eyes=actor.getObjectByName('Tracking irises'),head=eyes.parent;
          const aperture=eyes.geometry.attributes.position;
          const aim=eyes.userData.focus;
          // Invert the shader UVs to locate each socket physically.
          // A good centre ray alone can still hide nearly parallel eyes.
          const uv=eyes.geometry.attributes.uv;
          const centres=[25,80].map(i=>aperture.getX(i)-uv.getX(i)*.001);
          const point=v.clone(),direction=v.clone();
          function binocular(goal) {
            for(const cx of centres) {
              head.worldToLocal(point.copy(goal)).sub(v.set(cx,.13,.078));
              const x=aim.x-Math.sign(cx)*aim.z,y=aim.y;
              direction.set(x,y,Math.sqrt(144-x*x-y*y));
              const miss=direction.angleTo(point)*180/Math.PI;
              totals.maxSingleEye=Math.max(totals.maxSingleEye,miss);
            }
          }
          const waist=actor.userData.equipPanels.x,bones=actor.skeleton.bones;
          const glass=bones[waist-4],stream=bones[waist-2];
          const serving=pourers.includes(id);
          let rim=-Infinity;
          if(serving) {
            const {skinIndex,position}=actor.geometry.attributes;
            for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===waist-4)
              rim=Math.max(rim,position.getY(i));
          }
          // Recover the twenty-four inked strips from the printed mesh.
          // Use their physical extents so a moved book will fail this test.
          const page=actor.getObjectByName('Reading corner');
          const ink=[];
          const lines=new Map();
          if(page) {
            const p=page.geometry.attributes.position;
            for(let i=0;i<p.count;i++) {
              v.fromBufferAttribute(p,i);
              if(Math.abs(v.y-.80565)>.00001 || v.z>.63)continue;
              const line=ink.find(l=>Math.abs(l.max.z-v.z)<.0031 && l.max.x*v.x>0);
              if(line)line.expandByPoint(v);
              else ink.push(new T.Box3().expandByPoint(v));
            }
            check(ink.length===24,'missing print');
          }
          const speech=actor.getObjectByName('Facial contours').morphTargetInfluences;
          let flow=0,closing=0,visible=0,hits=0;
          for(let i=0;i<Math.ceil((duration+.2)*60);i++) {
            animate(i/60);
            root.updateMatrixWorld(true);
            totals.frames++;
            if(page||serving) {
              // Both irises must stay in their sockets during refocusing.
              check(aim.z>0 && aim.z<1.4,id+' divergent or excessive convergence');
              totals.maxInward=Math.max(totals.maxInward,aim.z);
              totals.maxLateral=Math.max(totals.maxLateral,Math.abs(aim.x)+aim.z);
            }
            if(i) {
              totals.headStep=Math.max(totals.headStep,head.quaternion.angleTo(previous)*180/Math.PI);
              totals.eyeStep=Math.max(totals.eyeStep,aim.distanceTo(last));
            }
            previous.copy(head.quaternion);
            last.copy(aim);
            if(duetSide && i<708) {
              if(id===34)turns.push(speech[2]);
              else totals.cafeDifference+=Math.abs(speech[2]-turns[(i+354)%708])/708;
            }
            if(aperture.getY(29)-aperture.getY(25)<.003)closing++;
            else if(closing) {widths.add(closing);closing=0;}
            if(!eyes.visible || duetSide || i/60>=duration)continue;
            const {x,y}=aim;
            head.localToWorld(origin.set(0,.13,.078));
            look.set(x,y,Math.sqrt(144-x*x-y*y)).applyQuaternion(head.getWorldQuaternion(q)).normalize();
            if(serving && stream.scale.y>.01) {
              glass.localToWorld(target.set(0,rim,0));
              binocular(target);
              const miss=look.angleTo(target.sub(origin))*180/Math.PI;
              totals.meanRim+=miss;
              totals.maxRim=Math.max(totals.maxRim,miss);
              flow++;
            } else if(page) {
              visible++;
              page.worldToLocal(origin);
              look.transformDirection(page.matrixWorld.clone().invert());
              target.copy(origin).addScaledVector(look,(ink[0].max.y-origin.y)/look.y);
              const mark=ink.find(l=>l.min.x<=target.x && l.max.x>=target.x &&
                l.min.z<=target.z && l.max.z>=target.z);
              if(!mark)continue;
              check((id===33?1:-1)*target.x>0,id+' crossed binding');
              target.z=(mark.min.z+mark.max.z)*.5;
              binocular(page.localToWorld(target.clone()));
              hits++;
              if(!lines.has(mark))lines.set(mark,[target.x,target.x]);
              // A return sweep can touch the first line again just
              // before the cycle ends. Score its initial advance.
              const pair=lines.get(mark);
              pair[1]=Math.min(pair[1],target.x);
            }
          }
          totals.flow+=flow;
          totals.visible+=visible;
          totals.ink+=hits;
          totals.rows+=lines.size;
          if(serving)check(flow>20,'No visible stream, '+id);
          if(page) {
            check(lines.size===4 && hits>visible*.8,id+' ink '+hits+'/'+visible+' lines '+lines.size);
            for(const [first,end] of lines.values())check(first-end>.025,id+' reading direction');
          }
        }finally{dispose(root)}
      }
      totals.meanRim/=totals.flow;
      totals.blinkWidths=widths.size;
      const report=JSON.stringify(totals);
      check(totals.maxSingleEye<.65 && totals.maxLateral<4.3,report);
      check(totals.maxRim<1 && totals.flow>900 && totals.headStep<3 && totals.eyeStep<.9,report);
      check(totals.cafeDifference>.04 && widths.size>=3,report);
      return totals;
    }"""))
    browser.close()
