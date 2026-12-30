"""Check self-shadow banding and a real cast shadow at phone resolution."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page()
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    report = page.evaluate("""async () => {
      const T=await import('three');
      const {lighting}=await import('../upgrades/studio-light.js');
      const size=144, renderer=new T.WebGLRenderer();
      renderer.shadowMap.enabled=true;
      renderer.setSize(size,size);
      const scene=new T.Scene();
      const light=lighting(scene,renderer,'low');
      light('studio');
      const key=scene.children.find(m=>m.isDirectionalLight);
      const direction=key.position.clone().normalize();
      const camera=new T.OrthographicCamera(-.054,.054,.054,-.054,.001,1);
      camera.position.z=.4;
      const skin=new T.Mesh(new T.PlaneGeometry(.4,.4),
        new T.MeshStandardMaterial({side:T.DoubleSide,color:0xba7459,roughness:.7}));
      skin.receiveShadow=true;
      scene.add(skin);
      const blocker=new T.Mesh(new T.SphereGeometry(.013,24,18),skin.material);
      blocker.position.copy(direction).multiplyScalar(.105);
      blocker.castShadow=true;
      scene.add(blocker);
      // With just one oblique sheet, enabling castShadow should barely
      // change any pixel. A second object should leave a genuine shadow.
      const gl=renderer.getContext();
      function draw(cast,occluder) {
        skin.castShadow=cast;
        blocker.visible=occluder;
        renderer.render(scene,camera);
        const bytes=new Uint8Array(size*size*4);
        gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
        return bytes;
      }
      const rows=[];
      for(const angle of [0,.16,.31,.47]) {
        skin.rotation.y=angle;
        const base=draw(false,false),self=draw(true,false),shade=draw(true,true);
        let peak=0, sum=0, centre=0;
        const dx=size/2;
        for(let y=0;y<size;y++)for(let x=0;x<size;x++){
          const i=(y*size+x)*4, loss=Math.abs(base[i]-self[i]);
          peak=Math.max(peak,loss);
          sum+=loss;
          if(Math.abs(x-dx)<3&&Math.abs(y-dx)<3)centre+=self[i]-shade[i];
        }
        rows.push({angle,peak,mean:sum/(size*size),contrast:centre/25});
      }
      light.dispose();
      renderer.dispose();
      return rows;
    }""")
    browser.close()

for row in report:
    print(row)
    # The red channel is the strongest on this material. Allow for
    # rounding differences between WebGL implementations.
    assert row["peak"] <= 7 and row["mean"] < 4.5
    assert row["contrast"] > 20
