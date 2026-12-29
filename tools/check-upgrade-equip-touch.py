"""Check hand clearance through release and pickup, and pad loading on the job."""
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
      const q=new T.Quaternion(),p=new T.Vector3();
      const results={};
      for(const id of [1,18,25,38,26,116,7]) {
        const row=cast.find(r=>r.image.endsWith('/shots-'+id+'.webp'));
        const root=await revision(row,new AbortController().signal);
        try {
          const actor=root.userData.duetSide ? root.children.find(o=>o.userData.staffImage===row.image) : root;
          const bones=actor.skeleton.bones, {duration,animate}=root.userData;
          const hands=actor.getObjectByName('Fingertips');
          const {digits,palms}=hands.userData;
          const {pressure,position}=hands.geometry.attributes;
          const stats={frames:0,touch:0,free:0,tipStep:0};
          const previous=Array.from({length:10},()=>new T.Vector3());
          const ranges=digits.map(([start,end],i)=>[[start,end],[palms[i].tail,palms[i].end]]);
          const check=(ok,why)=>{if(!ok)throw Error(id+' frame '+stats.frames+' '+why);};
          // Use the solid outer dimensions in prop space, including
          // the palm edge. Check before and after the locked hold.
          function checkRim(name,object,side,measure) {
            q.copy(object.quaternion).invert();
            let gap=1;
            for(const [a,b] of ranges[side])for(let k=a;k<b;k++){
              p.fromBufferAttribute(position,k).sub(object.position).applyQuaternion(q);
              if(name!=='dial')p.divide(object.scale);
              gap=Math.min(gap,measure(p.x,p.y,p.z));
            }
            stats[name]=Math.min(stats[name]??1,gap);
            check(gap>-.0001,name+' overlap '+gap);
          }
          const cyl=(x,y,z,lo,hi,r)=>Math.max(lo-y,y-hi,Math.sqrt(x*x+z*z)-r);
          for(let frame=0;frame<=Math.ceil(60*duration);frame++){
            const t=frame/60;
            animate(t);
            let loaded=0,free=0;
            for(let s=0;s<2;s++){
              const arm=actor.userData.equipPanels[s?'w':'z'],hand=bones[arm+3];
              q.copy(hand.quaternion).invert();
              for(let f=0;f<5;f++) {
                const start=digits[s][0]+144*f,prior=previous[5*s+f];
                p.fromBufferAttribute(position,start+132).sub(hand.position).applyQuaternion(q);
                if(frame)stats.tipStep=Math.max(stats.tipStep,p.distanceTo(prior));
                prior.copy(p);
                let high=0,low=1;
                for(let i=start;i<start+144;i++){
                  const a=pressure.getX(i);
                  high=Math.max(high,a);low=Math.min(low,a);
                }
                check(high<=1 && low===0,'invalid contact mask');
                if(high>.5)loaded++;
                if(high===0)free++;
              }
            }
            if(loaded>=6)stats.touch++;
            if(free===10)stats.free++;
            if(id===25||id===38) {
              const coffee=id===25;
              if(coffee)checkRim('dial',bones[45],1,(x,y,z)=>cyl(x,z,y,-.034,.03,.049));
              checkRim('left',bones[coffee?0:2],0,(x,y,z)=>cyl(x-(coffee?.084:-.097),y,z,.025,coffee?.073:.082,.007));
              checkRim('right',bones[coffee?1:6],1,(x,y,z)=>cyl(x-(coffee?-.079:.083),y,z,.025,coffee?.065:.082,.007));
            }
            if(id===1) {
              checkRim('stem',bones[2],0,(x,y,z)=>cyl(x,y,z,.011,.089,.004));
              checkRim('body',bones[1],1,(x,y,z)=>cyl(x,y,z,.009,.185,.037));
            }
            if(id===18) {
              // Fit the square bottle and the flared base using sampled
              // radius profiles. Detailed mesh contact is checked separately.
              checkRim('bottle',bones[1],1,(x,y,z)=>cyl(x,y,z,.009,.143,.042+.0065*Math.sin(2*Math.atan2(x,z))**2));
              checkRim('glass',bones[2],0,(x,y,z)=>{
                const r=y<.033?.018+(y-.024):y<.047?.027+.005*(y-.033)/.014:
                  y<.069?.032-.001*(y-.047)/.022:y<.101?.031-.008*(y-.069)/.032:.023;
                return cyl(x,y,z,.024,.121,r);
              });
            }
            stats.frames++;
          }
          if(id===7)check(stats.free===stats.frames,'free hand pressure');
          else if(id===26||id===116)check(stats.touch===stats.frames,'lost tool pressure');
          else check(stats.touch>=80 && stats.free>=20,'missing grip or release');
          check(stats.tipStep<.012,'abrupt digit change '+stats.tipStep);
          results[id]=stats;
        }finally{dispose(root)}
      }
      return results;
    }"""))
    browser.close()
