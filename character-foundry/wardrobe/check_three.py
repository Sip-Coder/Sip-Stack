"""Optional Chromium smoke check using a local Three.js r170 module tree."""
import argparse
from pathlib import Path
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("vendor", type=Path, help="Three.js module tree, see README")
parser.add_argument("asset", type=Path)
parser.add_argument("--studs", action="store_true", help="expect the two rigid pocket studs")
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
    print(page.evaluate("""async studs => {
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
      let minGap=Infinity, maxGap=-Infinity, drift=0;
      if (studs) {
        const indices=mesh.geometry.index.array;
        const vertices=Array.from({length:mesh.geometry.attributes.position.count},()=>new T.Vector3());
        const cloth=[];
        for(let k=0;k<indices.length;k+=3){
          cloth.push(new T.Triangle(vertices[indices[k]], vertices[indices[k+1]], vertices[indices[k+2]]));
        }
        const nearest=new T.Vector3(),d=new T.Vector3(),axis=new T.Vector3();
        // Read actual morphed vertices and interpolated rigid nodes at 96 Hz.
        for(let k=0;k<192;k++) {
          mixer.setTime(k/96);
          root.updateMatrixWorld(true);
          vertices.forEach((v,i)=>mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld));
          for(const sign of [-1,1]) {
            const stud = root.getObjectByName('Stud'+sign);
            const {triangle,barycentric}=stud.userData;
            const corners=triangle.map(i=>mesh.getVertexPosition(i,new T.Vector3()).applyMatrix4(mesh.matrixWorld));
            const anchor=new T.Vector3();
            corners.forEach((q,i)=>anchor.addScaledVector(q,barycentric[i]));
            drift=Math.max(drift,anchor.distanceTo(stud.getWorldPosition(new T.Vector3())));
            // A circular rim may overhang its anchor triangle. Include neighboring folds.
            const neighbors=cloth.filter(t=>t.closestPointToPoint(anchor,nearest).distanceTo(anchor)<.006);
            const vertex=new T.Vector3();
            for(let i=0;i<16;i++){
              stud.getVertexPosition(i,vertex).applyMatrix4(stud.matrixWorld);
              let gap=Infinity;
              for(const t of neighbors){
                t.closestPointToPoint(vertex,nearest);
                d.subVectors(vertex,nearest);
                if(d.length()<Math.abs(gap)){
                  gap=Math.sign(d.dot(t.getNormal(axis)))*d.length();
                }
              }
              minGap=Math.min(gap,minGap);
              maxGap=Math.max(gap,maxGap);
            }
          }
        }
        if(!(drift<1e-6 && minGap>.0001 && maxGap<.00014))throw Error('Stud seat changed '+JSON.stringify({drift,minGap,maxGap}));
      }
      function seek(time) {
        mixer.setTime(time);
        renderer.render(scene,camera);
        if (renderer.info.render.calls!==(studs?3:1) || renderer.info.render.triangles!==(studs?816:336))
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
      return {seat:studs?{drift,minGap,maxGap}:null,revision:T.REVISION,seconds:clip.duration,targets:mesh.morphTargetInfluences.length,
              triangles:renderer.info.render.triangles,draws:renderer.info.render.calls};
    }""", args.studs))
    browser.close()
    if errors:
        raise RuntimeError(errors)
