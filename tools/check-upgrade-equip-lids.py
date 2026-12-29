"""Sweep a full blink on every Sip Equip worker, including both seated guests."""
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
      const {closure}=await import('../upgrades/equip-attention.js');
      const entries=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human');
      const v=new T.Vector3(),w=new T.Vector3(),step=1/120;
      let frames=0,holds=0,largestStep=0,maxGap=0,maxSeam=0;
      for(const row of entries) {
        const root=await revision(row,new AbortController().signal);
        try {
          const check=(pass,reason)=>{if(!pass)throw Error(row.image+' '+reason)};
          const id=Number(row.image.match(/shots-([0-9]+)/)[1]);
          const phase=id*.618033989%1;
          let mid=0;
          while(mid<5&&closure(mid,phase,id)<1)mid+=step;
          check(mid<5,'missing blink');
          const actor=root.userData.duetSide?root.children[0]:root;
          const eyes=actor.getObjectByName('Tracking irises');
          const lids=actor.getObjectByName('Eyelid folds');
          check(lids?.skeleton===actor.skeleton,'loose lids');
          const lens=eyes.geometry.attributes.position;
          const {position:p,normal:n}=lids.geometry.attributes;
          const columns=lens.count/5,rows=p.count/(2*columns);
          const previous=new Float32Array(p.array.length);
          let shut=false,reopened=false;
          for(let f=-18;f<=40;f++) {
            root.userData.animate(mid+f*step);
            frames++;
            const closed=!eyes.visible;
            if(closed){shut=true;holds++}
            if(shut&&lens.getY(29)-lens.getY(25)>.004)reopened=true;
            for(let i=0;i<columns;i++) {
              const high=i*rows,low=high+p.count/2;
              const height=p.getY(high)-p.getY(low);
              check(height>=0&&height<.014,'inverted eyelid');
              if(closed)maxSeam=Math.max(maxSeam,height);
              for(const j of [high,low]) {
                const rim=5*i+(j===high?4:0);
                v.fromBufferAttribute(p,j);
                w.fromBufferAttribute(lens,rim);
                maxGap=Math.max(maxGap,v.distanceTo(w));
                check(v.z<w.z,'exposed margin');
                for(let k=j;k<j+rows;k++) {
                  const d=v.fromBufferAttribute(n,k).lengthSq();
                  check(d>.99&&d<1.01,'invalid surface normal');
                  if(f>-18)largestStep=Math.max(largestStep,
                    v.fromBufferAttribute(p,k).distanceTo(w.fromArray(previous,k*3)));
                }
              }
            }
            previous.set(p.array);
          }
          // Aroma checks deliberately narrow the lids during the inhale.
          // Follow those holds through release as the cup lowers again.
          for(let t=mid+.35;!reopened&&t<mid+2.5;t+=.05) {
            root.userData.animate(t);
            reopened=lens.getY(29)-lens.getY(25)>.004;
          }
          check(shut&&reopened,'incomplete blink');
        } finally {dispose(root)}
      }
      if(entries.length!==125||maxGap>.0002||maxSeam>.00012||largestStep>.0032)
        throw Error(JSON.stringify({count:entries.length,maxGap,maxSeam,largestStep}));
      return {workers:entries.length,frames,holds,maxGap,maxSeam,largestStep};
    }"""))
    browser.close()
