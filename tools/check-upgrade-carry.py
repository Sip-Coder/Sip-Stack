"""Measure both hands, both feet and the load on every Sip Equip delivery."""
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
      const check=(value,reason)=>{if(!value) throw Error(reason)};
      const staff=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human');
      const v=new T.Vector3(), inv=new T.Quaternion(), last=new T.Vector3();
      let frames=0,crate=0,tray=0,step=0,floor=0,tilt=0,drift=0,bob=[0,0];
      let wall=1,bracket=1,palm=1,nail=1;
      const nearest=Array(5).fill(1),gap=Array(5).fill(-1);
      for (const row of staff) {
        const actor=await revision(row,new AbortController().signal);
        try {
          const {action,animate,duration,equipPanels}=actor.userData;
          if(!action.startsWith('Carry')) continue;
          const isTray=action==='Carry a tray';
          if(isTray) tray++; else crate++;
          const bones=actor.skeleton.bones,load=bones.at(-1);
          check(actor.getObjectByName('Upright grips')?.parent===load,row.name+' handle missing');
          const hands=actor.getObjectByName('Fingertips');
          const {digits,palms,nails}=hands.userData, p=hands.geometry.attributes.position;
          const {skinIndex}=actor.geometry.attributes;
          const feet=equipPanels.toArray().slice(2).map(a=>{
            const vertices=[];
            for(let i=0;i<skinIndex.count;i++) if(skinIndex.getX(i)===a-1) vertices.push(i);
            return vertices;
          });
          const contact=(a,b)=>{
            let min=1;
            for(let i=a;i<b;i++) {
              v.fromBufferAttribute(p,i).sub(load.position).applyQuaternion(inv).divide(load.scale);
              const x=Math.abs(v.x),z=Math.abs(v.z-.026);
              wall=Math.min(wall,x-.199);
              min=Math.min(min,Math.hypot(x-.230,z)-.0128);
              if(x<.244 && z<.014) bracket=Math.min(bracket,.043-Math.abs(v.y-.016));
            }
            return min;
          };
          let top=0,bottom=2;
          const count=Math.ceil(60*duration);
          for(let i=0;i<=count+2;i++) {
            animate(i/60);
            actor.updateMatrixWorld(true);
            frames++;
            if(i) step=Math.max(step,load.position.distanceTo(last));
            last.copy(load.position);
            top=Math.max(top,last.y);
            bottom=Math.min(bottom,last.y);
            tilt=Math.max(tilt,v.set(0,1,0).angleTo(new T.Vector3(0,1,0).applyQuaternion(load.quaternion)));
            const sole=Math.min(...feet.map(list=>Math.min(...list.map(j=>actor.getVertexPosition(j,v).y))));
            floor=Math.max(floor,Math.abs(sole));
            inv.copy(load.quaternion).invert();
            for(const [a] of digits) for(let f=0;f<5;f++) {
              const min=contact(a+144*f,a+144*(f+1));
              nearest[f]=Math.min(nearest[f],min);
              gap[f]=Math.max(gap[f],min);
            }
            for(const {head,tail,end} of palms) palm=Math.min(palm,contact(head,head+84),contact(tail,end));
            for(const [a,b] of nails) nail=Math.min(nail,contact(a,b));
          }
          bob[+isTray]=Math.max(bob[+isTray],top-bottom);
          animate(0); last.copy(load.position);
          animate(.43*duration); animate(duration);
          drift=Math.max(drift,load.position.distanceTo(last));
        } finally { dispose(actor); }
      }
      check(crate===24 && tray===6,'Missing carriers');
      check(floor<.00075 && step<.004 && tilt<.001 && drift<1e-6,'Ungrounded or discontinuous stride');
      check(bob[0]<.026 && bob[1]<.018 && Math.min(...bob)>.01,'Unstable or rigid delivery');
      check(wall>.006 && bracket>.005 && nail>0,'Hand intersects frame or handle');
      check(palm>=0 && palm<.001 && Math.min(...nearest)>=0 && Math.max(...gap)<.0004,'Lost post grip');
      return {crate,tray,frames,bob,floor,tilt,step,drift,nearest,gap,wall,bracket,palm,nail};
    }"""))
    browser.close()
