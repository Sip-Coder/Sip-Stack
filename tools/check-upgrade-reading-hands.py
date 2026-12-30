"""Check open-hand anatomy, support, and replay on both Sip Equip readers."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    print(page.evaluate("""async () => {
      const T=await import('three');
      const {dispose}=await import('./models.js');
      const {revision}=await import('../upgrades/revision.js');
      const stats={frames:0,wrist:0,trackingWrist:0,minimum:1,highestSupport:0,highestLift:0,maxTipStep:0,meanOffset:0,edgeGap:1,minStagger:1,minThumb:1};
      const v=new T.Vector3(),a=v.clone(),b=v.clone(),c=v.clone(),n=v.clone();
      for(const id of [33,36]){
        const row=cast.find(r=>r.image.endsWith('/shots-'+id+'.webp'));
        const root=await revision(row,new AbortController().signal);
        const check=(ok,msg)=>{if(!ok)throw Error(row.image+' '+msg);};
        try {
          const {animate,duration,equipPanels}=root.userData;
          const mesh=root.getObjectByName('Fingertips');
          const {index,attributes:{position:p,normal}}=mesh.geometry;
          const {digits,palms,nails}=mesh.userData;
          const eyes=root.getObjectByName('Tracking irises'), head=eyes.parent;
          const lead=id===33?1:0;
          const ray=new T.Ray(),aim=new T.Vector3(),hit=new T.Vector3(),q=new T.Quaternion();
          const inverse=new T.Matrix4(),previous=new T.Vector3();
          let span=0,clearance=Infinity,straightest=Infinity,peak=0;
          let resets=0,raised=false,offset=0;
          const frames=Math.round(duration*60);
          let rest;
          const heights=[[],[]];
          // Coincident vertices straddle different UV zones at a web
          // and around the thumb. After welding, every edge must have
          // two opposite uses except at the opening under the cuff.
          function closed(s){
            const {head,tail,end}=palms[s], [lo,hi]=digits[s];
            const [plate,limit]=nails[s];
            const inHand=k=>(k>=lo&&k<hi)||(k>=head&&k<head+84)||(k>=tail&&k<end);
            const key=k=>v.fromBufferAttribute(p,k).toArray().map(x=>Math.round(1e6*x)).join(',');
            const edges=new Map();
            for(let i=0;i<index.count;i+=3){
              const face=[index.getX(i),index.getX(i+1),index.getX(i+2)];
              if(face[0]>=plate&&face[0]<limit){
                a.fromBufferAttribute(p,face[0]);
                b.fromBufferAttribute(p,face[1]).sub(a);
                c.fromBufferAttribute(p,face[2]).sub(a);
                check(b.cross(c).dot(n.fromBufferAttribute(normal,face[0]))>0,'inverted nail');
              }
              if(!face.every(inHand))continue;
              for(let j=0;j<3;j++){
                const from=face[j],to=face[(j+1)%3];
                if(from>=head&&from<head+28&&to>=head&&to<head+28)continue;
                const u=key(from),v=key(to);
                check(u!==v,'collapsed edge');
                const k=u<v?u+'/'+v:v+'/'+u;
                const edge=edges.get(k)||{uses:0,winding:0};
                edge.uses++;
                edge.winding+=u<v?1:-1;
                edges.set(k,edge);
              }
            }
            for(const {uses,winding} of edges.values())check(uses===2&&!winding,'open or folded seam');
          }
          for(let frame=0;frame<=frames;frame++){
            animate(frame*duration/frames);
            root.updateMatrixWorld(true);
            if(!frame)rest=p.array.slice();
            // Recover the gaze ray from the posed eyes. Check for skin or
            // nail geometry between the viewer and the targeted line.
            inverse.copy(mesh.matrixWorld).invert();
            const {x,y}=eyes.userData.focus;
            ray.origin.set(0,.13,.078).applyMatrix4(head.matrixWorld).applyMatrix4(inverse);
            ray.direction.set(x,y,Math.sqrt(144-x*x-y*y)).applyQuaternion(head.getWorldQuaternion(q))
              .transformDirection(inverse);
            ray.at((.80565-ray.origin.y)/ray.direction.y,aim);
            for(let i=0;i<index.count;i+=3){
              a.fromBufferAttribute(p,index.getX(i));
              b.fromBufferAttribute(p,index.getX(i+1));
              c.fromBufferAttribute(p,index.getX(i+2));
              check(!ray.intersectTriangle(a,b,c,false,hit)||hit.y<.80565,'hand blocking gaze');
            }
            const tip=v.fromBufferAttribute(p,digits[lead][0]+3*144+132);
            check(tip.x*aim.x>0&&aim.z-tip.z>.012&&aim.z-tip.z<.03,'lost reading row');
            if(frame)stats.maxTipStep=Math.max(stats.maxTipStep,previous.distanceTo(tip));
            previous.copy(tip);
            offset+=Math.abs(aim.x-tip.x);
            stats.frames++;
            for(const [s,[start]] of digits.entries()){
              if(!frame||frame===frames/2)closed(s);
              const base=equipPanels.getComponent(s+2),bones=root.skeleton.bones;
              const joint=bones[base+3];
              const angle=a.set(0,-1,0).applyQuaternion(bones[base+1].quaternion)
                .angleTo(b.set(0,-1,0).applyQuaternion(joint.quaternion))*180/Math.PI;
              stats.wrist=Math.max(stats.wrist,angle);
              if(s===lead)stats.trackingWrist=Math.max(stats.trackingWrist,angle);
              const inv=joint.quaternion.clone().invert();
              // PIP crest on the little finger relative to the palm.
              const crest=v.fromBufferAttribute(p,start+36).sub(joint.position).applyQuaternion(inv).divide(joint.scale);
              heights[s].push(Math.abs(crest.x));
              let support=Infinity;
              // Compare the actual free-finger silhouettes in the moving
              // wrist frame, excluding the joined web and common thumb rim.
              if(s===lead){
                const local=i=>new T.Vector3().fromBufferAttribute(p,i)
                  .sub(joint.position).applyQuaternion(inv).divide(joint.scale);
                const tip=f=>local(start+144*f+132);
                span=Math.max(span,tip(3).z-tip(0).z);
                let previousEdge=-Infinity;
                for(let f=0;f<4;f++){
                  const at=k=>start+144*f+12*k;
                  let lo=Infinity,hi=-Infinity;
                  for(let i=at(2);i<at(11);i++){
                    const x=local(i).z;
                    lo=Math.min(lo,x);
                    hi=Math.max(hi,x);
                  }
                  clearance=Math.min(clearance,lo-previousEdge);
                  previousEdge=hi;
                  if(f===3)continue;
                  const center=k=>local(at(k)).lerp(local(at(k)+6),.5);
                  const last=tip(f).sub(center(6)),mid=center(6).sub(center(3));
                  const bend=(Math.atan2(mid.x,-mid.y)-Math.atan2(last.x,-last.y))*Math.sign(crest.x);
                  straightest=Math.min(straightest,bend);
                  peak=Math.max(peak,bend);
                }
              }
              const reach=[];
              for(let f=0;f<5;f++){
                const first=start+144*f;
                const tip=v.fromBufferAttribute(p,first+132).sub(joint.position).applyQuaternion(inv).divide(joint.scale);
                reach.push(-tip.y);
                if(f===4)stats.minThumb=Math.min(stats.minThumb,tip.z);
                let pad=Infinity;
                for(let k=first;k<first+144;k++){
                  const y=p.getY(k);
                  stats.minimum=Math.min(stats.minimum,y);
                  // Only count a pad as supported above a physical
                  // page. Outer fingers must lift before leaving it.
                  const x=Math.abs(p.getX(k)),z=p.getZ(k);
                  const onPaper=x>=.006&&x<=.194&&z>=.4015&&z<=.6685;
                  if(!onPaper)stats.edgeGap=Math.min(stats.edgeGap,y-.80565);
                  // A knuckle may arch beyond the page. The full distal
                  // half of the tracking index must remain over its page.
                  if(k>=first+72) {
                    if(s===lead&&f===3)check(onPaper&&p.getX(k)*aim.x>0,'index pad off the page');
                    if(onPaper)pad=Math.min(pad,y);
                  }
                }
                support=Math.min(support,pad);
                if(s===lead&&f===3){
                  const release=pad>.807;
                  if(release&&!raised)resets++;
                  raised=release;
                  stats.highestLift=Math.max(stats.highestLift,pad-.80565);
                }
              }
              stats.highestSupport=Math.max(stats.highestSupport,support);
              stats.minStagger=Math.min(stats.minStagger,reach[2]-reach[0]);
              check(reach[2]>reach[1]&&reach[2]>reach[3]&&reach[1]>reach[0],'finger order');
            }
          }
          check(clearance>.0006 && span<.063,'free fingers overlap or splay');
          check(straightest>.025 && peak<.3,'tip bends backwards or hooks under');
          stats[id]={span,clearance,straightest,peak};
          const travel=heights.map(h=>Math.max(...h)-Math.min(...h));
          stats.meanOffset=Math.max(stats.meanOffset,offset/(frames+1));
          check(travel.every(x=>x>.001&&x<.005)&&resets===4,'flex or line return');
          check(rest.every((x,i)=>Math.abs(x-p.array[i])<1e-6),'loop drift');
        } finally {dispose(root);}
      }
      if(stats.wrist>=27||stats.trackingWrist>=23)
        throw Error('Excessive reading wrist bend '+JSON.stringify(stats));
      if(!(stats.edgeGap>.002&&stats.minimum>=.80565&&stats.highestSupport<=.806&&stats.meanOffset<.009&&
        stats.maxTipStep<.012&&stats.highestLift<.008&&stats.minStagger>.02&&stats.minThumb>.045))
        throw Error('Check page support, finger lengths and thumb opening '+JSON.stringify(stats));
      return stats;
    }"""))
    browser.close()
