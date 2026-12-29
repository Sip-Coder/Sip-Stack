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
        check(eyes.length===(pair?4:2) && mouths.length===eyes.length/2,'Incomplete portrait');
        const previous=actor.hands.map(()=>new T.Vector3());
        const point=new T.Vector3(), rotation=new T.Quaternion();
        const blinks=eyes.map(()=>false),speaks=mouths.map(()=>false);
        const duration=row.name==='Porter'?36:14;
        let wrist=0,turn=0,residual=0,level=0,bend=0,deviation=0;
        const inverse=new T.Quaternion(),axis=new T.Vector3();
        const samples=30;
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
          if(pair) check(speaking<=1,'Overlapping dialogue at frame '+j);
          if(actor.wine) {
            const {liquid}=actor.wine;
            const p=liquid.geometry.attributes.position;
            let low=Infinity,high=-Infinity;
            liquid.updateWorldMatrix(true,false);
            for(let i=p.count-24;i<p.count;i++) {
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
        check(blinks.every(Boolean),'One or more eyelids never closed');
        if(pair)check(speaks.every(Boolean),'One guest never took a turn');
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
