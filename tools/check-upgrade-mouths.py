"""Probe exposed oral surfaces in the production studio builders, in Chromium."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    errors = []
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" and "shader" in msg.text.lower() else None)
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    # Tour performers supply no campus spec to the shared lining builder.
    page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const actor=cast.find(row=>row.image.endsWith('/tours-astra01.webp'));
      const root=await revision(actor,new AbortController().signal);
      try{
        root.userData.animate(.25,1/60);
        if(!root.getObjectByName('Mouth lining'))throw Error('Missing tour lining');
      }finally{dispose(root)}
    }""")
    for index in (0, 1, 307, 27):
        result = page.evaluate("""async index=>{
          const T=await import('three'), V=T.Vector3;
          const {revision}=await import('../upgrades/revision.js');
          const {dispose}=await import('./models.js');
          const root=await revision(cast[index],new AbortController().signal);
          const {createSurface}=await import('../upgrades/surface.js');
          const surface=await createSurface(root,cast[index],new AbortController().signal);
          surface.apply({});
          const hero=index<2, equip=index===307;
          let mesh=root.getObjectByName(equip?'Speech aperture':'Mouth lining');
          if(hero)root.traverse(m=>{if(m.geometry?.attributes.oral?.getZ(0)===0)mesh=m});
          const n=hero?(index?35:33):equip?13:41;
          const rows=hero?(index?6:3):5;
          const at=(col,row)=>mesh.getVertexPosition(equip?col*5+row:col+n*(index===27?4-row:row),new V());
          const mid=(n-1)/2;
          root.userData.selectAction?.('Idle');
          const {speechStudy}=await import('../upgrades/studio-mouths.js');
          const speak=hero?speechStudy(root,index===1):null;
          let peak=0,time=0,checked=0;
          for(let j=0;j<=708;j+=hero?1:3){
            root.userData.animate(j/60,1/60);
            speak?.(j/60);
            if(!mesh.visible)continue;
            const height=at(mid,rows-1).distanceTo(at(mid,0));
            if(height>peak){peak=height;time=j/60}
            if(hero)continue;
            for(let i=1;i<n-1;i++){
              const low=at(i,0),axis=at(i,rows-1).sub(low);
              if(axis.length()<.003)continue;
              for(let k=1;k<rows-1;k++){
                const t=at(i,k).sub(low).dot(axis)/axis.lengthSq();
                if(t<-.01 || t>1.01)throw Error('Lining outside lip at '+[index,j,i,k,t]);
                checked++;
              }
            }
          }
          root.userData.animate(time,1/60);
          speak?.(time);
          root.updateMatrixWorld(true);
          const world=(i,k)=>mesh.localToWorld(at(i,k));
          if(hero){
            let enamel;
            root.traverse(m=>{const o=m.geometry?.attributes.oral;
              if(o && Array.from({length:o.count},(_,i)=>o.getZ(i)).includes(1))enamel=m});
            const oral=enamel.geometry.attributes.oral;
            for(let j=0;j<oral.count;j++){
              if(oral.getZ(j)!==1)continue;
              const i=Math.round((oral.getX(j)+1)*mid);
              const a=at(i,0),b=at(i,rows-1),p=enamel.getVertexPosition(j,new V());
              if(p.y<Math.min(a.y,b.y)-.0001||p.y>Math.max(a.y,b.y)+.0001||
                 Math.abs(p.x-a.x)>.0002)throw Error('Exposed enamel outside margin '+[index,i,p.y,a.y,b.y]);
              checked++;
            }
          }
          const low=world(mid,0),high=world(mid,rows-1),centre=low.clone().lerp(high,.5);
          const x=world(n-1,0).sub(world(0,0)).normalize();
          const y=high.clone().sub(low).normalize();
          const front=x.clone().cross(y).normalize();
          if(equip){
            const head=root.getObjectByName('Tracking irises').matrixWorld;
            front.set(0,0,1).transformDirection(head);
            y.set(0,1,0).transformDirection(head);
          }
          if(front.dot(new V(0,0,1).transformDirection(mesh.matrixWorld))<0)front.negate();
          const scene=new T.Scene(),light=new T.DirectionalLight(0xfff5e7,1.85);
          scene.add(root,light,light.target,new T.HemisphereLight(0xfffaff,0xffe7da,1.75));
          light.target.position.copy(centre);
          light.position.copy(centre).add(front).add(y).addScaledVector(x,-.6);
          const r=new T.WebGLRenderer({antialias:true});
          const camera=new T.OrthographicCamera(-.045,.045,.045,-.045,.01,2);
          camera.position.copy(centre).add(front);camera.up.copy(y);camera.lookAt(centre);
          r.setSize(384,384);r.render(scene,camera);
          const gl=r.getContext(),data=new Uint8Array(384*384*4);
          gl.readPixels(0,0,384,384,gl.RGBA,gl.UNSIGNED_BYTE,data);
          const pixel=v=>Math.round((v+1)*192);
          const linear=c=>c<=10?c/3294.6:Math.pow((c/255+.055)/1.055,2.4);
          let min=1,samples=0,bright=0;
          const bands=[[],[],[],[],[]];
          for(let i=Math.ceil(n*.25);i<n*.75;i++){
            const a=world(i,0).project(camera),b=world(i,rows-1).project(camera);
            for(let j=1;j<=19;j++){
              const p=a.clone().lerp(b,j/20);
              const k=4*(pixel(p.x)+384*pixel(p.y));
              const l=(.2126*linear(data[k])+.7152*linear(data[k+1])+.0722*linear(data[k+2]));
              if(Math.abs(i-mid)<=2){
                if(j===1)bands[4].push(l);
                if(j===2||j===3)bands[0].push(l);
                if(j===6||j===7)bands[1].push(l);
                if(j===11||j===12)bands[2].push(l);
                // Sample the full upper band above the recess.
                if(j>=13&&j<=18)bands[3].push(l);
              }
              min=Math.min(min,l);
              if(l>.63)bright++;
              samples++;
            }
          }
          r.dispose();r.forceContextLoss();surface.dispose();dispose(root);
          const upper=Math.max(...bands[3]),lowerPeak=Math.max(...bands[0]);
          const [lower,tongue,recess]=bands.map(values=>values.sort((a,b)=>a-b)[values.length>>1]);
          return {index,peak,time,checked,min,samples,bright,lower,tongue,recess,upper,lowerPeak,lipEdge:Math.max(...bands[4])};
        }""", index)
        print(result, flush=True)
        assert not errors, errors
        assert result["peak"] > .003 and result["samples"] > 100
        assert result["min"] >= .05
        assert result["checked"] >= 99
        assert .05 <= result["recess"] <= .08, result
        assert result["tongue"] > result["recess"] + .04, result
        if index in (0, 1):
            assert result["lower"] > result["tongue"] + .15, result
        if index == 27:
            # Bottom 5% should show the occluded lining, without a gum strip.
            assert result["lipEdge"] < .09, result
            assert max(result["lower"],result["lowerPeak"],result["upper"]) < .20, result
    browser.close()
