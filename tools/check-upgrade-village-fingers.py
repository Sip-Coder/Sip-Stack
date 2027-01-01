"""Village free hands, measured in wrist space over a greeting, reply and second flight."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    page.on('console', lambda m: print(m.text, flush=True) if m.type == 'log' else None)
    page.evaluate("""async () => {
      const {villageModel}=await import('./village-live.js');
      const {villageStudy}=await import('../upgrades/village.js');
      const {dispose}=await import('./models.js');
      const T=await import('three');
      const fps=60,deg=T.MathUtils.radToDeg;
      // Hand indices, plus the onset and plateau of the first clear opening.
      for(const [name,hands,start,end] of [
        ['Cantina guest',[0,1],8.27,9.13],['Cantina neighbors',[1,0],2.54,3.23],
        ['Pier hand',[1,0],.58,1.41],['Terrace taster',[0],6.14,7.18],
        ['Cantina host',[0]],['Stair walker',[0,1]],['Harvester',[1]]
      ]) {
        const check=(v,msg)=>{if(!v)throw Error(name+' · '+msg)};
        const row=cast.find(r=>r.tab==='Village'&&r.name===name);
        const root=villageModel(row,true),worker=root.userData.worker;
        villageStudy(root,row);
        const {bones,sides,studioWalk}=worker.rig;
        const probes=hands.map(i=>{
          const {s,fingers}=sides[i];
          const chains=fingers.map(chain=>chain.map(id=>bones[id]));
          const joints=chains.flat();
          return {s,joints,chains,last:joints.map(()=>new T.Quaternion()),peak:0,spread:[],thumb:[]};
        });
        const frames=[],replay=new Map();
        const snapshot=()=>probes.flatMap(p=>p.joints.flatMap(j=>j.quaternion.toArray()));
        const intervals=worker.motion?.tread?[[0,12.2],[62,68.5]]:[[0,12.2]];
        for(const [a,b] of intervals)for(let f=0;f<=Math.round((b-a)*fps);f++) {
          const t=a+f/fps;
          root.userData.animate(t);
          if(f%77===0)replay.set(t,snapshot());
          for(const p of probes) {
            const {s,chains,joints,last}=p;
            for(const [j,bone] of joints.entries()){
              if(f)p.peak=Math.max(p.peak,bone.quaternion.angleTo(last[j]));
              last[j].copy(bone.quaternion);
            }
            // Contact checks live in check-upgrade-village-hands.py. Skip the
            // active grip for shape ranges, include every frame for speed.
            if((worker.motion?.railSide===s && worker.motion.contact>0) ||
              (worker.harvest && studioWalk.reach>0))continue;
            const curl=chains.slice(0,4).map(d=>-s*d.reduce((v,j)=>v+j.rotation.z,0));
            check(curl.every(angle=>angle>0 && angle<2.6),'Free finger hyperextends or closes into the palm');
            p.spread.push(curl[3]-curl[0]);
            p.thumb.push(chains[4][0].rotation.x);
            if(start && p===probes[0])frames.push([...curl,chains[4][0].rotation.x,
              -s*chains[0][0].rotation.z,-s*chains[0][2].rotation.z]);
          }
        }
        for(const [t,saved] of [...replay].reverse()){
          root.userData.animate(t);
          check(snapshot().every((x,j)=>Math.abs(x-saved[j])<1e-8),'Seek drift at '+t);
        }
        const range=a=>Math.max(...a)-Math.min(...a);
        for(const p of probes) {
          const diff=range(p.spread),thumb=range(p.thumb);
          console.log(name+' '+(p.s>0?'R':'L')+' · thumb arc '+deg(thumb).toFixed(2)+
            '°, curl difference range '+deg(diff).toFixed(2)+'°, largest joint step '+deg(p.peak).toFixed(2)+'°');
          check(diff>.035 && thumb>.04,'Fingers or thumb locked together');
          const limit=worker.harvest?8.5:worker.motion?.tread?4:2;
          check(deg(p.peak)<limit,'Finger discontinuity');
        }
        if(start) {
          const first=Math.round(start*fps),last=Math.round(end*fps);
          const half=i=>{
            const from=frames[first][i],to=frames[last][i];
            check(from-to>.05,'Missing release on channel '+i);
            return frames.findIndex((f,n)=>n>=first && f[i]<=(from+to)/2);
          };
          const lead=half(0)-half(4),lag=half(3)-half(0),tip=half(6)-half(5);
          console.log('  half release in frames · thumb lead '+lead+', little lag '+lag+', index pad lag '+tip);
          check(lead>0 && lead<10 && lag>=3 && lag<12 && tip>0 && tip<6,'Hand opens in lockstep');
          if(name==='Cantina neighbors') {
            const [index,middle,ring,little]=frames[Math.round(1.45*fps)];
            check(index<.3 && Math.min(middle,ring,little)>1.55,'Point reads as an open palm');
          }
        }
        dispose(root);
      }
    }""")
    browser.close()
