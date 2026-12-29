"""Exercise every Sip Equip aisle walk, delivery and packing run in Upgrades."""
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
      const rows=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human');
      const v=new T.Vector3(),w=v.clone(),inv=new T.Quaternion();
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const stats={packers:0,webMin:1,webMax:0,walkers:0,satchels:0,carriers:0,frames:0,reachError:0,maxStep:0,maxWrist:0,
        elbowMin:1,elbowMax:0,shoulderRise:1,pouchGap:1,loadGap:1};
      for(const row of rows) {
        const actor=await revision(row,new AbortController().signal);
        try {
          const {duration,action,animate,equipPanels}=actor.userData;
          const carry=action.startsWith('Carry');
          if(!carry && action!=='Walk the aisle')continue;
          if(carry)stats.carriers++;else stats.walkers++;
          const {x:hips,z:left,w:right}=equipPanels;
          const bones=actor.skeleton.bones,chest=bones[hips+1],load=bones.at(-1);
          const {skinIndex,position}=actor.geometry.attributes;
          if(carry && row.location.endsWith(' · Packing')) {
            stats.packers++;
            const {position:strap,skinWeight}=actor.getObjectByName('Service embroidery').geometry.attributes;
            // The two flat ribbons are the last 69 cross sections per side.
            // Their centre lines must follow the actual chest surface.
            const index=actor.geometry.index,shirt=[];
            const vertex=i=>new T.Vector3().fromBufferAttribute(position,i);
            for(let i=0;i<index.count;i+=3) {
              const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
              if(Math.min(a,b,c)>=32 && Math.max(a,b,c)<224)
                shirt.push(new T.Triangle(vertex(a),vertex(b),vertex(c)));
            }
            for(const side of [-1,1]) {
              const start=strap.count-(side<0 ? 138 : 69)*15+7;
              check(strap.getY(start)<.086 && strap.getZ(start)>.07 && strap.getY(start+68*15)<.086 &&
                strap.getZ(start+68*15)<-.07,'Braces must meet belt on both sides');
              check(strap.getY(start+34*15)>.46 && skinWeight.getX(start+34*15)>.999,'Loose shoulder');
              for(let j=1;j<68;j++) {
                const i=start+j*15;
                v.fromBufferAttribute(strap,i);
                check(side*v.x>.083 && side*v.x<.106 && v.distanceTo(w.fromBufferAttribute(strap,i-15))<.032,
                  'Break in packing strap');
                let depth=1;
                for(const t of shirt)depth=Math.min(depth,t.closestPointToPoint(v,w).distanceTo(v));
                stats.webMin=Math.min(stats.webMin,depth);
                stats.webMax=Math.max(stats.webMax,depth);
              }
            }
          }
          const groups=bones.map(()=>[]);
          for(let i=0;i<position.count;i++)groups[skinIndex.getX(i)].push(i);
          const pouch=carry?[]:[...groups[hips],...groups[hips+1]].filter(i=>
            position.getX(i)<-.18 && position.getY(i)<.16);
          if(pouch.length)stats.satchels++;
          const bag=new T.Box3(),arm=[...groups[left],...groups[left+1],...groups[left+2]];
          const hands=actor.getObjectByName('Fingertips');
          const {palms,digits}=hands.userData,skin=hands.geometry.attributes.position;
          const {head,tail,end}=palms[0];
          const clearance=point=>{
            const gap=Math.max(bag.min.x-point.x,point.y-bag.max.y,bag.min.y-point.y,
              point.z-bag.max.z,bag.min.z-point.z);
            stats.pouchGap=Math.min(stats.pouchGap,gap);
          };
          const palmGap=(a,b)=>{
            for(let i=a;i<b;i++)clearance(v.fromBufferAttribute(skin,i));
          };
          const previous=bones.map(()=>new T.Quaternion());
          let min=1,max=-1;
          for(let frame=0;frame<=Math.ceil(duration*60)+2;frame++) {
            animate(frame/60);
            actor.updateMatrixWorld(true);
            stats.frames++;
            for(const i of [left,right]) {
              const upper=bones[i],lower=bones[i+1],hand=bones[i+3];
              for(const j of [i,i+1,i+3]) {
                if(frame)stats.maxStep=Math.max(stats.maxStep,previous[j].angleTo(bones[j].quaternion)*180/Math.PI);
                previous[j].copy(bones[j].quaternion);
              }
              const fore=v.set(0,-1,0).applyQuaternion(lower.quaternion);
              const palm=w.set(0,-1,0).applyQuaternion(hand.quaternion);
              stats.maxWrist=Math.max(stats.maxWrist,fore.angleTo(palm)*180/Math.PI);
              // Both segments still reach their intended joints exactly.
              fore.multiplyScalar(.261*lower.scale.y).add(lower.position);
              palm.multiplyScalar(-.056*hand.scale.y).add(hand.position);
              stats.reachError=Math.max(stats.reachError,fore.distanceTo(palm),
                Math.abs(upper.position.distanceTo(lower.position)-.311*upper.scale.y));
              inv.copy(chest.quaternion).invert();
              const height=v.subVectors(upper.position,chest.position).applyQuaternion(inv).y/chest.scale.y;
              if(i===left) {min=Math.min(min,height);max=Math.max(max,height);}
              if(!carry)continue;
              const lateral=Math.abs(v.subVectors(lower.position,chest.position).applyQuaternion(inv).x/chest.scale.x);
              stats.elbowMin=Math.min(stats.elbowMin,lateral);
              stats.elbowMax=Math.max(stats.elbowMax,lateral);
              // Probe the moving cuff against the actual load envelope.
              inv.copy(load.quaternion).invert();
              const rim=action==='Carry a tray'?.022:.09;
              for(const k of groups[i+1]) {
                actor.getVertexPosition(k,v).sub(load.position).applyQuaternion(inv).divide(load.scale);
                stats.loadGap=Math.min(stats.loadGap,Math.max(Math.abs(v.x)-.197,Math.abs(v.z)-.122,
                  v.y-rim,-.05-v.y));
              }
            }
            if(!pouch.length)continue;
            // Conservative hull around the outer leather panel, across
            // both sides of its articulated gusset and the brass closure.
            bag.makeEmpty();
            for(const k of pouch)bag.expandByPoint(actor.getVertexPosition(k,v));
            for(const k of arm)clearance(actor.getVertexPosition(k,v));
            palmGap(head,head+84);palmGap(tail,end);palmGap(...digits[0]);
          }
          stats.shoulderRise=Math.min(stats.shoulderRise,max-min);
        }finally{dispose(actor)}
      }
      const report=JSON.stringify(stats);
      check(stats.packers===15 && stats.webMin>.0005 && stats.webMax<.008,report);
      check(stats.walkers===13 && stats.carriers===30 && stats.satchels===7,report);
      check(stats.reachError<.00001 && stats.shoulderRise>.003 && stats.maxStep<6,report);
      check(stats.elbowMin>.22 && stats.elbowMax<.30 && stats.maxWrist<28,report);
      check(stats.pouchGap>.001 && stats.loadGap>.012,report);
      return stats;
    }"""))
    browser.close()
