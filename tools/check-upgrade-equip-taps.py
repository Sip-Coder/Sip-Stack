"""Check flight tap elbow continuity and wrist bend through the full loop."""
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
    result=page.evaluate("""async ()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const v=new T.Vector3(),u=v.clone(),down=new T.Vector3(0,-1,0);
      const row=cast.find(r=>r.image.endsWith('/shots-46.webp'));
      const actor=await revision(row,new AbortController().signal);
      try {
        const {animate,duration,equipPanels:{z,w}}=actor.userData;
        const last=[v.clone(),v.clone()];
        const stats={elbowStep:0,bend:0,gap:0};
        for(let i=0;i<=Math.ceil(duration*60);i++){
          animate(i/60);
          for(const [side,j] of [z,w].entries()){
            const bones=actor.skeleton.bones,fore=bones[j+1],hand=bones[j+3];
            if(i)stats.elbowStep=Math.max(stats.elbowStep,last[side].distanceTo(fore.position));
            last[side].copy(fore.position);
            v.copy(down).applyQuaternion(fore.quaternion);
            u.copy(down).applyQuaternion(hand.quaternion);
            stats.bend=Math.max(stats.bend,T.MathUtils.radToDeg(v.angleTo(u)));
            v.multiplyScalar(.261*fore.scale.y).add(fore.position);
            u.multiplyScalar(-.056*hand.scale.y).add(hand.position);
            stats.gap=Math.max(stats.gap,v.distanceTo(u));
          }
        }
        return stats;
      } finally {dispose(actor)}
    }""")
    print(result)
    assert result['elbowStep'] < .036 and result['bend'] < 36 and result['gap'] < 1e-6
    browser.close()
