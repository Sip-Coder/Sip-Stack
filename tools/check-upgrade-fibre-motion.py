"""Check pose reuse, a topology change and highlights through an integer viewport shift."""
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
    print(page.evaluate("""async()=>{
      const T=await import('three');
      const {ribbonTangents,fibreMaterial}=await import('../upgrades/hair-fibre.js');
      const g=new T.BufferGeometry();
      const p=new T.Float32BufferAttribute([
        -.8,-.85,0, .8,-.85,0, -.8,0,0, .8,0,0, -.8,.85,0, .8,.85,0
      ],3);
      g.setAttribute('position',p);
      g.setIndex([0,1,2,2,1,3,2,3,4,4,3,5]);
      g.computeVertexNormals();
      ribbonTangents(g);
      const {strandRoot:roots, strandTangent:dir}=g.attributes;
      const version=roots.version;
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      check(roots.getX(2)===.5 && roots.getX(5)===1,'wrong arc samples');
      p.setZ(5,.4);
      ribbonTangents(g);
      check(dir.getZ(4)>.2 && dir.getZ(0)===0,'stale tangents');
      check(roots.version===version && roots===g.attributes.strandRoot &&
        dir===g.attributes.strandTangent,'reallocated or uploaded static samples');
      p.setZ(5,0);
      ribbonTangents(g);

      const material=new T.MeshPhongMaterial({color:0x805538,specular:0,side:T.DoubleSide});
      fibreMaterial(material);
      const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,5);
      camera.position.z=2;
      const key=new T.DirectionalLight(0xffffff,1.6);
      key.position.set(.2,.55,1);
      scene.add(new T.Mesh(g,material),key);
      const renderer=new T.WebGLRenderer();
      renderer.setSize(144,128);
      const gl=renderer.getContext();
      function sample(x){
        renderer.setViewport(x,0,128,128);
        renderer.render(scene,camera);
        const data=new Uint8Array(64*64*4);
        gl.readPixels(x+32,32,64,64,gl.RGBA,gl.UNSIGNED_BYTE,data);
        check(!gl.getError() && data[0]>32,'missing ribbon');
        return data;
      }
      const a=sample(0), b=sample(16);
      const peak=a.reduce((m,x,i)=>Math.max(m,Math.abs(x-b[i])),0);
      check(peak<=1,'camera-dependent shimmer '+peak);
      g.setIndex([0,1,2,2,1,3]);
      ribbonTangents(g);
      check(g.attributes.strandRoot.getX(2)===1 && g.attributes.strandRoot.getX(4)===0,'old strip reused');
      renderer.dispose();g.dispose();material.dispose();
      return {peak, pixels:a.length/4};
    }"""))
    browser.close()
