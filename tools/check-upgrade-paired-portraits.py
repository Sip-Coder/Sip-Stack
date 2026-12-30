"""Exercise the actual studio camera while changing the selected speaker and pane."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/?tier=low')
    page.wait_for_selector('article')
    page.on('pageerror', lambda e: print(e, flush=True))
    page.on('console', lambda m: print(m.text, flush=True) if m.type == 'error' else None)
    rows = page.evaluate(r"""async () => {
      const T=await import('three');
      const {createStage}=await import('../upgrades/stage.js');
      const host=document.createElement('div');
      host.style.cssText='position:fixed;inset:0;z-index:9;width:520px;height:288px;background:#22393c';
      document.body.append(host);
      const stage=createStage(host,()=>{});
      const subjects=cast.filter(row=>/\/(?:pedia_)?uni-(12|13|7[0-3]|8[0145]|99|10[0-2])\.webp$/.test(row.image)
        || /\/(?:shots-3[45]|cast-(?:cantina-guest|talk|pier-hand|terrace-taster))\.webp$/.test(row.image));
      const next=()=>new Promise(requestAnimationFrame);
      let seen;
      // Read the real camera during the right pass, before the studio
      // returns it to the common frame for orbit, pan and the left pane.
      T.Scene.prototype.onAfterRender=function(renderer,scene,camera){
        const pair=this.children.find(n=>n.children.some(child=>child.userData.duetSide))
          ?.children.find(n=>n.userData.duetSide);
        if(!pair?.visible)return;
        const eyes=pair.userData.portraitEyes?.(new T.Vector3());
        if(!eyes)throw Error('Missing selected speaker');
        const partner=pair.children[1].userData.atCounter;
        let gap=null;
        if(partner){
          // A centred subject can still be hidden by the cashier.
          // Measure screen-plane separation in unscaled scene metres.
          const peer=pair.children[1].localToWorld(partner.eyes.clone());
          const delta=peer.sub(eyes).applyQuaternion(camera.quaternion.clone().invert());
          const scale=pair.getWorldScale(new T.Vector3()).x;
          gap=Math.hypot(delta.x,delta.y)/scale;
        }
        seen=eyes.project(camera).toArray().concat(camera.zoom,gap);
      };
      const results=[];
      for(const row of subjects){
        stage.configure({mode:'split',light:'gallery'});
        await stage.load(row);
        stage.command('portrait');
        await next();
        const read=async()=>{
          seen=null;
          stage.command('step');
          await next();await next();
          if(!seen)throw Error(row.name+' missing upgraded portrait');
          return seen;
        };
        const start=await read();
        stage.command('in');
        const closer=await read();
        stage.configure({mode:'upgrade'});
        const single=await read();
        stage.configure({mode:'split'});
        const back=await read();
        results.push([row.image,start,closer,single,back]);
      }
      stage.destroy();
      return results;
    }""")
    browser.close()
assert len(rows)==34, len(rows)
for name, start, closer, single, back in rows:
    for x,y,z,zoom,gap in (start,closer,single,back):
        if gap is not None:
            assert gap>.32, (name,gap)
        assert abs(x)<.015 and abs(y)<.42 and abs(z)<1 and zoom>=2.2, (name,x,y,z,zoom)
    assert abs(closer[3]/start[3]-1.3)<.001 and abs(closer[3]-back[3])<.001, name
print("Checked portrait focus, step, zoom and mode changes on",len(rows),"duet appearances")
