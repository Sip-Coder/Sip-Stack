"""Measure service wrist motion, grip contact and liquid transfer at 60 Hz."""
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
      const v=new T.Vector3(),u=v.clone(),q=new T.Quaternion(),down=new T.Vector3(0,-1,0);
      const deg=180/Math.PI;
      const result={};
      // Inspect the actual skinned wine vertices, not the splash marker.
      const host=await revision(cast.find(r=>r.image.endsWith('/shots-1.webp')),new AbortController().signal);
      try {
        const [,,glass,wine,stream,splash]=host.skeleton.bones;
        const {animate}=host.userData;
        // Exercise the liquid solver directly until serviceSetting routes the winery.
        const {tastingLevel}=await import('../upgrades/equip-service-liquid.js');
        const fill=tastingLevel(host);
        const {skinIndex}=host.geometry.attributes;
        const wineVertices=[];
        for(let i=0;i<skinIndex.count;i++)if(skinIndex.getX(i)===3)wineVertices.push(i);
        if(wineVertices.length!==64)throw Error('Unexpected winery fill mesh');
        const stats=result[1]={flow:0,miss:0,step:0,full:0,seek:0};
        const check=(ok,t,reason)=>{if(!ok)throw Error('Wine '+t+' '+reason+' '+JSON.stringify(stats));};
        function sample(t){
          animate(t);
          fill(t);
          host.updateMatrixWorld(true);
          if(wine.scale.x<.001)return [.096,stream.scale.y,splash.position.y-glass.position.y];
          let level=0, radius=0;
          for(const k of wineVertices){
            host.getVertexPosition(k,v).sub(glass.position);
            const r=Math.hypot(v.x,v.z),h=v.y;
            const wall=h<.107 ? .014+(h-.096)*18/11 :
              h<.126 ? .032+(h-.107)*10/19 : .042-(h-.126)/27;
            check(h>=.09599 && r<wall-.001,t,'outside bowl');
            level=Math.max(level,h);
            radius=Math.max(radius,r);
          }
          if(t<.9)check(radius<.00001,t,'wine visible before impact');
          if(t>.9 && stream.scale.x>.001){
            const offset=Math.hypot(stream.position.x-glass.position.x,stream.position.z-glass.position.z);
            check(offset+.0038*stream.scale.x<radius,t,'stream outside wine');
          }
          return [level,stream.scale.y,splash.position.y-glass.position.y];
        }
        let last=.096;
        const saved=new Map();
        for(let i=0;i<=560;i++){
          const t=i/60,state=sample(t),level=state[0];
          saved.set(i,state);
          if(t<.9)check(level<.09601 && splash.scale.x<.001,t,'early fill');
          if(t>=.9 && stream.scale.x>.001){
            stats.flow++;
            const end=stream.position.y-stream.scale.y;
            stats.miss=Math.max(stats.miss,Math.abs(end-glass.position.y-level));
            check(stats.miss<.0001,t,'stream misses surface');
          }
          if(t<3.1){
            stats.step=Math.max(stats.step,Math.abs(level-last));
            check(level>=last-.00001 && stats.step<.0006,t,'level discontinuity');
          }else if(t<8.5){
            check(Math.abs(level-.142)<.00001,t,'level drift after cutoff');
          }
          stats.full=Math.max(stats.full,level);
          last=level;
        }
        for(const i of [185,54,120,48,180,0]){
          const state=sample(i/60);
          state.forEach((x,j)=>stats.seek=Math.max(stats.seek,Math.abs(x-saved.get(i)[j])));
        }
        check(stats.flow>125 && stats.seek<1e-6 && last<.09601,0,'flow, reset or backward seek');
      } finally {dispose(host);}
      for(const id of [18,25,38]){
        const row=cast.find(r=>r.image.endsWith('/shots-'+id+'.webp'));
        const actor=await revision(row,new AbortController().signal);
        const stats={frames:0,wrist:0,lateral:0,reach:0,tipStep:0,contact:0,gap:0,flow:0,miss:0};
        const check=(ok,reason)=>{if(!ok)throw Error(id+' '+reason+' '+JSON.stringify(stats));};
        try {
          const {duration,animate,equipPanels:{z:left,w:right}}=actor.userData;
          const pads=actor.getObjectByName('Fingertips'),pos=pads.geometry.attributes.position;
          const last=Array.from({length:10},()=>v.clone());
          const b=actor.skeleton.bones;
          const jet=b[id===18?4:id===25?6:10], rim=actor.getObjectByName('Flight meniscus');
          const jug=actor.getObjectByName('Tea in pitcher'),cups=actor.getObjectsByProperty('name','Tea level');
          let volumeError=0,tiltError=0,dial=0;
          const teaPhases=new Set();
          // Measure the active pads against actual handle, bottle, glass
          // and wheel triangles on both sides, under load and at rest.
          const shells=new Map();
          function contact(side,object,lo,hi){
            const {index,attributes:{position}}=actor.geometry;
            if(!shells.has(lo)){
              const shell=[];
              for(let k=0;k<index.count;k+=3){
                const i=index.getX(k);
                if(i<lo || i>=hi)continue;
                const tri=new T.Triangle(...[0,1,2].map(j=>v.clone().fromBufferAttribute(position,index.getX(k+j))));
                if(tri.getArea()>1e-8)shell.push(tri);
              }
              shells.set(lo,shell);
            }
            const shell=shells.get(lo),start=pads.userData.digits[side][0];
            q.copy(object.quaternion).invert();
            let contacts=0;
            for(let d=0;d<5;d++){
              let gap=1;
              for(let i=start+144*d;i<start+144*(d+1);i++){
                v.fromBufferAttribute(pos,i).sub(object.position).applyQuaternion(q).divide(object.scale);
                for(const tri of shell)gap=Math.min(gap,v.distanceToSquared(tri.closestPointToPoint(v,u)));
              }
              if(gap<.002**2)contacts++;
            }
            check(contacts>=3,'only '+contacts+' fingers near surface of '+lo);
            stats.contact++;
          }
          for(let i=0;i<=Math.ceil(duration*60)+1;i++){
            const t=i/60;
            animate(t);
            stats.frames++;
            for(const [side,j]of [left,right].entries()){
              const hand=b[j+3],start=pads.userData.digits[side][0];
              q.copy(hand.quaternion).invert();
              v.copy(down).applyQuaternion(b[j+1].quaternion).applyQuaternion(q);
              stats.wrist=Math.max(stats.wrist,deg*v.angleTo(down));
              stats.lateral=Math.max(stats.lateral,deg*Math.asin(Math.abs(v.z)));
              for(let d=0;d<5;d++){
                const prior=last[side*5+d];
                v.fromBufferAttribute(pos,start+144*d+132).sub(hand.position).applyQuaternion(q);
                stats.reach=Math.max(stats.reach,v.length());
                if(i)stats.tipStep=Math.max(stats.tipStep,prior.distanceTo(v));
                prior.copy(v);
              }
            }
            if(id===18 && [60,135,270].includes(i)){
              contact(0,b[2],788,1290);
              contact(1,b[1],320,788);
            }
            if(id===25){
              if([120,195].includes(i)){
                contact(0,b[0],216,264);
                contact(1,b[1],648,708);
              }
              if([720,900,1080].includes(i))contact(1,b[45],8575,9887);
              if(t>=11.85 && t<=18.1){
                // The thumb rests on the face and fingers on the rim.
                // Require contact throughout the turn, not only at the ends.
                const start=pads.userData.digits[1][0];
                q.copy(b[45].quaternion).invert();
                for(let d=0;d<5;d++){
                  let gap=1;
                  for(let j=start+d*144;j<start+(d+1)*144;j++){
                    v.fromBufferAttribute(pos,j).sub(b[45].position).applyQuaternion(q);
                    gap=Math.min(gap,Math.max(Math.hypot(v.x,v.y)-.049,-.034-v.z,v.z-.03));
                  }
                  check(gap>-.0005 && gap<.0015,'wheel gap '+gap);
                  stats.gap=Math.max(stats.gap,gap);
                }
                dial++;
              }
            }
            if(id===38){
              if([60,90].includes(i))contact(0,b[2],1373,1570);
              if([60,282,384,480].includes(i))contact(1,b[6],2890,3106);
              if(t>1.9 && t<8.35){
                const p=jug.geometry.attributes.position;
                let volume=0,high=-1,low=1;
                u.set(0,1,0).applyQuaternion(q.copy(b[5].quaternion).invert());
                for(let k=1;k<p.count;k+=4){
                  v.fromBufferAttribute(p,k);
                  volume+=(v.y-.009)*(-2*v.z)*.068/48;
                  if(v.y>.0091 && v.y<.0839) {
                    high=Math.max(high,v.dot(u));
                    low=Math.min(low,v.dot(u));
                  }
                }
                tiltError=Math.max(tiltError,high-low);
                const one=Math.PI*.0315**2*.0163;
                for(const cup of cups)volume+=one*cup.scale.y;
                volumeError=Math.max(volumeError,Math.abs(volume-one*3)*1e6);
              }
            }
            if(jet.scale.y<.001)continue;
            if(id===38 && jet.scale.x<.0002)continue;
            stats.flow++;
            const bottom=jet.position.y-jet.scale.y;
            let surface;
            if(id===18){
              check(rim.visible,'missing flight measure');
              surface=b[2].position.y+rim.position.y;
              check(Math.abs(jet.position.x-b[2].position.x)<.022,'missed glass');
            } else if(id===25){
              surface=b[4].position.y;
              check(Math.hypot(jet.position.x-b[4].position.x,jet.position.z-b[4].position.z)<.035,'missed coffee');
            }else{
              const slot=t<3?-1:t<5.6?0:t<7.2?1:2;
              teaPhases.add(slot);
              if(slot===-1){
                surface=b[5].position.y+jug.geometry.attributes.position.getY(1);
              }else{
                surface=cups[slot].position.y+.00815*cups[slot].scale.y;
                check(Math.abs(cups[slot].position.x-jet.position.x)<.012 && surface<1.079,'missed tea cup');
              }
            }
            stats.miss=Math.max(stats.miss,Math.abs(bottom-surface));
          }
          if(id===38){
            Object.assign(stats,{volumeError,tiltError});
            check(volumeError<1.1 && tiltError<.00005 && teaPhases.size===4,'tea transfer');
          }
          if(id===25)check(dial>350,'short valve hold');
          check(stats.contact>=6 && stats.flow>100 && stats.miss<.001,'transfer');
          check(stats.wrist<28 && stats.lateral<28 && stats.reach<.099 && stats.tipStep<.012,'arm pose');
          result[id]=stats;
        }finally{dispose(actor)}
      }
      return result;
    }"""))
    browser.close()
