"""Check Sippy and Roma's Villa Solara greetings in the right-side adapter."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/")+"/people/")
    page.wait_for_selector("article")
    for stats in page.evaluate("""async ()=>{
      const T=await import('three');
      const {model,dispose}=await import('./models.js');
      const {revision}=await import('../upgrades/revision.js');
      const signal=new AbortController().signal;
      const results=[];
      for(const name of ['Sippy','Roma']){
        const row=cast.find(r=>r.tab==='Astra'&&r.name===name);
        const check=(ok,msg)=>{ if(!ok)throw Error(name+' · '+msg); };
        const ref=await model(row,signal,false);
        const root=await revision(row,signal);
        check(!ref.children.some(n=>n.geometry.attributes.guideCoord),'Original changed');
        const eye=root.getObjectByName('Guide eyes'),face=root.getObjectByName('Guide expression');
        const lashes=eye.getObjectByName('Guide lashes').geometry.attributes.position;
        const iris=eye.geometry.attributes.position,p=face.geometry.attributes.position;
        const first=(node,id)=>node.geometry.attributes.guideCoord.array.findIndex(
          (v,i)=>i%3===2&&v===id);
        const tooth=(first(face,5)-2)/3,tongue=(first(face,7)-2)/3;
        const rim=(first(eye,2)-2)/3+4*26*6;
        const stride=eye.geometry.userData.eyeStride;
        check(stride===(name==='Roma'?6078:5958),'eye packet stride');
        const shader={uniforms:{},vertexShader:'',fragmentShader:''};
        eye.material[0].onBeforeCompile(shader);
        const gaze=shader.uniforms.guideLook.value;
        const q=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),line=new T.Line3();
        const open=[0,0],blink=[0,0],last=new T.Vector4();
        let mouthMin=Infinity,mouthMax=0,peak=0,lidGap=0,wink=0,stud=0,seam=0,previous;
        let lashGap=0,sweep=0,eyeStep=0,drift=0;
        const frames=720;
        function halfway(v,k) {
          return v.fromBufferAttribute(iris,k).lerp(b.fromBufferAttribute(iris,k+1),.5);
        }
        for(let f=0;f<=frames;f++){
          root.userData.animate(f/30);
          check(eye.geometry.drawRange.count===eye.geometry.index.count && eye.geometry.groups[0].count===eye.geometry.index.count,'indexed eye range');
          const middle=20*6;
          const height=p.getY(tooth+middle)-p.getY(tongue+middle+1);
          mouthMin=Math.min(mouthMin,height);
          mouthMax=Math.max(mouthMax,height);
          if(f)peak=Math.max(peak,Math.abs(height-previous));
          previous=height;
          for(let k=0;k<40*6;k+=6) {
            seam=Math.max(seam,a.fromBufferAttribute(p,tooth+k).distanceTo(q.fromBufferAttribute(p,tooth-8*40*6+k)),
              a.fromBufferAttribute(p,tongue+k+1).distanceTo(q.fromBufferAttribute(p,tooth-40*6+k+1)));
          }
          for(let i=0;i<2;i++) {
            const base=i*stride;
            const centre=base+13*6;
            open[i]=iris.getY(centre+6*26*6+1)-iris.getY(centre);
            if(open[i]<.0001) blink[i]++;
            for(let k=0;k<26*6;k+=6) {
              const j=base+k;
              const top=j+6*26*6+1;
              check(iris.getY(top)>=iris.getY(j)-.00001,'Inverted aperture at '+f);
              lidGap=Math.max(lidGap,Math.abs(iris.getY(j)-iris.getY(rim+base-26*6*4+k)),
                Math.abs(iris.getY(top)-iris.getY(rim+base+26*6+k)));
            }
            const x=gaze.getComponent(i*2);
            sweep=Math.max(sweep,Math.abs(x-1000*iris.getX(centre)));
            if(f&&open[i]>.008)eyeStep=Math.max(eyeStep,Math.abs(x-last.getComponent(i*2)));
            if(f%3)continue;
            // Measure the lash roots against the *moving* liner, including
            // frames inside the wink, without assuming a fixed lash pitch.
            for(let h=0;h<2;h++){
              const lower=32,upper=name==='Roma'?102:71;
              const n=h?upper:lower;
              const start=(i*(lower+upper)+(h?lower:0))*12;
              for(let j=0;j<n;j+=7) {
                const k=start+12*j;
                q.fromBufferAttribute(lashes,k).lerp(a.fromBufferAttribute(lashes,k+1),.5);
                let distance=Infinity;
                for(let c=0;c<26;c++) {
                  const m=base+rim+h*5*26*6+c*6;
                  halfway(line.start,m);
                  line.end.fromBufferAttribute(iris,m+5).lerp(b.fromBufferAttribute(iris,m+2),.5);
                  distance=Math.min(distance,line.closestPointToPoint(q,true,a).distanceTo(q));
                }
                lashGap=Math.max(lashGap,distance);
              }
            }
          }
          last.copy(gaze);
          if(open[0]<.0002&&open[1]>.01)wink++;
          if(name==='Roma')for(const [i,side] of [-1,1].entries()){
            // The hoop origin is the end of the stud shaft. The two
            // earrings swing on separate pivots even though they share geometry.
            const hoop=root.children[6+i];
            face.worldToLocal(hoop.localToWorld(q.set(0,0,0)));
            stud=Math.max(stud,q.distanceTo(a.set(side*.156,-.055,.025)));
          }
          if(f%30===0)for(const mesh of [face,eye,eye.children[0]]) {
            for(const key of ['position','normal'])check(mesh.geometry.attributes[key].array.every(Number.isFinite),
              mesh.name+' · invalid '+key);
          }
        }
        const snapshot=()=>[p.getY(tooth+120),p.getY(tongue+121),iris.getY(78),...gaze.toArray(),lashes.getY(4)];
        for(const t of [3.612,8.2,12.7,16.47,20.85]) {
          root.userData.animate(t);
          const first=snapshot();
          root.userData.animate(13.22);
          root.userData.animate(t);
          snapshot().forEach((value,i)=>drift=Math.max(drift,Math.abs(value-first[i])));
        }
        const stats={name,frames:frames+1,blink,wink,mouthMin,mouthMax,peak,lidGap,lashGap,seam,stud,sweep,eyeStep,drift};
        check(blink.every(v=>v>6)&&wink>3,'Incomplete blink or wink');
        check(mouthMin>0&&mouthMin<.001&&mouthMax>.032&&mouthMax<.042&&peak<.006,JSON.stringify(stats));
        check(lidGap<1e-6&&lashGap<1e-6&&stud<1e-6&&seam<1e-6,'Contact failure '+JSON.stringify(stats));
        check(sweep>5&&sweep<11&&eyeStep<4&&drift<1e-6,'Gaze or seek '+JSON.stringify(stats));
        results.push(stats);
        dispose(root);dispose(ref);
      }
      return results;
    }"""):
        print(stats)
    browser.close()
