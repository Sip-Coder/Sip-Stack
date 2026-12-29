"""Check both upper sleeve panels against every upgraded Sip Equip shirt."""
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
      const staff=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human');
      const metrics={staff:staff.length,packers:0,pocketGap:1,poses:0,oldOutside:0,outside:0,capDrift:0,maxStep:0,minFacing:1,loop:0};
      const a=new T.Vector3(),b=a.clone(),v=a.clone(),w=a.clone(),normal=a.clone();
      const q=new T.Quaternion(),ray=new T.Ray(),hit=a.clone();
      for(const row of staff) {
        const root=await revision(row,new AbortController().signal);
        try {
          const actor=root.userData.duetSide ? root.children[0] : root;
          const {x:waist,z:left,w:right}=actor.userData.equipPanels;
          const {duration,animate}=root.userData;
          const {position:p,normal:n,restPosition:r,skinIndex}=actor.geometry.attributes;
          const bones=actor.skeleton.bones,chest=bones[waist+1];
          const check=(ok,text)=>{if(!ok)throw Error(row.image+' '+text)};
          check(r && r!==p && r.count===p.count,'Pattern missing');
          let trunk;
          const caps=[];
          for(let i=0;i<r.count;i++) {
            const joint=skinIndex.getX(i);
            if(joint===waist+1 && r.getY(i)===Math.fround(.358) && !r.getX(i))trunk=i;
            if((joint===left || joint===right) && r.getY(i)===Math.fround(-.06)
              && r.getY(i+48)===Math.fround(.045)) {
              const state=()=>Array.from({length:48},()=>a.clone());
              caps.push({arm:bones[joint],sign:joint===left?-1:1,start:i,mean:a.clone(),first:state(),last:state()});
              i+=59;
            }
          }
          check(caps.length===2 && trunk!==undefined,'Panel count');
          // The cap must enter the shirt itself, not just touch a strap
          // or a patch. Check against the actual chest triangles.
          const shirt=[],index=actor.geometry.index.array;
          for(let i=0;i<index.length;i+=3) {
            const x=index[i],y=index[i+1],z=index[i+2];
            if(Math.min(x,y,z)>=trunk-16 && Math.max(x,y,z)<trunk+80)
              shirt.push([x,y,z].map(i=>a.clone().fromBufferAttribute(p,i)));
          }
          const inside=point=>{
            ray.origin.copy(point);
            for(const [x,y,z] of shirt)if(ray.intersectTriangle(x,y,z,false,hit))return true;
            return false;
          };
          if(row.location.endsWith(' · Packing')) {
            metrics.packers++;
            const web=actor.getObjectByName('Service embroidery').geometry.attributes.position;
            let edge=-1, pocket=1;
            for(let i=web.count-138*15;i<web.count-69*15;i++)
              if(web.getY(i)>.25 && web.getY(i)<.36)edge=Math.max(edge,web.getX(i));
            for(let i=614;i<=630;i++)pocket=Math.min(pocket,p.getX(i));
            metrics.pocketGap=Math.min(metrics.pocketGap,pocket-edge);
            check(edge>-.09 && metrics.pocketGap>.006,'Pocket crosses shoulder strap');
          }
          const dense=[1,4,25,38,58,116,118].some(i=>row.image.endsWith('/shots-'+i+'.webp'));
          const count=dense?Math.ceil(60*duration):24;
          for(let frame=0;frame<=count;frame++) {
            animate(frame*duration/count);
            metrics.poses++;
            q.copy(chest.quaternion).invert();
            for(const {arm,sign,start,first,last,mean} of caps) {
              ray.direction.set(sign,0,0);
              const toShirt=point=>point.multiply(arm.scale).applyQuaternion(arm.quaternion).add(arm.position)
                .sub(chest.position).applyQuaternion(q).divide(chest.scale);
              const center=w.setScalar(0);
              for(let j=0;j<48;j++) {
                const k=start+12+j;
                toShirt(v.fromBufferAttribute(p,k));
                if(j>=36) {
                  if(!inside(v))metrics.outside++;
                  if(!inside(toShirt(a.fromBufferAttribute(r,k))))metrics.oldOutside++;
                  center.addScaledVector(v,1/12);
                }
                if(!frame)first[j].copy(v);
                if(dense && frame)metrics.maxStep=Math.max(metrics.maxStep,last[j].distanceTo(v));
                if(frame===count)metrics.loop=Math.max(metrics.loop,first[j].distanceTo(v));
                last[j].copy(v);
                // The circumferential tangent crossed with the arm tangent
                // must point toward the outside of the sleeve.
                const next=k+(j%12===11?-11:1);
                v.fromBufferAttribute(p,k-12);
                normal.crossVectors(a.fromBufferAttribute(p,next-12).sub(v),b.fromBufferAttribute(p,k).sub(v));
                const facing=normal.normalize().dot(a.fromBufferAttribute(n,k));
                v.fromBufferAttribute(p,next);
                normal.crossVectors(a.fromBufferAttribute(p,k).sub(v),b.fromBufferAttribute(p,next-12).sub(v));
                metrics.minFacing=Math.min(metrics.minFacing,facing,normal.normalize().dot(a.fromBufferAttribute(n,next)));
              }
              if(!frame)mean.copy(center);
              metrics.capDrift=Math.max(metrics.capDrift,mean.distanceTo(center));
            }
          }
          check(!metrics.outside && metrics.minFacing>0 && metrics.capDrift<.00001 &&
            metrics.loop<.00001 && metrics.maxStep<.025,JSON.stringify(metrics));
        }finally{dispose(root)}
      }
      if(staff.length!==125 || metrics.packers!==15 || !metrics.oldOutside)throw Error(JSON.stringify(metrics));
      return metrics;
    }"""))
    browser.close()
