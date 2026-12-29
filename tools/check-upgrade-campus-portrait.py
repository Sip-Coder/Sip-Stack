"""Check the campus ear shells and the two moving pupil surfaces on upgraded heads."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    report = page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js'),{model,dispose}=await import('./models.js');
      let studied=0, maxSlip=0, minInset=1, minRelief=1, shells=0, released=0;
      const a=new T.Vector3(),b=a.clone(),c=a.clone(),q=a.clone();
      const ray=new T.Ray(), inverse=new T.Matrix4();
      // Keep the iris and camera still. Render the pupil patch at a fixed
      // scale and move the key between the two sides of the head. The
      // strongest reflection must cross the cornea with the lamp.
      function glint(body,eye){
        const view=new T.WebGLRenderer({antialias:true});
        const w=180,h=112;
        view.setSize(w,h);
        const camera=new T.OrthographicCamera(-.018,.018,.0112,-.0112,.01,2);
        const scene=new T.Scene();
        const geometry=body.geometry.clone();
        const first=eye[0],last=first+300;
        const visible=Array.from(geometry.index.array).filter(i=>i>=first&&i<last);
        geometry.setIndex(visible);
        const crop=new T.Mesh(geometry,body.material);
        crop.frustumCulled=false;
        scene.add(crop);
        const point=i=>new T.Vector3().fromBufferAttribute(geometry.attributes.position,i);
        const front=point(42*72+36).sub(point(42*72)).normalize();
        const x=point(42*72+54).sub(point(42*72+18)).normalize();
        const y=front.clone().cross(x).normalize();
        front.crossVectors(x,y);
        const focus=point(first+137);
        camera.position.copy(front).multiplyScalar(.5).add(focus);
        camera.up.copy(y);
        camera.lookAt(focus);
        const key=new T.DirectionalLight(0xffffff,2.9);
        scene.add(key);
        const gl=view.getContext(), image=new Uint8Array(w*h*4);
        const peaks=[];
        for(const side of [-1,1]){
          key.position.copy(front).addScaledVector(x,side*.66).addScaledVector(y,.39);
          view.render(scene,camera);
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,image);
          let light=0,total=0;
          // In the central 10 mm, the only saturated white light should
          // be the reflected source. Find its intensity-weighted centre.
          for(let k=0;k<image.length;k+=4){
            const x=(k/4)%w;
            if(Math.abs(x-w/2)>25)continue;
            const brightness=Math.max(0,Math.min(image[k],image[k+1],image[k+2])-225);
            light+=brightness;
            total+=brightness*x;
          }
          peaks.push(.2*total/light);
        }
        geometry.dispose();view.dispose();view.forceContextLoss();
        return peaks[1]-peaks[0];
      }
      let travelMM, nearestHair=1;
      const samples=[0,.38,1.32,2.43,4.19,7.11,11.52];
      for(let i=0;i<210;i++) {
        const index=i<105?27+i:168+i-105;
        const entry=cast[index];
        const actor=await revision(entry,new AbortController().signal);
        if([33,58,112,168,180,260].includes(index)){
          const original=await model(entry,new AbortController().signal);
          if(original.getObjectByName('Ear folds'))throw Error('Modified original '+index);
          dispose(original);
        }
        const ears=actor.getObjectByName('Ear folds');
        if(!ears)throw Error('Missing ear surface '+index);
        const shell=ears.geometry.attributes.position, normal=ears.geometry.attributes.normal;
        if(!shell.array.every(Number.isFinite)||!normal.array.every(Number.isFinite))throw Error('Ear mesh '+index);
        const {position:p,locks,stitch}=ears.parent.geometry.attributes;
        const eye=[];
        for(let j=0;j<p.count;j++)if(locks.getZ(j)<-.9)eye.push(j);
        if(eye.length!==600||!eye.every(j=>stitch.getZ(j)===-2))throw Error('Pupil mask '+index);
        if(index===58)travelMM=glint(ears.parent,eye);
        const anchors=[];
        for(const time of samples){
          actor.userData.animate(time);
          inverse.copy(ears.matrix).invert();
          for(const [k,side] of [-1,1].entries()){
            if(!time) {
              // Check the central 13 x 25 mm of the bowl from the side.
              // None of the short tufts should emerge through the shell.
              q.fromBufferAttribute(shell,(18+37*k)*46+23);
              for(let j=0;j<p.count;j++)if(locks.getZ(j)>.5) {
                b.fromBufferAttribute(p,j).applyMatrix4(inverse);
                if(Math.hypot((q.z-b.z)/.0065,(q.y-b.y)/.0125)<1)
                  nearestHair=Math.min(nearestHair,side*(q.x-b.x));
              }
            }
            const temple=72*27+(side<0?20:52);
            a.fromBufferAttribute(p,temple).applyMatrix4(inverse);
            if(!anchors[k])anchors.push(a.clone());
            maxSlip=Math.max(maxSlip,a.distanceTo(anchors[k]));
            if(time)continue;
            // The temple must sit between the outer ear and its back.
            // Test the closed shell in its local frame, with rays in
            // both directions. An entirely detached ear misses one.
            ray.origin.copy(a);
            for(const sign of [-1,1]) {
              ray.direction.set(side*sign,0,0);
              const tri=ears.geometry.index;
              let distance=Infinity;
              for(let j=0;j<tri.count;j+=3) {
                a.fromBufferAttribute(shell,tri.getX(j));
                if(a.x*side<0)continue;
                b.fromBufferAttribute(shell,tri.getX(j+1));
                c.fromBufferAttribute(shell,tri.getX(j+2));
                if(ray.intersectTriangle(a,b,c,false,q))distance=Math.min(distance,q.distanceTo(ray.origin));
              }
              if(!Number.isFinite(distance))throw Error('Gap at temple '+index+' '+side+' '+sign);
              if(sign<0)minInset=Math.min(minInset,distance);else minRelief=Math.min(minRelief,distance);
            }
          }
        }
        studied++;
        actor.traverse(m=>{
          if(m.name!=='Ear folds')return;
          shells++;
          m.geometry.addEventListener('dispose',()=>released++);
        });
        dispose(actor);
      }
      return {studied,shells,released,minInset,minRelief,maxSlip,travelMM,nearestHair};
    }""")
    browser.close()
    print(report)
    assert report["studied"] == 210
    assert report["shells"] == report["released"]
    assert report["maxSlip"] < .00001
    assert min(report["minInset"], report["minRelief"]) > .001
    assert report["nearestHair"] > .001
    assert 1.0 < report["travelMM"] < 8.0
