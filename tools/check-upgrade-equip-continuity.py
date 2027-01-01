"""Check long seeks, blink spacing, breathing rate and both café heads."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async () => {
      const {breathing,closure}=await import('../upgrades/equip-attention.js');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const check=(ok,reason)=>{if(!ok)throw Error(reason);};
      const rows=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human');
      const stats={workers:rows.length,shortest:Infinity,longest:0,maxStep:0,
        resting:[Infinity,0],loaded:[Infinity,0],lateBlinks:0,headSteps:[0,0],crossings:[0,0]};
      check(rows.length===125,'incomplete staff list');
      const late=new Map();
      for(const row of rows){
        const id=Number(row.image.split('shots-')[1].split('.')[0]);
        const phase=id*.618033989%1;
        // Cover the first schedule seam for every face and jump an hour
        // ahead. Twin blinks reach 92%, so count only full closures.
        for(const [start,end] of [[0,240],[3600,3660]]) {
          let last=start,shut=false;
          for(let frame=0;frame<=(end-start)*60;frame++) {
            const t=start+frame/60,now=closure(t,phase,id);
            check(now>=0&&now<=1,'invalid lid curve '+id);
            if(now===1&&!shut) {
              const gap=t-last;
              if(last!==start) {
                stats.shortest=Math.min(stats.shortest,gap);
                stats.longest=Math.max(stats.longest,gap);
                // Starts are 2.15–4.35 s apart. The closing stroke can
                // vary by 24 ms, then sampling adds up to one frame.
                const margin=.024+1/60;
                check(gap>=2.15-margin&&gap<=4.35+margin,'uneven blink spacing '+id);
              }
              if(t>=3600&&!late.has(id))late.set(id,t);
              last=t;
            }
            shut=now===1;
            check(t-last<4.4,'blink stopped on '+id+' at '+t);
          }
        }
        // Count rising midpoints over isolated minutes so reversing or
        // accelerating the phase cannot masquerade as a small rate change.
        for(const loaded of [false,true]) {
          const bounds=loaded?stats.loaded:stats.resting;
          const period=loaded?2.93+.49*phase:3.67+.73*phase;
          // The pre-reshape cheek and lip pressure peaks on the same
          // fraction of every cycle, even after a long seek.
          const peak=(.329+.079*phase),release=(.43+.064*phase);
          for(const [u,level] of [[0,0],[peak/2,.5],[peak,1],[release,1],[(1+release)/2,.5]]){
            const time=(1001+u-phase)*period;
            check(Math.abs(breathing(time,phase,loaded)-level)<1e-8,'facial breath phase '+id);
          }
          for(const start of [0,180,300,600,3600]) {
            let previous=breathing(start,phase,loaded),rises=0;
            for(let frame=1;frame<=3600;frame++) {
              const b=breathing(start+frame/60,phase,loaded);
              if(previous<.5&&b>=.5)rises++;
              stats.maxStep=Math.max(stats.maxStep,Math.abs(b-previous));
              previous=b;
            }
            bounds[0]=Math.min(bounds[0],rises);
            bounds[1]=Math.max(bounds[1],rises);
            check(Math.abs(rises-60/period)<1.14,'breath drift on '+id+' at '+start);
          }
        }
      }
      check(stats.maxStep<.032,'breath step');
      stats.lateBlinks=late.size;
      check(late.size===rows.length,'missing late closures');

      // Verify a late blink in actual eye geometry and deterministic replay
      // after seeking away. Both guests run on one café clock.
      const selected=id=>rows.find(r=>r.image.endsWith('/shots-'+id+'.webp'));
      for(const id of [1,25,34]) {
        const root=await revision(selected(id),new AbortController().signal);
        try {
          const {duration,animate}=root.userData;
          const actors=id===34?root.children.slice(0,2):[root];
          for(const [j,actor] of actors.entries()) {
            const eyes=actor.getObjectByName('Tracking irises');
            const t=late.get(id+j);
            animate(t);
            check(!eyes.visible,'late blink missing from rig '+(id+j));
            animate(t+.75);
            check(eyes.visible,'did not reopen '+(id+j));
            const lens=eyes.geometry.attributes.position,pose=lens.array.slice();
            animate(.31);
            animate(t+.75);
            check(pose.every((x,i)=>x===lens.array[i]),'seek drift '+(id+j));
          }
          if(id!==34)continue;
          const heads=actors.map(a=>a.getObjectByName('Tracking irises').parent);
          const faces=actors.map(a=>a.getObjectByName('Facial contours').morphTargetInfluences);
          const open=j=>faces[j][2]>.08;
          // The former tilt switched at 8% lip aperture. Locate each such
          // crossing on the live rigs, then bound head travel over 1 ms.
          animate(0);
          let previous=[open(0),open(1)];
          for(let i=1;i<=Math.ceil(duration*120);i++) {
            animate(i/120);
            const next=[open(0),open(1)];
            for(let j=0;j<2;j++) {
              if(next[j]===previous[j])continue;
              let lo=(i-1)/120,hi=i/120;
              while(hi-lo>.0005) {
                const mid=(lo+hi)/2;
                animate(mid);
                if(open(j)===next[j])hi=mid;
                else lo=mid;
              }
              animate(lo);
              const from=heads[j].quaternion.clone();
              animate(lo+.001);
              const step=heads[j].quaternion.angleTo(from)*180/Math.PI;
              stats.headSteps[j]=Math.max(stats.headSteps[j],step);
              stats.crossings[j]++;
              check(step<.2,'abrupt tilt on '+(34+j)+' at '+lo+' s');
            }
            previous=next;
          }
          check(stats.crossings.every(n=>n>=6),'missing speech');
        } finally {dispose(root);}
      }
      return stats;
    }"""))
    browser.close()
