"""Test the actual posed hairline and beard edges on both campus editions."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
parser.add_argument("rows", type=int, nargs="*")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/")+"/people/")
    page.wait_for_selector("article")
    result = page.evaluate("""async requested=>{
      const {revision}=await import('../upgrades/revision.js');
      const {dispose,model}=await import('./models.js');
      const T=await import('three');
      const a=new T.Vector3(),b=a.clone(),c=a.clone(),target=a.clone();
      const ray=new T.Ray(),inverse=new T.Matrix4(),line=new T.Line3();
      // Recover the original connected surface runs from triangle strips.
      // Do not use the upgrade's groom labels or its deformation parameters.
      function topology(idx,locks){
        const runs=[];
        for(let j=0;j+6<idx.length;){
          const start=idx[j], w=Math.max(idx[j+1],idx[j+2])-start;
          if(w<=0)break;
          const wrap=idx[j+(w-1)*6]===start+w-1;
          const stride=(wrap?w:w-1)*6;
          if(stride<6)break;
          let r=2;
          j+=stride;
          while(j<idx.length&&idx[j]===start+w*(r-1)){r++;j+=stride}
          if(locks.getZ(start)>.5)runs.push({start,w,r});
        }
        return runs;
      }
      const rows=requested.length?requested:Array.from({length:210},(_,i)=>i<105?27+i:63+i);
      let beards=0,whiskers=0,temples=0,inset=1,gap=0,travel=0,replay=0,budget=0,sections=0;
      const examples=[];
      for(const i of rows){
        const actor=await revision(cast[i],new AbortController().signal);
        const frame=actor.getObjectByName('Ear folds');
        const hair=frame.parent.getObjectByName('Swept fibres');
        const {position:p,locks}=frame.parent.geometry.attributes;
        const idx=frame.parent.geometry.index.array;
        const q=hair.geometry.attributes.position;
        budget=Math.max(budget,q.count);
        const patches=topology(idx,locks);
        const cap=patches.find(s=>s.w===36&&s.r===19);
        if(!cap)throw Error('Scalp '+i);
        const beard=patches.find(s=>s.w===49&&s.r===15);
        inverse.copy(frame.matrix).invert();
        const panel=patches.find(s=>s.w===22&&s.r===7);
        const curls=patches.filter(s=>s.w===4&&s.r===12&&s.start>cap.start&&(!panel||s.start<panel.start)&&
          a.fromBufferAttribute(p,s.start).applyMatrix4(inverse).z>.01);
        if(curls.length!==0&&curls.length!==2)throw Error('Curls '+i+' '+curls.length);
        if(beard)beards++;
        if(patches.some(s=>s.w===8&&s.r===14))whiskers++;
        if(curls.length)temples++;
        const point=(v,j)=>v.fromBufferAttribute(p,j).applyMatrix4(inverse);
        const band=j=>point(a,j).add(point(b,j+1)).add(point(b,j+2)).add(point(b,j+3)).multiplyScalar(.25);
        const rest=[];
        let bottom=1,pin=0,drift=0,initial;
        const times=[0,.6,1.32,2.43,4.19,0];
        for(const [f,t] of times.entries()) {
          actor.userData.animate(t);
          inverse.copy(frame.matrix).invert();
          if(!f)initial=q.array.slice();
          if(!q.array.every(Number.isFinite))throw Error('Fibre '+i);
          if(f===times.length-1)for(let j=0;j<initial.length;j++)replay=Math.max(replay,Math.abs(initial[j]-q.array[j]));
          // Lower ring should close *inside* the skin, even as a speaking
          // jaw moves. Cast in both directions along the local up axis.
          if(beard) {
            for(let k=0;k<beard.w;k++) {
              point(ray.origin,beard.start+k);
              const r=ray.origin;
              let high=1,low=1;
              for(let j=0;j<72*60*6;j+=3){
                point(a,idx[j]);point(b,idx[j+1]);point(c,idx[j+2]);
                if((a.x-r.x)*(b.x-r.x)>0&&(a.x-r.x)*(c.x-r.x)>0)continue;
                if((a.z-r.z)*(b.z-r.z)>0&&(a.z-r.z)*(c.z-r.z)>0)continue;
                ray.direction.set(0,-1,0);
                if(ray.intersectTriangle(a,b,c,false,target))low=Math.min(low,r.y-target.y);
                ray.direction.y=1;
                if(ray.intersectTriangle(a,b,c,false,target))high=Math.min(high,target.y-r.y);
              }
              if(high===1||low===1)throw Error('Open hem '+i+' '+k+' '+t);
              bottom=Math.min(bottom,low);
              sections++;
            }
          }
          for(const [k,curl] of curls.entries()){
            const midpoint=band(curl.start).clone();
            let nearest=1;
            for(let j=0;j<cap.w;j++){
              point(line.start,cap.start+j);
              point(line.end,cap.start+(j+1)%cap.w);
              line.closestPointToPoint(midpoint,true,c);
              nearest=Math.min(nearest,c.distanceTo(midpoint));
            }
            pin=Math.max(pin,nearest);
            const tip=band(curl.start+44);
            if(!f)rest.push(tip.clone());
            drift=Math.max(drift,tip.distanceTo(rest[k]));
          }
        }
        gap=Math.max(gap,pin);
        inset=Math.min(inset,bottom);
        travel=Math.max(travel,drift);
        if([112,33,42,204,70,180].includes(i))examples.push({i,pin,drift,bottom});
        dispose(actor);
      }
      return {beards,whiskers,temples,sections,inset,gap,travel,replay,budget,examples};
    }""", args.rows)
    browser.close()
    print(result)
    assert result["gap"] < .0001
    assert result["inset"] > .0005
    assert result["replay"] < .000002
    assert result["budget"] < 28000
    if not args.rows:
        assert result["beards"] == 44 and result["whiskers"] == 62
        assert result["temples"] == 74
        assert .001 < result["travel"] < .006
