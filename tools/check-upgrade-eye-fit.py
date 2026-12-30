"""Measure the visible Hero iris and eyelid opening against the animated head."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='no-preference')
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const renderer=new T.WebGLRenderer({alpha:true});
      const width=640,height=224;
      renderer.setSize(width,height);
      const gl=renderer.getContext(), pixels=new Uint8Array(width*height*4);
      const camera=new T.OrthographicCamera(-.08,.08,.028,-.028,.001,2);
      const scene=new T.Scene(), result={};
      function observe(){
        const centre=width/2;
        renderer.render(scene,camera);
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        if(gl.getError())throw Error('Failed to read eye mask');
        const eyes=[];
        for(const side of [0,1]){
          const start=side?centre:0,end=side?width:centre;
          let a=width,b=-1,left=width,right=-1,area=0,colour=0,pupil=0;
          for(let y=0;y<height;y++)for(let x=start;x<end;x++){
            const i=4*(y*width+x);
            if(pixels[i]<128)continue;
            a=Math.min(a,x);b=Math.max(b,x);area++;
            if(pixels[i+1]>128) {
              left=Math.min(left,x);right=Math.max(right,x);colour++;
              if(pixels[i+2]>128)pupil++;
            }
          }
          const mid=Math.floor((left+right)/2);
          let top=-1,bottom=height,first=height,last=-1;
          if(colour)for(let y=0;y<height;y++){
            const i=4*(y*width+mid);
            if(pixels[i]<128)continue;
            top=Math.max(top,y);bottom=Math.min(bottom,y);
            if(pixels[i+1]>128){first=Math.min(first,y);last=Math.max(last,y);}
          }
          eyes.push({area,colour,pupil,width:area?b-a+1:0,iris:colour?right-left+1:0,
            upper:colour?top-last:0,lower:colour?first-bottom:0,
            edge:colour?Math.min(left-a,b-right):0});
        }
        return eyes;
      }
      for(const id of [0,1]) {
        const actor=await revision(cast[id],new AbortController().signal);
        const head=actor.getObjectByName(id?'face and band':'sippy-head');
        actor.userData.selectAction('Idle');
        const hidden=new T.MeshBasicMaterial({color:0,side:T.DoubleSide});
        const backups=[];
        actor.traverse(n=>{
          if(!n.isMesh)return;
          const m=n.material;
          backups.push([n,m]);
          if(m.userData?.blueprintId!=='sclera'){
            n.material=Array.isArray(m)?m.map(()=>hidden):hidden;
            return;
          }
          // Use the actual shader's refracted iris radius for the mask.
          // Draw all other parts in black, including the moving lids.
          const mask=n.material=m.clone();
          mask.customProgramCacheKey=()=>m.customProgramCacheKey()+'-opening';
          mask.onBeforeCompile=(shader,r)=>{
            m.onBeforeCompile(shader,r);
            shader.fragmentShader=shader.fragmentShader
              .replace('float r=length(p)',`
                gl_FragColor=vec4(1.,step(length(p),1.),step(length(p),.5),1.);
                return;
                float r=length(p)`)
              .replace('#include <opaque_fragment>','gl_FragColor=vec4(0.,0.,0.,1.);');
          };
        });
        scene.add(actor);
        const sample=(angle=0)=>{
          actor.updateMatrixWorld(true);
          const center=new T.Vector3(0,id?.081:.075,id?.06:.049).applyMatrix4(head.matrixWorld);
          const offset=new T.Vector3(Math.sin(angle),0,Math.cos(angle)).transformDirection(head.matrixWorld);
          camera.position.copy(center).addScaledVector(offset,.5);
          camera.up.set(0,1,0).transformDirection(head.matrixWorld);
          camera.lookAt(center);
          return observe();
        };
        const blink=id?56:59;
        const report={};
        for(let i=0;i<=102;i++){
          if(i)actor.userData.animate(i/60,1/60);
          if(i===12){
            report.open=sample();
            report.left=sample(-.54);
            report.right=sample(.54);
          }
          if(i===blink-2)report.half=sample();
          if(i===blink)report.closed=sample();
          if(i===blink+11)report.return=sample();
          if(i===102)report.smile=sample();
        }
        const check=(condition,issue)=>{
          if(!condition)throw Error(cast[id].name+' '+issue+' '+JSON.stringify(report));
        };
        for(let side=0;side<2;side++){
          const eye=report.open[side],half=report.half[side];
          const span=eye.iris/eye.width;
          // At rest, the upper lid meets the iris. The white remains
          // visible on both sides as the head changes direction.
          check(span>.535 && span<.67 && eye.upper<=1,'iris fit');
          check(eye.width>(id?185:140) && eye.width<(id?215:178),'opening');
          for(const view of ['open','left','right','smile','return']){
            const v=report[view][side];
            check(v.pupil>0 && v.edge>2 && v.area>eye.area*.45,'lost gaze in '+view);
          }
          check(half.area>eye.area*.15 && half.area<eye.area*.6,'lid coverage');
          check(Math.abs(half.iris-eye.iris)<5,'compressed iris');
          check(report.closed[side].area===0,'incomplete closure');
          check(report.return[side].area>eye.area*.9,'incomplete reopening');
        }
        result[cast[id].name]=report;
        for(const [n,m] of backups){
          if(n.material!==hidden&&!Array.isArray(n.material))n.material.dispose();
          n.material=m;
        }
        hidden.dispose();
        scene.remove(actor);dispose(actor);
      }
      renderer.dispose();
      return result;
    }"""))
    assert not errors, errors
    browser.close()
