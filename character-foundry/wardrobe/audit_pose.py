"""Read-only clipping diagnostics on registered hero meshes in the existing viewer."""
import argparse
import base64
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="local server rooted at docs/")
parser.add_argument("character", choices=["sippy", "hummin", "roma"])
parser.add_argument("--surface", type=Path,
                    default=Path(__file__).resolve().parents[2]/"tools/characters-surfaces.mjs")
parser.add_argument("--project", action="store_true", help="also screen three views of frame 0")
parser.add_argument("--project-frame", type=int, help="screen a studio tick, independently of stride")
parser.add_argument("--capture", type=Path, help="new directory for a matched view and mask")
parser.add_argument("--view", choices=["front", "left", "right", "back", "back-left", "back-right"])
parser.add_argument("--stride", type=int, default=15)
args = parser.parse_args()
if not 1 <= args.stride <= 30:
    parser.error("sample stride must be 1–30")
if args.project_frame is not None and not 0 <= args.project_frame < 810:
    parser.error("project frame must be 0–809")
if args.capture and (not args.view or args.capture.exists()):
    parser.error("capture requires --view and a new directory")
project = args.project_frame
if project is None and (args.project or args.view):
    project = 0
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.route("**/people/wardrobe.html", lambda r: r.fulfill(content_type="text/html", body="""
    <script type="importmap">
    {"imports":{"three":"./vendor/three.module.min.js","three/addons/":"./vendor/"}}
    </script>"""))
    page.route("**/people/surface.mjs", lambda r: r.fulfill(
        content_type="text/javascript", path=args.surface))
    page.route("**/people/projection.js", lambda r: r.fulfill(
        content_type="text/javascript", path=Path(__file__).with_name("projection.js")))
    page.goto(args.url.rstrip("/")+"/people/wardrobe.html")
    result = page.evaluate("""async ([name,stride,project,view,capture])=>{
      const {loadAvatar}=await import('../characters/avatar-builder.js');
      const {createActor}=await import('../characters/rig.js');
      const {createController,FIXED_DT:dt}=await import('../characters/motion.js');
      const {setModelDetail}=await import('../characters/model-tier.js');
      const {heroStudy}=await import('../upgrades/hero.js');
      const {posedSurface,compareSurfaces}=await import('./surface.mjs');
      const tier="high";
      const rig=createActor(name,({hummin:1.85,roma:1.68,sippy:1.78})[name]);
      rig.studio=true;
      const pose=(await loadAvatar(name,tier))(rig);
      setModelDetail(rig.root,tier);
      const ctrl=createController(rig);
      await rig.loadSecondary();
      const enhance=heroStudy(rig);
      // Roma batches the skinned jacket and trousers. Only compare the
      // separately mounted bag to that mesh. Never invent a sleeve seam.
      const named=label=>rig.root.getObjectsByProperty('name',label).filter(m=>m.isMesh);
      const {surfaces,pairs,bodies=[]}=name==='roma'?{
        surfaces:{pouch:named('Roma crossbody pouch'),outfit:named('Roma tailored explorer clothes')},
        pairs:[{outer:'pouch',inner:'outfit'}]
      }:rig.garments;
      const selected=name==='roma'?['pouch']:name==='hummin'
        ? ['apronSkirt','scarf','pouchL','pouchR']
        : ['quilted-vest','zipper-plackets','hoodie'];
      const tests=pairs.filter(p=>selected.includes(p.outer));
      if(selected.some(key=>!tests.some(p=>p.outer===key)))throw Error('Missing registered pairs');
      const report={name,tier,dt,frames:0,tests:{},ok:true};
      const visible=m=>{
        for(let p=m;p;p=p.parent){
          if(!p.visible)return false;
          if(p===rig.root)return true;
        }
        return false;
      };
      for(let i=0;i<810;i++){
        const input={x:0,z:+(i<360),run:i>=210&&i<360,jump:i===390,roll:i===506,emote:i===635};
        const frame=ctrl.step(dt,input);
        enhance(frame,i*dt);pose(frame);ctrl.finishPose();
        if(i%stride && i!==project)continue;
        rig.root.updateMatrixWorld(true);
        if(i===project){
          const {screenLayers}=await import('./projection.js');
          report.projection={frame:i,...screenLayers(rig,surfaces,tests,view,capture)};
        }
        if(i%stride)continue;
        report.frames++;
        const cache=new Map();
        function get(key){
          if(!cache.has(key)){
            const list=[surfaces[key]].flat().filter(visible);
            if(!list.length)throw Error('Missing visible surface '+key);
            cache.set(key,list.map(mesh=>posedSurface(mesh,bodies.includes(key))));
          }
          return cache.get(key);
        }
        for(const {outer,inner} of tests){
          const row=report.tests[outer+'/'+inner]??={affected:0,crossings:0,coplanar:0,enclosed:0};
          let hit=false;
          for(const a of get(outer))for(const b of get(inner)){
            const r=compareSurfaces(a,b,!bodies.includes(inner));
            for(const key of ['crossings','coplanar','enclosed'])row[key]+=r[key];
            if(r.crossings||r.coplanar||r.enclosed){
              hit=true;report.ok=false;
              row.first??={frame:i,sample:r.samples[0]};
            }
          }
          if(hit)row.affected++;
        }
      }
      return report;
    }""", [args.character, args.stride, project, args.view, bool(args.capture)])
    if args.capture:
        images = result["projection"]["views"][0].pop("images")
        args.capture.mkdir(parents=True)
        for key in ("pose", "mask"):
            (args.capture/f"{key}.png").write_bytes(base64.b64decode(images[key], validate=True))
    print(json.dumps(result, indent=2))
    browser.close()
    raise SystemExit(0 if result["ok"] else 1)
