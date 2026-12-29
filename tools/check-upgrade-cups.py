"""Sample both hands against the complete cup and handle in cup-local mm."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    print(page.evaluate("""async ()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const rows=cast.filter(row=>row.tab==='Sip Equip' && row.kind==='Human'
        && /· (Intake|Process|Preparation|Quality)$/.test(row.location) && row.role!=='Cooper');
      const out={cups:rows.length,handles:0,supported:0,frames:0,minGap:100,maxGap:0,minFree:100,maxWrist:0,elbowStep:0,tipStep:0};
      const v=new T.Vector3(),inv=new T.Quaternion();
      for(const row of rows) {
        const root=await revision(row,new AbortController().signal);
        try {
          const cup=root.skeleton.bones[0],handle=cup.getObjectByName('Ceramic handle');
          const profile=(cup.getObjectByName('Glazed cup') || cup.getObjectByName('Sample beaker')).geometry.parameters.points;
          const line=handle?.geometry.parameters.path.getSpacedPoints(54).map(p=>p.multiplyScalar(1000));
          const [, ,foot,,low,mid,rim]=profile.map(p=>p.x*1000);
          function wall(y) {
            if(y< -42) return foot;
            if(y< -33) return foot+(y+42)*(low-foot)/9;
            if(y<3) return low+(y+33)*(mid-low)/36;
            return mid+Math.min(1,(y-3)/41)*(rim-mid)+(y>=28 && y<=31?.18:0);
          }
          const pads=root.getObjectByName('Fingertips'),position=pads.geometry.attributes.position;
          const support=!root.getObjectByName('Probe') && !root.getObjectByName('Mixing rod');
          if(handle) out.handles++;
          if(support) out.supported++;
          const sets=[];
          for(const i of [0,1]) {
            const start=pads.userData.digits[i][0],{head,tail,end}=pads.userData.palms[i];
            for(let f=0;f<5;f++) sets.push([[start+f*144,start+f*144+144]]);
            sets.push([[head,head+84],[tail,end]], [pads.userData.nails[i] || [0,0]]);
          }
          // Include triangle-edge midpoints. A long edge can cross a
          // curved wall even when both ends leave room for the ceramic.
          const links=Array.from({length:position.count},()=>new Set());
          const index=pads.geometry.index;
          for(let k=0;k<index.count;k++) {
            const a=index.getX(k),b=index.getX(k%3===2?k-2:k+1);
            links[Math.min(a,b)].add(Math.max(a,b));
          }
          const xyz=new Float32Array(position.count*3);
          function distance(x,y,z) {
            const bowl=Math.max(-49-y,y-46,Math.sqrt(x*x+z*z)-wall(y));
            if(!line || x> -15 || x< -90 || Math.abs(y)>51 || Math.abs(z)>11) return bowl;
            // The handle's middle is vertical. Only the return bends
            // and horizontal attachments need the polyline search.
            let d=1e6;
            if(Math.abs(y)<26) d=(x+79)**2;
            else for(let m=1;m<line.length;m++) {
              const a=line[m-1], b=line[m];
              if(Math.abs(a.y-y)>15 || Math.abs(a.x-x)>15) continue;
              const dx=b.x-a.x,dy=b.y-a.y;
              const t=T.MathUtils.clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy),0,1);
              d=Math.min(d,(x-a.x-t*dx)**2+(y-a.y-t*dy)**2);
            }
            return Math.min(bowl,Math.sqrt(d+z*z)-7);
          }
          const elbows=[new T.Vector3(),new T.Vector3()];
          const ends=Array.from({length:10},()=>new T.Vector3());
          const palm=new T.Vector3(), forearm=new T.Vector3();
          const arm=root.userData.equipPanels;
          const bones=root.skeleton.bones;
          for(let k=0;k<=Math.ceil(30*root.userData.duration);k++) {
            root.userData.animate(k/30);
            for(const [side,i] of [arm.z,arm.w].entries()) {
              const joint=bones[i+1];
              const wrist=T.MathUtils.radToDeg(forearm.set(0,-1,0).applyQuaternion(joint.quaternion)
                .angleTo(palm.set(0,-1,0).applyQuaternion(bones[i+3].quaternion)));
              if(!(wrist<63)) throw Error(row.image+' wrist '+wrist+' at '+k);
              out.maxWrist=Math.max(out.maxWrist,wrist);
              if(k) out.elbowStep=Math.max(out.elbowStep,elbows[side].distanceTo(joint.position));
              elbows[side].copy(joint.position);
              for(let f=0;f<5;f++) {
                const prev=ends[side*5+f];
                v.fromBufferAttribute(position,pads.userData.digits[side][0]+144*f+132);
                if(k) out.tipStep=Math.max(out.tipStep,v.distanceTo(prev));
                prev.copy(v);
              }
            }
            inv.copy(cup.quaternion).invert();
            for(let j=0;j<position.count;j++) v.fromBufferAttribute(position,j).sub(cup.position)
              .applyQuaternion(inv).divide(cup.scale).multiplyScalar(1000).toArray(xyz,3*j);
            for(const [s,parts] of sets.entries()) {
              let gap=1e3;
              for(const [start,end] of parts) for(let j=start;j<end;j++) {
                const x=xyz[3*j],y=xyz[3*j+1],z=xyz[3*j+2];
                const g=distance(x,y,z);
                gap=Math.min(gap,g);
                if(g>15) continue;
                for(const e of links[j]) {
                  gap=Math.min(gap,distance((x+xyz[3*e])*.5,(y+xyz[3*e+1])*.5,(z+xyz[3*e+2])*.5));
                }
              }
              const grip=s<6 || (support && s===12);
              if(grip){
                out.minGap=Math.min(out.minGap,gap);
                out.maxGap=Math.max(out.maxGap,gap);
              } else out.minFree=Math.min(out.minFree,gap);
              if(!(gap>=0 && (!grip || gap<.7))) throw Error(row.image+' '+s+' gap '+gap+' at '+k);
            }
            out.frames++;
          }
        } finally {dispose(root);}
      }
      if(out.cups!==60 || out.supported!==30 || out.handles!==27) throw Error(JSON.stringify(out));
      if(!(out.elbowStep<.035 && out.tipStep<.035)) throw Error(JSON.stringify(out));
      return out;
    }"""))
    browser.close()
