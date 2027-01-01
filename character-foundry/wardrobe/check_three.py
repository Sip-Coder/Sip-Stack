"""Optional Chromium smoke check using a local Three.js r170 module tree."""
import argparse
from pathlib import Path
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("vendor", type=Path, help="Three.js module tree, see README")
parser.add_argument("asset", type=Path)
args = parser.parse_args()
files = {"/"+f: args.vendor / f for f in
         ["three.module.min.js", "utils/BufferGeometryUtils.js", "loaders/GLTFLoader.js"]}
files["/cloth.glb"] = args.asset
if not all(p.is_file() for p in files.values()):
    parser.error("missing asset or Three.js module")


def respond(route):
    key = route.request.url.removeprefix("http://localhost")
    if key == "/":
        route.fulfill(content_type="text/html", body="""
        <script type="importmap">{"imports":{"three":"/three.module.min.js"}}</script>
        """)
    elif key in files:
        route.fulfill(path=files[key])
    else:
        route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page()
    errors = []
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.route("**/*", respond)
    page.goto("http://localhost/")
    print(page.evaluate("""async () => {
      const T = await import("three");
      const {GLTFLoader} = await import("/loaders/GLTFLoader.js");
      const model = await new GLTFLoader().loadAsync("/cloth.glb");
      const root = model.scene, clip = model.animations[0];
      const renderer = new T.WebGLRenderer({preserveDrawingBuffer:true});
      renderer.setSize(256,256);
      const scene = new T.Scene();
      scene.add(root, new T.HemisphereLight(0xffffff,0xaaaaaa,2));
      const camera = new T.OrthographicCamera(-.28,.28,.28,-.28,.01,5);
      camera.position.set(.42,-.13,.57);
      camera.lookAt(0,-.17,0);
      const mesh = root.children[0];
      const mixer = new T.AnimationMixer(root);
      mixer.clipAction(clip).play();
      function seek(time) {
        mixer.setTime(time);
        renderer.render(scene,camera);
        if (renderer.info.render.calls!==1 || renderer.info.render.triangles!==336)
          throw Error("unexpected draw budget");
        const ctx=renderer.getContext(), pix=new Uint8Array(256*256*4);
        ctx.readPixels(0,0,256,256,ctx.RGBA,ctx.UNSIGNED_BYTE,pix);
        if(!pix.some((v,i)=>i%4===2 && v>10))throw Error("empty frame");
        return pix;
      }
      const same=(a,b)=>a.every((x,i)=>x===b[i]);
      const a=seek(0), b=seek(.5), c=seek(1.5);
      if(same(a,b)||same(b,c)||!same(b,seek(.5))||!same(a,seek(clip.duration)))
        throw Error("motion, seek or replay failed");
      return {revision:T.REVISION,seconds:clip.duration,targets:mesh.morphTargetInfluences.length,
              triangles:renderer.info.render.triangles,draws:renderer.info.render.calls};
    }"""))
    browser.close()
    if errors:
        raise RuntimeError(errors)
