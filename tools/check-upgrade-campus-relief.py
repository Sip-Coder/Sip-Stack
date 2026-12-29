"""Compare the moving facial normals against the posed cheeks, jaw and nose."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument('ids', type=int, nargs='*')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    result=page.evaluate("""async ids=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const v=()=>new T.Vector3();
      const a=v(),b=v(),n=v(),q=v();
      const summary={appearances:0,frames:0,points:0,worst:0,drift:0};
      if(!ids.length)ids=Array.from({length:210},(_,i)=>i<105?27+i:63+i);
      for(const i of ids){
        const actor=await revision(cast[i],new AbortController().signal);
        const {position:p,normal,stitch}=actor.getObjectByName('Lashes and brow fibres').parent.geometry.attributes;
        const id=i<132?i-27:i-168;
        const turn=id===90?7.99:id===42?6.56:2.81;
        // The primary face is a wrapped 72 x 61 grid in both archives.
        // Check both directions across four neighbours after the head turns.
        let first;
        for(const t of [0,.63,1.32,turn,4.19,0]){
          actor.userData.animate(t,1/24);
          for(let r=8;r<40;r++)for(let u=27;u<=45;u++){
            const j=r*72+u;
            a.fromBufferAttribute(p,j+1).sub(q.fromBufferAttribute(p,j-1));
            b.fromBufferAttribute(p,j+72).sub(q.fromBufferAttribute(p,j-72));
            a.cross(b).normalize();
            n.fromBufferAttribute(normal,j);
            const deg=a.angleTo(n)*180/Math.PI;
            if(!Number.isFinite(deg)||Math.abs(n.length()-1)>.002)throw Error('Invalid normal '+[i,r,u,t]);
            if(deg>summary.worst){
              summary.worst=deg;
              summary.at=[i,t,r,u,stitch.getZ(j)];
            }
            summary.points++;
          }
          if(!first)first=normal.array.slice(0,72*61*3);
          else if(t===0)for(let k=0;k<first.length;k++)
            summary.drift=Math.max(summary.drift,Math.abs(normal.array[k]-first[k]));
          summary.frames++;
        }
        summary.appearances++;
        dispose(actor);
      }
      return summary;
    }""",args.ids)
    browser.close()
    print(result)
    assert result["appearances"] == (len(args.ids) or 210)
    assert result["points"] == result["appearances"] * 6 * 32 * 19
    assert result["worst"] < .02 and result["drift"] < 1e-5
