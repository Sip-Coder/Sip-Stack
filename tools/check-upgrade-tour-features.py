"""Check lid, lash and oral attachment in both upgraded tour rigs."""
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
    print(page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const T=await import('three');
      const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
      const distance=(p,i,q,j)=>1000*a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(q,j));
      const rows=cast.filter(r=>r.tab==='ISG'||(r.kind==='Human'&&r.image.includes('tours-astra')));
      let frames=0,edge=0,lash=0,lip=0,widest=0,peakStep=0,react=0;
      for(const row of rows) {
        const actor=await revision(row,new AbortController().signal);
        try {
          const head=actor.getObjectByName('Estate portrait')||actor;
          const {position:p,locks}=head.geometry.attributes;
          const lids=head.getObjectByName('Upper and lower lids').geometry.attributes.position;
          const mouth=head.getObjectByName('Mouth lining').geometry.attributes.position;
          const first=z=>locks.array.findIndex((v,i)=>i%3===2 && Math.abs(v/32767-z)<.001)/3|0;
          const upper=first(-.23),lower=first(-.4),eyes=[];
          for(let i=0;i<p.count;i++)if(locks.getZ(i)<-.9&&locks.getZ(i-1)>-.9)eyes.push(i);
          if(eyes.length!==2||upper-lower!==47*9)throw Error('Missing apertures on '+row.image);
          let prior=0,peak=0,quiet=100;
          for(let f=0;f<=12*10;f++) {
            actor.userData.animate(f/12,1/12);
            frames++;
            for(const [e,base] of eyes.entries()){
              for(let k=0;k<41;k+=4)for(let hi=0;hi<=1;hi++)
                edge=Math.max(edge,distance(lids,8*(41*(e*2+hi)+k),p,base+41*16*hi+k));
              for(let j=0;j<27;j+=3) {
                const u=40*(.14+j*.0316);
                const index=base+41*16+Math.floor(u);
                const root=base+41*17+5*44+12*j;
                c.fromBufferAttribute(p,index).lerp(b.fromBufferAttribute(p,index+1),u%1);
                a.set(0,0,0);
                for(let k=0;k<4;k++)a.add(b.fromBufferAttribute(p,root+k));
                lash=Math.max(lash,1000*c.distanceTo(a.multiplyScalar(.25)));
              }
            }
            for(let k=0;k<47;k+=2)
              lip=Math.max(lip,distance(mouth,2*k,p,upper+k),distance(mouth,4*93+2*k,p,lower+k));
            const gap=distance(p,lower+23,p,upper+23);
            if(f)peakStep=Math.max(peakStep,Math.abs(gap-prior));
            prior=gap;
            peak=Math.max(peak,gap);quiet=Math.min(quiet,gap);
          }
          if(peak-quiet>.15)react++;
          widest=Math.max(widest,peak);
        } finally {dispose(actor);}
      }
      const report={frames,edge,lash,lip,widest,peakStep,react};
      if(!(rows.length===46&&react===46&&edge<.01&&lash<.01&&lip<.01&&widest<7&&peakStep<2))
        throw Error(JSON.stringify(report));
      return report;
    }"""))
    browser.close()
