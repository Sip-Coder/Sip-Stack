"""Compare skin just below the lashes with the lower lid removed in a blink."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Base URL of the local docs server')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page()
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    report = page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {createSurface}=await import('../upgrades/surface.js');
      const {dispose}=await import('./models.js');
      const {lighting}=await import('../upgrades/studio-light.js');
      const size=300, renderer=new T.WebGLRenderer({antialias:true});
      renderer.setSize(size,size);
      const scene=new T.Scene(), light=lighting(scene,renderer,'low');
      light('studio');
      for(const l of scene.children)if(l.target) {
        l.target.position.y=1.45;
        scene.add(l.target);
        l.position.y+=1.45;
      }
      const cam=new T.OrthographicCamera(-.079,.079,.079,-.079,.01,10);
      const gl=renderer.getContext(),signal=new AbortController().signal;
      function render(lids,visible) {
        lids.visible=visible;
        renderer.render(scene,cam);
        const bytes=new Uint8Array(size*size*4);
        gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
        return bytes;
      }
      const report=[];
      for(const [id,time] of [[0,22/24],[47,3.64]]){
        const row=cast.find(r=>r.image.endsWith('/uni-'+id+'.webp'));
        const root=await revision(row,signal);
        const surf=await createSurface(root,row,signal);
        scene.add(root);
        surf.apply({detail:1,sheen:1,palette:'original'});
        const lids=root.getObjectByName('Upper and lower lids');
        const p=lids.geometry.attributes.position;
        const point=i=>lids.localToWorld(new T.Vector3().fromBufferAttribute(p,i));
        // Each eye has two lid strips with 25 columns of 8 points.
        // Verify that this is a closure before measuring the skin.
        let gap=Infinity;
        for(let i=-8;i<=8&&gap>1e-6;i++){
          root.userData.animate(time+i*.01,1/24);
          root.updateMatrixWorld(true);
          gap=Math.max(point(96).distanceTo(point(296)),point(496).distanceTo(point(696)));
        }
        const a=point(96), b=point(496);
        const centre=a.clone().lerp(b,.5);
        const up=point(296+6).sub(point(96+6)).normalize();
        const forward=b.clone().sub(a).cross(up).normalize();
        const nose=lids.parent.localToWorld(new T.Vector3().fromBufferAttribute(
          lids.parent.geometry.attributes.position,30*72+36));
        if(forward.dot(nose.sub(centre))<0)forward.negate();
        cam.position.copy(centre).addScaledVector(forward,1.5);
        cam.up.copy(up);
        cam.lookAt(centre);
        const bare=render(lids,false),covered=render(lids,true);
        for(const start of [0,400]){
          let delta=0,positive=0,count=0;
          for(let k=6;k<=18;k++)for(let j=2;j<=5;j++){
            const q=point(start+k*8+j).project(cam);
            const pixel=4*(Math.floor((q.y+1)*size/2)*size+Math.floor((q.x+1)*size/2));
            const rise=covered[pixel+1]-bare[pixel+1];
            delta+=Math.abs(rise);positive+=Math.max(0,rise);count++;
          }
          report.push({id,gap,mean:delta/count,highlight:positive/count});
        }
        scene.remove(root);
        surf.dispose();
        dispose(root);
      }
      light.dispose();
      renderer.dispose();
      return report;
    }""")
    browser.close()

for eye in report:
    print(eye)
for eye in report:
    assert eye['gap'] < 1e-6
    assert eye['mean'] < 30
    assert eye['highlight'] < 16
