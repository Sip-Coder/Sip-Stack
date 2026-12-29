"""Check the studio guide performances on a local docs server."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/")+"/people/")
    page.wait_for_selector("article")
    for result in page.evaluate("""async ()=>{
      const T=await import("three");
      const {tourModel}=await import("./tour-live.js");
      const {dispose}=await import("./models.js");
      const frame=document.createElement("iframe");
      frame.hidden=true;
      frame.src="../astra/index.html#people";
      await new Promise(resolve=>{frame.onload=resolve; document.body.append(frame)});
      const pose=frame.contentWindow.astraPose;
      const point=(part,...xyz)=>new T.Vector3(...xyz).applyMatrix4(new T.Matrix4().fromArray(part.m));
      const report=[];
      for(const [id,name] of ["Sippy","Roma","Hummin"].entries()){
        const check=(ok,msg)=>{if(!ok)throw Error(name+' '+msg)};
        let headStep=0,maxWrist=0,gap=1,drift=0,open=0,unfold=0,head;
        let start;
        const fps=30;
        for(let f=0;f<=24*fps;f++){
          const parts=pose('guide',id,f/fps,true);
          const get=part=>parts.find(p=>p.part===part);
          const face=get(id===2?'head':'face');
          for(const p of parts){
            check(p.m.every(Number.isFinite),'invalid transform');
            if(p.next)check(p.next.v.length===p.mesh.v.length&&p.blend>=0&&p.blend<=1,'incompatible keys');
          }
          const rot=new T.Quaternion().setFromRotationMatrix(
            new T.Matrix4().extractRotation(new T.Matrix4().fromArray(face.m)));
          if(head)headStep=Math.max(headStep,rot.angleTo(head));
          head=rot;
          if(!f)start=parts;
          if(f===24*fps)for(const [j,p] of parts.entries()){
            check(p.m.every((val,i)=>Math.abs(start[j].m[i]-val)<1e-6),'loop jump in '+p.part);
          }
          if(id<2){
            const arm=get('gesture');
            maxWrist=Math.max(maxWrist,Math.hypot(arm.sweep,arm.wrist));
            unfold=Math.max(unfold,arm.open);
            check(arm.bend<2.35 && arm.bend>=0 && Math.abs(arm.turn)<1.5,'arm limit');
            continue;
          }
          // Check the wrist relative to the incoming forearm, plate
          // continuity at the hinges, and thumb/index opposition.
          const wrist=point(get('glove'),.416,.878,.207);
          const arm=wrist.clone().sub(point(get('forearm'),.323,.679,.069));
          const palm=point(get('glove'),.433,.977,.235).sub(wrist);
          maxWrist=Math.max(maxWrist,palm.angleTo(arm));
          const fingers=parts.filter(p=>p.part==='finger');
          const lengths=[.089,.097,.091,.076];
          const tips=[];
          for(let i=0;i<4;i++){
            const tip=(j,t)=>point(fingers[3*i+j],.397+.0245*i,.978-.0026*(i-1)**2+lengths[i]*t,.236-.001*i);
            drift=Math.max(drift,tip(0,.435).distanceTo(tip(1,.435)),tip(1,.747).distanceTo(tip(2,.747)));
            tips.push(tip(2,1));
            if(i===0){
              const thumb=get("thumb"),pad=point(thumb,.366,.995,.25);
              const end=point(thumb,.370,1.031,.254);
              const joints=[0,.435,.747,1];
              for(let j=0;j<3;j++){
                const index=new T.Line3(tip(j,joints[j]),tip(j,joints[j+1]));
                for(let k=0;k<=8;k++){
                  const pt=pad.clone().lerp(end,k/8);
                  gap=Math.min(gap,index.closestPointToPoint(pt,true,new T.Vector3()).distanceTo(pt));
                }
              }
            }
          }
          open=Math.max(open,tips[0].distanceTo(tips[3]));
        }
        // Exercise the Three.js adapter too, including a backwards seek.
        const row=cast.find(r=>r.tab==='Astra'&&r.name===name);
        const model=await tourModel(row,new AbortController().signal,true);
        for(const t of [1.53,3.94,4.07,6,8.04,12.49,16.74,23.94,1.53]){
          model.userData.animate(t);
          for(const node of model.children)if(node.visible) {
            check(node.geometry.attributes.position.array.every(Number.isFinite),'invalid skinning');
          }
        }
        dispose(model);
        const stats={name,frames:24*fps+1,headStep:headStep*180/Math.PI,
          wristDegrees:maxWrist*180/Math.PI,...(id===2?{gap,open,drift}:{unfold})};
        report.push(stats);
        check(headStep<.09 && maxWrist<.85,'motion range '+JSON.stringify(stats));
        check(id===2?drift<1e-6&&open>.08&&gap>.028:unfold>.98,'hand fit '+JSON.stringify(stats));
      }
      return report;
    }"""):
        print(result)
    browser.close()
