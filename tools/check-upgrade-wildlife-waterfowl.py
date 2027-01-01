"""Check both paddles, immersion and stroke continuity in the ten campus studies."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    rows = page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {abs,max,min,PI,sin,cos}=Math;
      const rates=[2.26,3.4,3.15,5.5,2.8],steps=360,results=[];
      const v=new T.Vector3(),inv=new T.Matrix4(),m=new T.Matrix4();
      for(const start of [417,439])for(const [i,rate] of rates.entries()){
        const id=start+i,dt=2*PI/rate/steps;
        const root=await revision(cast[id],new AbortController().signal);
        const hull=root.children[0],feet=[];
        hull.traverse(o=>{
          if(o.name!=='Webbed foot')return;
          // Most distal vertex of the middle toe in the undeformed web.
          const p=o.geometry.attributes.position;
          let tip=0;
          for(let j=1;j<p.count;j++){
            if(p.getX(j)<p.getX(tip)||(p.getX(j)===p.getX(tip)&&abs(p.getZ(j))<abs(p.getZ(tip))))tip=j;
          }
          feet.push({o,p,tip,drive:0,back:0,recovery:0,forward:0});
        });
        if(feet.length!==2)throw Error('Paddle count '+id);
        function pose(k,delta){
          root.userData.animate(k*dt,delta);
          root.updateMatrixWorld(true);
          const state=[];
          root.traverse(o=>{
            state.push(...o.matrixWorld.elements);
            if(o.name==='Neck')state.push(...o.geometry.attributes.position.array);
          });
          return state;
        }
        const samples=[],body=hull.geometry.attributes.position;
        let high=-Infinity,deep=Infinity,shallow=-Infinity,flip=0,wrong=0,drives=0;
        let prior,lowX=Infinity,highX=-Infinity,push=0,speed=0,cross=0,closure=0,kink=0,step=0;
        for(let k=0;k<=steps;k++){
          samples.push(pose(k,dt));
          inv.copy(hull.matrixWorld).invert();
          let bottom=Infinity;
          for(let j=0;j<body.count;j++)
            bottom=min(bottom,v.fromBufferAttribute(body,j).applyMatrix4(hull.matrixWorld).y);
          deep=min(deep,bottom);
          shallow=max(shallow,bottom);
          let paddle=0;
          for(const f of feet){
            const {o,p,tip}=f;
            for(let j=0;j<p.count;j++)
              high=max(high,v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld).y);
            // Remove turn, bob and glide. Local -X is the rearward drive.
            m.multiplyMatrices(inv,o.matrixWorld);
            const e=m.elements,x=e[12],toe=v.fromBufferAttribute(p,tip).applyMatrix4(m);
            // Project the chord and span onto YZ. Weight by ankle travel so
            // a stationary open web at a reversal cannot earn a good score.
            const area=abs(e[1]*e[10]-e[2]*e[9]);
            if(k===0)f.first=toe.clone();
            else{
              const dx=x-f.x,weight=(area+f.area)/2;
              if(dx<0){
                drives++;
                f.back-=dx;
                f.drive-=weight*dx;
                paddle-=weight*dx;
                if(toe.y>e[13])flip++;
                if(toe.x>f.tipX+1e-7)wrong++;
              }else{
                f.forward+=dx;
                f.recovery+=weight*dx;
              }
              step=max(step,toe.distanceTo(f.last));
              // A loop can land on the same point yet reverse velocity there.
              if(k===1)f.startStep=toe.clone().sub(f.last);
              if(k===steps){
                closure=max(closure,toe.distanceTo(f.first));
                kink=max(kink,f.startStep.distanceTo(toe.clone().sub(f.last)));
              }
            }
            f.x=x;f.tipX=toe.x;f.area=area;f.last=toe.clone();
          }
          // Compare forward travel to the drive of the active paddle.
          const x=hull.position.x*cos(hull.rotation.y)-hull.position.z*sin(hull.rotation.y);
          lowX=min(lowX,x);highX=max(highX,x);
          if(k){
            cross+=paddle*(x-prior);
            push+=paddle*paddle;
            speed+=(x-prior)**2;
          }
          prior=x;
        }
        function verify(k,delta){
          if(!pose(k,delta).every((n,j)=>abs(n-samples[k][j])<1e-7))
            throw Error('Playback mismatch '+id+' frame '+k);
        }
        for(let k=steps;k>=0;k--){verify(k,-dt);verify(k,0);}
        for(let k=0;k<=steps;k++)verify(k,dt);
        results.push({id,drives,flip,wrong,high,deep,shallow,closure,kink,step,surge:highX-lowX,
          travel:min(...feet.map(f=>min(f.back,f.forward))),
          alignment:speed?cross/Math.sqrt(push*speed):0,
          drive:min(...feet.map(f=>f.drive/f.back)),recovery:max(...feet.map(f=>f.recovery/f.forward))});
        dispose(root);
      }
      return results;
    }""")
    browser.close()

for row in rows:
    print(row["id"], {k: round(v, 6) for k, v in row.items() if k != "id"})
assert len(rows) == 10
for r in rows:
    assert r["drives"] >= 358 and r["flip"] == r["wrong"] == 0, r
    assert r["travel"] > .17 and r["drive"] > .80 and r["recovery"] < .20, r
    assert r["high"] < -.09 and -.23 < r["deep"] <= r["shallow"] < -.17, r
    assert r["closure"] < 1e-6 and r["kink"] < .001 and r["step"] < .009, r
    assert .015 < r["surge"] < .035 and r["alignment"] > .30, r
