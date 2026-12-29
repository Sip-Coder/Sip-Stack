"""Check profile continuity and an iris behind a moving lid in WebGL."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    result = page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {model,dispose}=await import('./models.js');
      const {createSurface}=await import('../upgrades/surface.js');
      const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
      const signal=new AbortController().signal;
      const result={};
      const sippy=await revision(cast[0],signal);
      const skin=sippy.getObjectByName('sippy-face-sculpt');
      const p=skin.geometry.attributes.position;
      const tip=new T.Vector3();
      for(let i=0;i<p.count;i++){
        if(p.getZ(i)>tip.z)tip.fromBufferAttribute(p,i);
      }
      assert(tip.y>.048&&tip.y<.056&&tip.z<.068&&tip.z>.064,'profile');
      result.nose=tip.toArray();
      const raycaster=new T.Raycaster();
      skin.updateWorldMatrix(true,false);
      const nose=skin.parent.children.filter(m=>Math.abs(m.position.y-.0478)<.00001);
      assert(nose.length===2,'nostrils');
      for(const m of nose){
        const pos=m.getWorldPosition(new T.Vector3());
        const normal=new T.Vector3(0,0,1).transformDirection(skin.matrixWorld);
        raycaster.set(pos.clone().addScaledVector(normal,.045),normal.negate());
        const [hit]=raycaster.intersectObject(skin,false);
        assert(hit&&hit.point.distanceTo(pos)<.0001,'nostril contact');
      }
      dispose(sippy);
      const roma=await revision(cast[1],signal), original=await model(cast[1],signal);
      const surface=await createSurface(roma,cast[1],signal);
      const renderer=new T.WebGLRenderer({alpha:true});
      const size=320, pixels=new Uint8Array(size*size*4);
      renderer.setSize(size,size);
      const gl=renderer.getContext(), scene=new T.Scene();
      const camera=new T.OrthographicCamera(-.023,.023,.023,-.023,.01,1);
      camera.position.z=.25;
      scene.add(new T.AmbientLight(0xffffff,Math.PI));
      surface.apply({});
      // Render the exact cornea patch in isolation with the iris centred.
      // At 78% aperture the pupil should be the same height. At 32% the
      // lid hides its upper edge while the pupil width stays intact.
      const eye=roma.getObjectByName('eye 1');
      const gaze=roma.getObjectByName('eye iris 1');
      const source=roma.getObjectByName('Roma eye 1');
      const test=new T.Mesh(source.geometry,source.material);
      scene.add(test);
      gaze.position.set(.0007,-.00098,0);
      function inspect(half) {
        eye.scale.y=test.scale.y=half;
        renderer.render(scene,camera);
        gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        assert(gl.getError()===gl.NO_ERROR,'eye render');
        // Sample contiguous diameters through the pupil centre. A lash
        // can be as dark as the pupil at the bottom edge of the crop.
        function radial(dx,dy) {
          let r=0;
          for(;r<size/2;r++){
            const k=((size/2+r*dy)*size+size/2+r*dx)*4;
            if(pixels[k+3]<250||pixels[k]>=42)break;
          }
          return r;
        }
        return [radial(1,0)+radial(-1,0)-1,radial(0,1)+radial(0,-1)-1];
      }
      const samples=result.pupil=[1,.78,.32].map(inspect);
      const [[w,h],[wm,hm],[wc,hc]]=samples;
      assert(Math.abs(w-h)<=3&&w>70&&w<92,'round pupil '+samples);
      assert(Math.abs(w-wm)<3&&Math.abs(h-hm)<3,'squashed pupil '+samples);
      assert(Math.abs(w-wc)<3&&hc<hm-18&&hc>25,'lid coverage '+samples);
      assert(original.getObjectByName('eye iris 1').visible,'changed original');
      surface.restore();
      for(const action of roma.userData.actions){
        roma.userData.selectAction(action);
        const anchor=new T.Vector3();
        for(let i=0;i<64;i++){
          roma.userData.animate(i/30,1/30);
          roma.children[0].userData.eyeLine(anchor);
          assert(Number.isFinite(anchor.length()),action+' head');
        }
      }
      surface.dispose();dispose(original);dispose(roma);renderer.dispose();
      return result;
    }""")
    assert not errors, errors
    print(result)
    browser.close()
