"""Render each fruit grip twice with identical lights, pose and skin colours."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Root of the served docs directory')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {createSurface}=await import('../upgrades/surface.js');
      const {lighting}=await import('../upgrades/studio-light.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const {dispose}=await import('./models.js');
      let rig;
      for(const key of ['createCrew','createVisitor','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{const r=build(...args);rig??=r;return r};
      }
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
      const size=192,scene=new T.Scene(), cam=new T.OrthographicCamera(-.10,.10,.10,-.10,2.85,4);
      renderer.setSize(size,size);
      lighting(scene,renderer,'low')('studio');
      renderer.shadowMap.enabled=false;
      const gl=renderer.getContext(), probe={value:0};
      const frame=mode=>{
        probe.value=mode;
        renderer.render(scene,cam);
        const pixels=new Uint8Array(size*size*4);
        gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        return pixels;
      };
      let views=0, skin=0, changes=0, other=0;
      for(const base of [27,168])for(const [id,side,t] of
          [[6,'R',2],[44,'R',1.14],[56,'L',1.01],[62,'L',1.04],[92,'L',2]]) {
        rig=null;
        const row=cast[base+id], signal=new AbortController().signal;
        const actor=await revision(row,signal), finish=await createSurface(actor,row,signal);
        scene.add(actor);
        actor.userData.animate(t);
        actor.updateMatrixWorld(true);
        finish.apply({detail:1,sheen:1,palette:'original'});
        try {
          let body;
          actor.traverse(m=>{if(m.geometry?.attributes.position?.array===rig.positions)body=m});
          const {position,normal,stitch}=body.geometry.attributes;
          const hands=rig.groups.filter(g=>/^Hand [LR]$/.test(g.name));
          const selected=hands.find(g=>g.name==='Hand '+side);
          for(let i=0;i<stitch.count;i++){
            if(stitch.getZ(i)===-1&&stitch.getW(i)<-18000&&!hands.some(g=>i>=g.vert&&3*i<g.to))
              throw Error(row.name+' has hand coordinates outside the hands');
          }
          // The second finger's middle joint supplies a camera facing the back of the grip.
          const k=selected.vert+209+96+3*8;
          const centre=new T.Vector3().fromBufferAttribute(position,k).applyMatrix4(body.matrixWorld);
          const axis=new T.Vector3().fromBufferAttribute(normal,k).transformDirection(body.matrixWorld);
          cam.position.copy(centre).addScaledVector(axis,3);
          cam.lookAt(centre);
          // Reuse the actual material and all its upstream lighting. Skip
          // only the sewn hand block in the control, then expose its mask.
          const mat=body.material, compile=mat.onBeforeCompile;
          mat.onBeforeCompile=(shader,r)=>{
            compile(shader,r);
            shader.uniforms.auditGrip=probe;
            shader.fragmentShader='uniform int auditGrip;\\n'+shader.fragmentShader
              .replace('if (handSkin) {','if (auditGrip==1 && handSkin) {} else if (handSkin) {')
              .replace('#include <dithering_fragment>',
                'if (auditGrip==2 && handSkin) gl_FragColor=vec4(1.,0.,1.,1.);');
          };
          const finishPixels=frame(0),control=frame(1),mask=frame(2),replay=frame(0);
          let changed=0, visible=0;
          for(let i=0;i<mask.length;i+=4) {
            const marked=mask[i]===255&&mask[i+1]===0&&mask[i+2]===255;
            visible+=Number(marked);
            let diff=0;
            for(let c=i;c<i+3;c++) {
              if(finishPixels[c]!==replay[c])throw Error(row.name+' unstable shading');
              diff=Math.max(diff,Math.abs(finishPixels[c]-control[c]));
            }
            if(!marked&&diff)throw Error(row.name+' changed a pixel outside the hand');
            if(marked&&diff>=2)changed++;
          }
          if(visible<300||changed<.18*visible)throw Error([row.name,visible,changed].join(' '));
          views++;skin+=visible;changes+=changed;other+=size*size-visible;
        } finally {
          finish.restore();scene.remove(actor);finish.dispose();dispose(actor);
        }
      }
      renderer.dispose();
      if(views!==10)throw Error("Incomplete material views "+views);
      return {views,skin,changes,other};
    }"""))
    browser.close()
