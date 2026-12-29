"""Measure tool contact on the posed pads and palms through a full cycle."""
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
        && (row.role==='Cooper' || /· (Process|Quality)$/.test(row.location)));
      const stats={tools:0,frames:0,minGap:1,maxGap:0,maxWrist:0,maxStep:0};
      const inv=new T.Quaternion(),v=new T.Vector3(),w=new T.Vector3();
      for (const row of rows) {
        const root=await revision(row,new AbortController().signal);
        const check=(ok,why)=>{if(!ok) throw Error(row.image+' '+why);};
        try {
          const pads=root.getObjectByName('Fingertips');
          const {index,attributes:{position}}=pads.geometry;
          const cooper=row.role==='Cooper';
          const driver=cooper ? 'Hoop driver' : row.location.endsWith('Quality') ? 'Probe' : 'Mixing rod';
          const tools=cooper ? ['Cooper’s mallet',driver] : [driver];
          for(const name of tools) {
            const tool=root.getObjectByName(name), mallet=name==='Cooper’s mallet';
            check(tool,'missing '+name);
            const side=mallet ? 0 : 1;
            const start=pads.userData.digits[side][0], {head,tail,end}=pads.userData.palms[side];
            const arm=root.userData.equipPanels[side ? 'w' : 'z'];
            const bones=root.skeleton.bones;
            const previous=Array.from({length:5},()=>new T.Vector3());
            const edges=Array.from({length:6},()=>[]);
            // A nearest vertex alone misses contact along the edge of a pad.
            // Include the entire wrist-to-knuckle surface, not only the tips.
            for(let i=0;i<index.count;i++) {
              const a=index.getX(i), b=index.getX(i%3===2 ? i-2 : i+1);
              if(a>=start && a<start+720) edges[Math.floor((a-start)/144)].push(a,b);
              if((a>=head && a<head+84) || (a>=tail && a<end)) edges[5].push(a,b);
            }
            // Include the connecting ring on bare elbows. An edge can
            // leave the first palm ring and end beyond the palm range.
            const vertices=new Set(edges.flat());
            const xyz=new Float32Array(position.count*3);
            const length=cooper ? .05 : .0545;
            for(let frame=0;frame<=Math.ceil(60*root.userData.duration);frame++) {
              root.userData.animate(frame/60);
              const wrist=v.set(0,-1,0).applyQuaternion(bones[arm+1].quaternion)
                .angleTo(w.set(0,-1,0).applyQuaternion(bones[arm+3].quaternion))*180/Math.PI;
              check(wrist<60,'wrist overflexion '+wrist);
              stats.maxWrist=Math.max(wrist,stats.maxWrist);
              inv.copy(tool.quaternion).invert();
              for(const k of vertices) {
                v.fromBufferAttribute(position,k).sub(tool.position).applyQuaternion(inv).divide(tool.scale);
                if(mallet) v.set(-v.y,v.x+.204,v.z);
                else v.y-=cooper ? .098 : .14;
                v.toArray(xyz,k*3);
              }
              for(let f=0;f<6;f++) {
                let gap=1;
                const parts=edges[f];
                for(let i=0;i<parts.length;i+=2) {
                  const a=parts[i]*3,b=parts[i+1]*3;
                  const x=xyz[a],y=xyz[a+1],z=xyz[a+2];
                  const dx=xyz[b]-x,dz=xyz[b+2]-z;
                  const t=T.MathUtils.clamp(-(x*dx+z*dz)/(dx*dx+dz*dz || 1),0,1);
                  const h=y+t*(xyz[b+1]-y);
                  if(Math.abs(h)>length) continue;
                  const radius=mallet ? .019-.004*(.079+h)/.33 : cooper ? .021 : .017;
                  gap=Math.min(gap,Math.hypot(x+t*dx,z+t*dz)-radius);
                }
                stats.minGap=Math.min(stats.minGap,gap);
                stats.maxGap=Math.max(stats.maxGap,gap);
                check(gap>=-.0001 && gap<.00065,name+' contact '+f+' at '+frame+': '+gap);
                if(f===5) continue;
                v.fromArray(xyz,3*(start+144*f+132));
                if(frame) stats.maxStep=Math.max(stats.maxStep,previous[f].distanceTo(v));
                previous[f].copy(v);
              }
              check(previous[3].distanceTo(previous[4])>.032,'index and thumb on same side');
              stats.frames++;
            }
            stats.tools++;
          }
        } finally {
          dispose(root);
        }
      }
      if(rows.length!==31 || stats.tools!==32 || stats.maxStep>.002 || !stats.maxStep)
        throw Error(JSON.stringify(stats));
      return stats;
    }"""))
    browser.close()
