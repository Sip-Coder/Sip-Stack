"""Measure the moving aperture, cheek width and lower lid in both tour rigs."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Root of the served docs directory")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    report = page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js'),{dispose}=await import('./models.js');
      const {lighting}=await import('../upgrades/studio-light.js');
      const {createSurface}=await import('../upgrades/surface.js');
      const size=224,renderer=new T.WebGLRenderer({antialias:false});
      renderer.setSize(size,size);
      const gl=renderer.getContext(),scene=new T.Scene(),light=lighting(scene,renderer,'low');
      light('studio');
      // A portrait crop just in front of the nose keeps a foreground tool
      // from being sampled as an eyelid in the two closest work poses.
      const cam=new T.OrthographicCamera(-.072,.072,.072,-.072,1.43,3);
      const signal=new AbortController().signal;
      const V=()=>new T.Vector3(),a=V(),b=V();
      function render(lids,visible) {
        lids.visible=visible;
        renderer.render(scene,cam);
        const bytes=new Uint8Array(size*size*4);
        gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
        return bytes;
      }
      const rows=cast.filter(r=>r.tab==='ISG'||(r.kind==='Human'&&r.image.includes('tours-astra')));
      const seen=[];
      for(const row of rows){
        const name=row.image.split('tours-')[1].slice(0,-5);
        const actor=await revision(row,signal);
        const head=actor.getObjectByName('Estate portrait')||actor;
        const lids=head.getObjectByName('Upper and lower lids');
        const {locks,position:p}=head.geometry.attributes;
        const {position:L,normal:N}=lids.geometry.attributes;
        const check=(ok,why)=>{if(!ok)throw Error(name+' '+why)};
        const id=Number(name.slice(-2))-1+(row.tab==='ISG'?0:36);
        const period=10.92+.13*(id%7),start=id<36?id*3.15+.81:0;
        const phase=(start+id*1.761)%period;
        const shift=[1.91,6.39,9.5].some(t=>phase>t-.18&&phase<t+.29)?.5:0;
        const blink=[1.91,6.39,9.5].map(t=>(t+.087-phase-shift+period)%period)
          .filter(t=>t>.19).sort((a,b)=>a-b)[0];
        const item={name,blink,seal:0,cheek:0,drift:0,eyes:[]};
        let surf;
        try {
          // The 94-column skull retains the original centimetre coordinates
          // in locks.xy. Compare opposite cheeks in 3D, independent of yaw.
          // Estate portraits use the 1.035 horizontal fit of estatePortrait.pose.
          const across=[],fit=row.tab==='Astra'?1.035:1;
          for(let col=1;col<21;col++){
            const mid=20*94+47;
            const width=120*fit*(locks.getX(mid+col)-locks.getX(mid-col));
            if(width>97&&width<118)across.push([mid-col,mid+col,width]);
          }
          check(across.length>0,'missing cheek landmarks');
          let ref;
          for(const dt of [-.148,-.045,0,.073,.21,-.148,0]){
            actor.userData.animate(blink+dt,1/24);
            actor.updateMatrixWorld(true);
            for(const [u,v,base] of across){
              const posed=1000*a.fromBufferAttribute(p,u).distanceTo(b.fromBufferAttribute(p,v));
              item.cheek=Math.max(item.cheek,Math.abs(posed-base)*.5);
            }
            for(const eye of [0,656]){
              const gap=1000*a.fromBufferAttribute(L,eye+160).distanceTo(b.fromBufferAttribute(L,eye+488));
              if(dt===0){
                for(let j=0;j<41;j++){
                  const i=eye+j*8;
                  item.seal=Math.max(item.seal,1000*a.fromBufferAttribute(L,i).distanceTo(b.fromBufferAttribute(L,i+328)));
                }
              } else if(Math.abs(dt)>.1)check(gap>3,'failed to open');
              else check(gap>.3&&gap<10,'missed partial blink '+gap);
            }
            check(N.array.every(Number.isFinite),'invalid lid normals');
            if(dt===-.148){
              if(!ref)ref=L.array.slice();
              else for(let j=0;j<ref.length;j++)item.drift=Math.max(item.drift,1000*Math.abs(ref[j]-L.array[j]));
            }
          }
          // Sample several skin tones, head tilts, hats and glasses. The
          // comparison frame removes only the two strips of fitted skin.
          if([0,2,7,25,33,36,40,43,45].includes(id)){
            scene.add(actor);
            surf=await createSurface(actor,row,signal);
            surf.apply({detail:1,sheen:1,palette:'original'});
            const world=i=>lids.localToWorld(V().fromBufferAttribute(L,i));
            const mid=world(160).lerp(world(816),.5);
            const out=world(816).sub(world(160)).normalize();
            if(out.x<0)out.negate();
            const mouth=head.getObjectByName('Mouth lining');
            const lip=mouth.localToWorld(V().fromBufferAttribute(mouth.geometry.attributes.position,46));
            const forward=out.clone().cross(mid.clone().sub(lip)).normalize();
            cam.up.crossVectors(forward,out).normalize();
            cam.position.copy(mid).addScaledVector(forward,1.5);
            cam.lookAt(mid);
            const bare=render(lids,false),covered=render(lids,true);
            for(const eye of [0,656]){
              let count=0,visible=0,positive=0,delta=0;
              for(let j=9;j<=31;j++)for(let k=2;k<=5;k++){
                const q=world(eye+8*j+k).project(cam);
                const idx=4*(Math.floor((1+q.y)*size/2)*size+Math.floor((1+q.x)*size/2));
                const change=covered[idx+1]-bare[idx+1];
                count++;
                visible+=Math.abs(change)>1;
                positive+=Math.max(0,change);
                delta+=Math.abs(change);
              }
              item.eyes.push({visible,positive:positive/count,delta:delta/count});
            }
          }
          seen.push(item);
        } finally {
          scene.remove(actor);
          surf?.dispose();
          dispose(actor);
        }
      }
      light.dispose();renderer.dispose();
      return seen;
    }""")
    browser.close()

for item in report:
    print(item)
assert len(report) == 46 and sum(len(row["eyes"]) for row in report) == 18
for row in report:
    assert row["seal"] < .02 and row["drift"] < .001, row
    assert row["cheek"] < 1.5, row
    for eye in row["eyes"]:
        assert eye["visible"] > 40 and eye["positive"] < 3 and eye["delta"] < 30, row
