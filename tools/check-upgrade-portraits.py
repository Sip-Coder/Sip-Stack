"""Check the studio's moving eyes, gesture transitions and Hero action tracks."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    results = page.evaluate("""async () => {
      const {revision} = await import('../upgrades/revision.js');
      const {dispose} = await import('./models.js');
      async function check(row,test) {
        const actor = await revision(row,new AbortController().signal);
        try { return test(actor); }
        catch (error) { throw Error(row.image+' · '+error.message); }
        finally { dispose(actor); }
      }
      const portraits=cast.filter(r=>r.tab==='ISG'||(r.kind==='Human'&&r.image.includes('tours-astra')));
      if (portraits.length!==46) throw Error('Incomplete portrait coverage');
      let peakClosure=0, blinkFrames=0;
      for (const row of portraits) await check(row,actor=>{
        const head=actor.getObjectByName('Estate portrait') || actor;
        const {position,color,astraSurface}=head.geometry.attributes;
        const eyes=[];
        for (let i=0;i<astraSurface.count;i++) if(astraSurface.getX(i)===4) eyes.push(i);
        if (eyes.length<100) throw Error('Missing eyes');
        const sample=t=>{
          actor.userData.animate(t,1/60);
          actor.updateMatrixWorld(true);
          if (!position.array.every(Number.isFinite) || !head.matrixWorld.elements.every(Number.isFinite))
            throw Error('Invalid portrait at '+t);
          return eyes.flatMap(i=>[color.getX(i),color.getY(i),color.getZ(i),position.getY(i)]);
        };
        // Measure between opposing edges at the centre of each eye.
        // Use 3D distance so that a head tilt cannot fake a blink.
        const optical=head.geometry.attributes.eyeOpening;
        const edges=[0,1].map(side=>{
          const half=eyes.slice(side*eyes.length/2,(side+1)*eyes.length/2);
          const mid=half.filter(i=>Math.abs(optical.getX(i))<.085);
          if (mid.length<2) throw Error('No central lid samples');
          return [mid[0],mid[mid.length-1]];
        });
        const gap=([a,b])=>Math.hypot(position.getX(a)-position.getX(b),position.getY(a)-position.getY(b),
                                        position.getZ(a)-position.getZ(b));
        actor.userData.animate(0,1/60);
        const open=edges.map(gap);
        if(open.some(v=>!(v>.004)))throw Error('Closed eyes at rest');
        let closed=false,reopened=false;
        for(let frame=1;frame<=6*30;frame++){
          actor.userData.animate(frame/30,1/30);
          const ratio=edges.map((e,i)=>gap(e)/open[i]);
          if(!closed && ratio.every(v=>v<.25)){
            closed=true;
            peakClosure=Math.max(peakClosure,...ratio);
          }
          blinkFrames++;
          if(closed && ratio.every(v=>v>.78)){ reopened=true; break; }
        }
        if (!reopened) throw Error('Incomplete blink');
        const reference=sample(.85);
        const moved=[0,2.62,6.1].some(t=>sample(t).some((a,i)=>i%4!==3 && Math.abs(a-reference[i])>.015));
        if (!moved) throw Error('No movement behind lids');
        if (sample(.85).some((v,i)=>Math.abs(v-reference[i])>1e-6)) throw Error('Eye drift after reverse seek');
      });
      const guides=[];
      for (const who of ['sippy','roma']) {
        const row=cast.find(r=>r.image.endsWith('/tours-'+who+'.webp'));
        guides.push(await check(row,actor=>{
          const regions=actor.children.filter(n=>n.userData.pose?.v);
          if (!regions.length) throw Error('No blended expression');
          const frames=regions.map(n=>({n,prev:n.geometry.attributes.position.array.slice(),peak:0}));
          for(let k=1;k<=25*60;k++) {
            actor.userData.animate(k/60,1/60);
            for (const f of frames) {
              const p=f.n.geometry.attributes.position.array;
              for (let j=0;j<p.length;j+=3) {
                const x=p[j]-f.prev[j],y=p[j+1]-f.prev[j+1],z=p[j+2]-f.prev[j+2];
                f.peak=Math.max(f.peak,x*x+y*y+z*z);
              }
              f.prev.set(p);
            }
          }
          const mm=frames.map(f=>1000*Math.sqrt(f.peak));
          if (!mm.every(v=>v>0 && v<7)) throw Error('Unexpected face travel per frame (mm): '+mm.join(', '));
          return row.name+' · max motion per frame (mm) '+mm.map(x=>x.toFixed(2)).join(', ');
        }));
      }
      let actions=0;
      for (const row of cast.filter(r=>r.tab==='Heroes')) await check(row,actor=>{
        const rig=actor.children[0];
        const bones=['head','handL','handR','chest','upperArmL','upperArmR'].map(key=>rig.getObjectByName(key));
        for (const action of actor.userData.actions) {
          actor.userData.selectAction(action);
          for(let i=0;i<30;i++){
            actor.userData.animate(i*.05,.05);
            actor.updateMatrixWorld(true);
            if(bones.some(b=>!b.matrixWorld.elements.every(Number.isFinite))) throw Error('Invalid rig in '+action);
          }
          actions++;
        }
      });
      if (actions<21) throw Error('Missing Hero actions');
      return [portraits.length+' moving portraits · '+blinkFrames+' blink samples, closure below '+Math.ceil(100*peakClosure)+'% of rest',...guides, actions+' Hero actions'];
    }""")
    print(*results, sep='\n')
    browser.close()
