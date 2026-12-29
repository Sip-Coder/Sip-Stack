"""Validate both editions of the waterfowl, swallow and pollinators."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    report = page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {model,dispose}=await import('./models.js');
      const T=await import('three');
      const result=[];
      const get=(node,name)=>node.getObjectsByProperty('name',name);
      const v=()=>new T.Vector3();
      function state(root){
        const values=[];
        root.updateMatrixWorld(true);
        root.traverseVisible(obj=>{
          values.push(...obj.matrixWorld.elements);
          const p=obj.geometry?.attributes.position;
          if(!p)return;
          for(let j=0;j<p.count;j+=17)values.push(p.getX(j),p.getY(j),p.getZ(j));
          if(obj.isInstancedMesh)values.push(...obj.instanceMatrix.array);
        });
        return values;
      }
      const same=(a,b)=>a.length===b.length&&a.every((n,i)=>Math.abs(n-b[i])<.000001);
      for(const start of [409,431])for(const id of [8,9,10,11,12,13,19,20,21]){
        const row=cast[start+id], signal=new AbortController().signal;
        const original=await model(row,signal);
        original.userData.animate(.5,.02);
        const saved=state(original);
        const root=await revision(row,signal);
        const check=(ok,msg)=>{if(!ok)throw Error(row.name+' '+msg)};
        const body=root.children[0],fly=id>=19,swallow=id===13;
        const wings=get(body,fly?'Flight surface':'Shoulder');
        const feet=get(body,'Webbed foot');
        const eyes=get(body,swallow?'Eyes':'Eye');
        const neck=body.getObjectByName('Neck')?.geometry.attributes.position;
        const head=body.children.find(n=>n.name.endsWith(' head'));
        const fps=fly?120:48,count=fps*(fly?2:5);
        if(fly)check(wings.length===2&&get(body,'Femur').length===6&&get(body,'Antenna').length===2,'anatomy');
        else if(swallow)check(wings.length===2&&get(body,'Primaries').length===2&&eyes.length===1,'wing joints');
        else check(neck&&head&&eyes.length===2&&feet.length===2,'head and feet');
        let sample,last,headSpeed=0,gap=0,strokeMin=10,strokeMax=-10,blink=1,stretch=0;
        const pivot=swallow?wings.map(w=>w.children[0].position.clone()):[];
        for(let j=0;j<=count;j++){
          const t=j/fps;
          root.userData.animate(t,1/fps);
          root.updateMatrixWorld(true);
          if(j===32)sample=state(root);
          if(!fly)blink=Math.min(blink,eyes[0].scale.y);
          if(fly||swallow){
            const stroke=fly?wings[0].rotation.z:wings[0].rotation.x;
            if(fly){
              const p=wings[0].geometry.attributes.position;
              for(let k=0;k<p.count;k+=19) {
                const a=v().fromBufferAttribute(p,k),b=v();
                gap=Math.max(gap,Math.abs(a.x),Math.abs(a.y));
                for(let i=1;i<=18;i++){
                  b.fromBufferAttribute(p,k+i);
                  stretch=Math.max(stretch,Math.abs(b.distanceTo(a)*18-1));
                  a.copy(b);
                }
              }
            } else {
              for(const [i,wing] of wings.entries())gap=Math.max(gap,pivot[i].distanceTo(wing.children[0].position));
            }
            strokeMin=Math.min(strokeMin,stroke);strokeMax=Math.max(strokeMax,stroke);
          }else{
            const top=v(),width=id<12?(id===8?26:24):26;
            for(let k=neck.count-width;k<neck.count;k++)top.add(v().fromBufferAttribute(neck,k));
            top.divideScalar(width);
            gap=Math.max(gap,top.distanceTo(head.position));
            if(last)headSpeed=Math.max(headSpeed,head.quaternion.angleTo(last)*fps);
            last=head.quaternion.clone();
            for(const foot of feet){
              check(foot.getWorldPosition(v()).y<-.106,'paddle above water');
              const stroke=foot.parent.rotation.z;
              strokeMin=Math.min(strokeMin,stroke);strokeMax=Math.max(strokeMax,stroke);
            }
          }
        }
        root.userData.animate(32/fps,0);
        check(same(state(root),sample),'seek drift');
        check(same(saved,state(original)),'source changed');
        const r={id:start+id,count:count+1,gap,blink,headSpeed,stroke:strokeMax-strokeMin,stretch};
        check((fly||blink<.12)&&gap<.0001&&stretch<.00001&&headSpeed<2.5&&r.stroke>1,JSON.stringify(r));
        result.push(r);
        dispose(original);dispose(root);
      }
      return result;
    }""")
    browser.close()
    assert len(report)==18
    for item in report:
        print(item)
