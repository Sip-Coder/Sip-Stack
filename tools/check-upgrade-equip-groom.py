"""Check coverage, binding and repeatability of the Equip studio groom."""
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
    print(page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const T=await import('three');
      const out=[];
      for(const index of [298,308]){
        const root=await revision(cast[index],new AbortController().signal);
        const layers=['Brow fibres'];
        if(index===308){
          layers.push('Cheek fringe');
          const beard=root.getObjectByName('Fitted beard');
          if(!beard?.material.transparent)throw Error('Missing rim coverage');
        }
        for(const name of layers){
          const mesh=root.getObjectByName(name);
          if(!mesh||!mesh.skeleton||mesh.skeleton!==mesh.parent.skeleton)throw Error('Detached '+name);
          const {position:p,skinWeight:w}=mesh.geometry.attributes;
          if(!p.count||p.count%3)throw Error('Empty '+name);
          let start,travel=0,drift=0,longest=0;
          const a=new T.Vector3(),b=new T.Vector3();
          for(const t of [.5,1,2,3,4,5,6,7,8,9,10,11,.5]){
            root.userData.animate(t,1/60);
            if(!start)start=p.array.slice();
            for(let k=0;k<p.count;k+=3){
              const d=a.fromBufferAttribute(p,k).distanceTo(b.fromBufferAttribute(p,k+2));
              if(!(d>0 && d<.009))throw Error('Bad length '+[name,k,d]);
              longest=Math.max(longest,d);
            }
            for(let k=0;k<p.count;k++){
              if(Math.abs(w.getX(k)+w.getY(k)-1)>1e-5)throw Error('Bad weights');
              const delta=a.fromBufferAttribute(p,k).distanceTo(b.fromArray(start,3*k));
              if(t===.5)drift=Math.max(drift,delta);
              travel=Math.max(travel,delta);
            }
          }
          if(!(drift<1e-6 && travel>1e-6))throw Error('Motion '+[name,travel,drift]);
          out.push({index,name,hairs:p.count/3,longest,travel,drift});
        }
        dispose(root);
      }
      return out
    }"""))
    browser.close()
