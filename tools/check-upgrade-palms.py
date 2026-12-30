"""Check palm coverage and nail attachment on the posing Equip meshes."""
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
    print(page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const T=await import('three');
      const staff=cast.filter(row=>row.tab==='Sip Equip' && row.kind==='Human');
      let roots=0,gloved=0,plates=0,maxNailGap=0,minCover=Infinity;
      const ray=new T.Ray(),point=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
      for(const row of staff) {
        const check=(ok,reason)=>{if(!ok) throw Error(row.image+' '+reason);};
        const root=await revision(row,new AbortController().signal);
        try {
          const actor=root.userData.duetSide ? root.children.find(c=>c.userData.staffImage===row.image) : root;
          const hands=actor.getObjectByName('Fingertips');
          const {palms,nails,digits}=hands.userData;
          const {index,attributes:{position,normal,color}}=hands.geometry;
          check(palms.length===2,'missing a palm');
          for(let s=0;s<2;s++) {
            const {head,tail,end}=palms[s], start=digits[s][0];
            const glove=color.getZ(start)>color.getX(start);
            check(glove ? !nails.length : nails.length===2,'wrong nail treatment');
            if(glove) gloved++;
            else plates+=5;
            // A reader's fingers continue directly out of the palm.
            // Include their first strip when casting through the shared
            // boundary. Grasping hands still require buried roots.
            const reading=actor.userData.action==='Follow a line of text';
            const triangles=[];
            for(let i=0;i<index.count;i+=3) {
              const k=index.getX(i);
              const rootStrip=reading && k>=start && k<start+720 && (k-start)%144<24;
              if((k>=head && k<head+84) || (k>=tail && k<end) || rootStrip) triangles.push(i);
            }
            const arm=actor.userData.equipPanels[s ? 'w' : 'z'];
            const hand=actor.skeleton.bones[arm+3];
            for(const phase of [0,.12,.27,.43,.6,.73,.89,.97]) {
              root.userData.animate(phase*root.userData.duration);
              for(let j=head;j<end;j++) {
                if(j===head+84) j=tail;
                check(Math.abs(a.fromBufferAttribute(normal,j).length()-1)<.001,'collapsed wrist normals');
              }
              for(let f=0;f<5;f++) {
                const first=start+144*f;
                ray.origin.set(0,0,0);
                for(let k=0;k<12;k++) ray.origin.add(a.fromBufferAttribute(position,first+k));
                ray.origin.multiplyScalar(1/12);
                // The centre of the base ring must be inside the palm,
                // covered on the front and back, even for an opposed thumb.
                for(const sign of [-1,1]) {
                  ray.direction.set(sign,0,0).applyQuaternion(hand.quaternion);
                  let hit=false;
                  for(const i of triangles) {
                    a.fromBufferAttribute(position,index.getX(i));
                    b.fromBufferAttribute(position,index.getX(i+1));
                    c.fromBufferAttribute(position,index.getX(i+2));
                    if(!ray.intersectTriangle(a,b,c,false,point)) continue;
                    minCover=Math.min(minCover,point.distanceTo(ray.origin));
                    hit=true;
                    break;
                  }
                  check(hit,'exposed finger base '+s+'/'+f+' at '+phase);
                }
                roots++;
                if(glove) continue;
                // Middle of the nail bed relative to the underlying pad.
                const nail=nails[s][0]+42*f+24;
                a.fromBufferAttribute(position,nail);
                b.fromBufferAttribute(position,first+8*12);
                b.lerp(c.fromBufferAttribute(position,first+9*12),.5);
                const gap=a.distanceTo(b);
                check(gap>.0001 && gap<.001,'floating nail');
                maxNailGap=Math.max(maxNailGap,gap);
              }
            }
          }
        } finally {
          dispose(root);
        }
      }
      if(staff.length!==125 || gloved!==132 || plates!==590 || minCover<.001)
        throw Error(JSON.stringify({staff:staff.length,gloved,plates,minCover}));
      return {staff:staff.length,gloved,plates,roots,minCover,maxNailGap};
    }"""))
    browser.close()
