"""Check subpixel hair in a single-sample WebGL context, against the same pose."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 360, "height": 360}, has_touch=True, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(args.url.rstrip("/") + "/people/?tier=low")
    page.wait_for_selector("article")
    print(page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {createSurface}=await import('../upgrades/surface.js');
      const {filamentCoverage}=await import('../upgrades/filament-coverage.js');
      const {dispose,model}=await import('./models.js');
      const check=(ok,why)=>{if(!ok)throw Error(why)};
      const signal=new AbortController().signal;
      const size=280, scene=new T.Scene(), camera=new T.OrthographicCamera(-.18,.18,.18,-.18,.01,5);
      const renderer=new T.WebGLRenderer({antialias:false}), gl=renderer.getContext();
      renderer.setSize(size,size);
      renderer.setClearColor(0x324951);
      scene.add(new T.HemisphereLight(0xfffddd,0xefd9ab,1.55));
      const key=new T.DirectionalLight(0xfff7ea,2);
      key.position.set(1,2,3);
      scene.add(key);
      const frame=()=>{
        renderer.render(scene,camera);
        const result=new Uint8Array(4*size*size);
        gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,result);
        return result;
      };
      const difference=(a,b)=>a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0);
      const output={};
      for (const [i,mesh] of [[0,'Hairline and loose fibres'],[3,'Guide fibres'],
            [33,'Swept fibres'],[132,'Swept fibres'],[274,'Combed strands'],[305,'Combed strands']]) {
        const row=cast[i], reference=await model(row,signal);
        const root=await revision(row,signal), finish=await createSurface(root,row,signal);
        try {
          const original=new Set();
          reference.traverse(n=>{if(n.isMesh)for(const m of [n.material].flat())original.add(m)});
          scene.add(root);
          root.userData.animate(0,0);
          finish.apply({});
          root.updateMatrixWorld(true);
          const strands=root.getObjectByName(mesh), layers=[];
          check(strands,mesh+' missing for '+i);
          const center=new T.Box3().setFromObject(strands).getCenter(new T.Vector3());
          camera.position.copy(center).add(new T.Vector3(.1,-.14,2));
          camera.lookAt(center);
          root.traverseVisible(n=>{
            if(n.isMesh && /fibres|eyelashes|strands/.test(n.name))layers.push(n);
          });
          const raw=frame();
          for(const n of layers)n.visible=false;
          const bare=frame();
          for(const n of layers){
            n.visible=true;
            const m=n.material;
            check(!original.has(m),'Original material reused');
            check(filamentCoverage(n)&&m.depthTest&&!m.depthWrite&&m.transparent&&m.forceSinglePass,n.name);
            const key=m.customProgramCacheKey(),version=m.version;
            check(filamentCoverage({name:n.name,material:m}) &&
              key===m.customProgramCacheKey()&&version===m.version,'Shared material wrapped twice');
          }
          const fixed=frame();
          const before=difference(raw,bare), after=difference(fixed,bare);
          const result=output[i]={before,after,meshes:layers.length};
          if(i!==305)check(after>0&&after<.93*before,'No partial coverage '+i+JSON.stringify(result));
          // Mark the real cap trim and glasses. Visible opaque fragments
          // must continue to occlude strands behind them.
          if(i===305||i===274){
            const marker=new T.MeshBasicMaterial({color:0xff00ff,toneMapped:false});
            for(const name of i===305 ? ['Fitted spectacles','Cap binding'] : ['Fitted spectacles']){
              const part=root.getObjectByName(name), prior=part.material;
              part.material=marker;
              for(const n of layers)n.visible=false;
              const front=frame();
              for(const n of layers)n.visible=true;
              const behind=frame();
              // A neat fringe can miss the spectacles. Also move the hair
              // behind the frames and measure overlap with depth off.
              const saved=strands.position.clone();
              if(name==='Fitted spectacles'){
                strands.position.y-=i===305 ? .055 : .085;
                strands.position.z-=.05;
              }
              const moved=frame();
              strands.material.depthTest=false;
              const through=frame();
              strands.material.depthTest=true;
              strands.position.copy(saved);
              let count=0,leaks=0,overlap=0;
              for(let j=0;j<front.length;j+=4){
                if(front[j]!==255 || front[j+1]!==0 || front[j+2]!==255)continue;
                count++;
                if(through[j]!==255 || through[j+1]!==0 || through[j+2]!==255)overlap++;
                if([behind,moved].some(px=>px[j]!==255 || px[j+1]!==0 || px[j+2]!==255))leaks++;
              }
              result[name]={count,leaks,overlap};
              check(count>20&&!leaks,name+' '+JSON.stringify(result[name]));
              if(i===274)check(overlap>10,'Depth control missed the frames');
              part.material=prior;
            }
            marker.dispose();
          }
          check(!difference(fixed,frame()),'Replay changed '+i);
          check(gl.getError()===gl.NO_ERROR,'WebGL '+i);
        } finally {
          scene.remove(root);
          finish.dispose();
          dispose(root);
          dispose(reference);
        }
      }
      renderer.dispose();
      return output;
    }"""))
    browser.close()
    if errors:
        raise RuntimeError("\n".join(errors))
