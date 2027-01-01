"""Compare wrist silhouettes in the same pose. Keep controls and contact points fixed."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    # Observe the last step in the live animation, including paired actors.
    def observe(route):
        route.fulfill(content_type='text/javascript', body="""
          import {wristBlend as wristBlendImpl} from './joint-blend.js?implementation';
          export function wristBlend(groups,geometry){
            const apply=wristBlendImpl(groups,geometry);
            return ()=>window.inspectWrist(groups,geometry,apply);
          }
        """)
    page.route('**/joint-blend.js', observe)
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js'),{dispose}=await import('./models.js');
      const {Vector3}=await import('three');
      const v=new Vector3(),w=v.clone(),centre=v.clone(),axis=v.clone();
      const layouts=new Set();
      let before=0,after=0,pairs=0,maxShift=0,poses=0;
      window.inspectWrist=(groups,geometry,apply)=>{
        const {position:p}=geometry.attributes;
        const arms=groups.filter(g=>/^Forearm [LR]$/.test(g.name));
        const copy=p.array.slice();
        apply();
        for(const arm of arms){
          const hand=groups.find(g=>g.name==='Hand '+arm.name.slice(-1));
          const total=(hand.to-hand.from)/3;
          layouts.add(total);
          const width=Math.max(...geometry.index.array.slice(arm.start+1,arm.start+3))-arm.vert;
          const pivot=arm.vert+(width===15?15:4)*width;
          // Compare the radii at the joint plane without using the
          // renderer's ellipse, falloffs or blended vertex normals.
          centre.setScalar(0);axis.setScalar(0);
          for(let j=0;j<width;j++){
            centre.add(v.fromArray(copy,3*(pivot+j)));
            axis.sub(v.fromArray(copy,3*(pivot+j-width*3)));
          }
          axis.add(centre).normalize();centre.divideScalar(width);
          const rim=Array.from({length:width},(_,j)=>
            v.clone().fromArray(copy,3*(pivot+j)).sub(centre).projectOnPlane(axis));
          for(let i=arm.from;i<arm.to;i++)if(copy[i]!==p.array[i])throw Error('Forearm moved');
          let changed=false;
          for(let j=0;j<total;j++){
            const i=hand.vert+j;
            v.fromArray(copy,3*i);w.fromBufferAttribute(p,i);
            const shift=v.distanceTo(w);
            if(!(shift<.00301))throw Error('Excessive wrist displacement');
            maxShift=Math.max(maxShift,shift);
            if(shift>0)changed=true;
            const limit=total===681||total===3568?209:total===1157?437:360;
            if(j>=limit&&j<(total===3568?681:total)&&shift)throw Error('Digit moved');
            if(j>=limit)continue;
            v.sub(centre);
            if(Math.abs(v.dot(axis))>.003)continue;
            v.projectOnPlane(axis);w.sub(centre).projectOnPlane(axis);
            if(v.length()<.015||v.length()>.033)continue;
            const nearest=rim.reduce((a,b)=>a.distanceToSquared(v)<b.distanceToSquared(v)?a:b);
            before+=Math.abs(v.length()-nearest.length());
            after+=Math.abs(w.length()-nearest.length());
            pairs++;
          }
          if(!changed)throw Error('Missing heel fit '+total);
          poses++;
        }
      };
      // Leo's spoon, Pia's fruit, a workshop grip and two visitor hands.
      for(const id of [27,33,34,132,134,168,174]){
        const actor=await revision(cast[id],new AbortController().signal);
        const start=poses;
        for(const t of [.35,1.01,2.24,4.91])actor.userData.animate(t);
        if(poses-start!==8)throw Error('Missing pose '+id);
        dispose(actor);
      }
      const report={layouts:[...layouts],poses,pairs,beforeMM:1000*before/pairs,afterMM:1000*after/pairs,maxShift};
      if(layouts.size!==5||pairs<100||!(after<.8*before))throw Error(JSON.stringify(report));
      return report;
    }"""))
    browser.close()
