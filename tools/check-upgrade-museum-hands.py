"""Verify the visible ISG hands through a stride, stop, rest and replay."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Root URL serving docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    result = page.evaluate("""async ()=>{
      const T=await import('three');
      const {tourModel}=await import('./tour-live.js');
      const {dispose}=await import('./models.js');
      const {museumStudy}=await import('../upgrades/museum.js');
      const vec=()=>new T.Vector3();
      const rows=cast.filter(r=>r.tab==='ISG');
      const a=vec(),b=vec(),c=vec(),n=vec();
      let hands=0,guides=0,poses=0,plates=0,triangles=0;
      let minFacing=1,maxStretch=0,wristMargin=1,fingerMotion=100,thumbMotion=100;
      for(const row of rows){
        const actor=await tourModel(row,new AbortController().signal,true);
        const spec=actor.userData.wardrobe;
        museumStudy(actor);
        const {walk,pause}=spec.studioTiming;
        const {position,normal,stitch}=actor.geometry.attributes,index=actor.geometry.index.array;
        const check=(v,m)=>{if(!v)throw Error(row.name+' '+m)};
        const pose=spec.studioPose;
        let groups;
        spec.studioPose=(m,...args)=>{groups=m.groups;return pose(m,...args)};
        actor.userData.animate(0);
        function center(i,count=8) {
          const v=vec();
          for(let j=0;j<count;j++)v.add(a.fromBufferAttribute(position,i+j));
          return v.divideScalar(count);
        }
        const tests=[];
        for(const g of groups.filter(g=>g.name.startsWith('Hand '))) {
          const total=(g.to-g.from)/3,adj=new Map(),edges=new Set(),faces=[],nails=new Set();
          for(let k=g.start;k<g.end;k+=3){
            const ids=[index[k],index[k+1],index[k+2]];
            if(ids.every(i=>i===g.vert))continue;
            faces.push(ids);
            for(let j=0;j<3;j++){
              const u=ids[j],v=ids[(j+1)%3],key=(u-g.vert)*total+v-g.vert;
              check(u>=g.vert&&u<g.to/3&&u!==v&&!edges.has(key),'invalid edge');
              edges.add(key);
              if(!adj.has(u))adj.set(u,[]);
              adj.get(u).push(v);
              if(stitch.getY(u)>14800&&stitch.getW(u)<-20400)nails.add(u);
            }
          }
          let count=0;
          while(nails.size) {
            const stack=[nails.values().next().value];
            count++;
            while(stack.length) {
              const v=stack.pop();
              if(nails.delete(v))stack.push(...adj.get(v));
            }
          }
          check(count===5,'nail count '+count);
          plates+=count;
          if(g.held){guides++;continue;}
          hands++;
          const used=new Set([g.vert]);
          let boundary=0;
          for(const u of used)for(const v of adj.get(u)){
            used.add(v);
            if(!edges.has((v-g.vert)*total+u-g.vert))boundary++;
          }
          check(used.size===adj.size&&boundary===20&&
            used.size-(edges.size+boundary)/2+faces.length===1,'detached digit or open web');
          const fore=groups.find(f=>f.name.startsWith('Forearm ')&&f.side===g.side);
          const ray=new T.Ray(),hit=vec();
          const travel=[0,0,0,0,0],initial=[],lengths=[];
          const saved=position.array.slice(g.from,g.to);
          tests.push(t=>{
            if(t===-1){
              check(saved.every((x,i)=>x===position.array[g.from+i]),'drift on seek');
              fingerMotion=Math.min(fingerMotion,...travel.slice(0,4));
              thumbMotion=Math.min(thumbMotion,travel[4]);
              return;
            }
            poses++;
            for(const [i,j,k] of faces) {
              c.fromBufferAttribute(position,i);
              a.fromBufferAttribute(position,j).sub(c).cross(b.fromBufferAttribute(position,k).sub(c)).normalize();
              n.fromBufferAttribute(normal,i).add(b.fromBufferAttribute(normal,j)).add(c.fromBufferAttribute(normal,k));
              const facing=a.dot(n.normalize());
              check(facing>0,'reversed face '+[i-g.vert,j-g.vert,k-g.vert,t]);
              minFacing=Math.min(minFacing,facing);
            }
            triangles+=faces.length;
            // The open rim nests inside the tapered forearm below the cuff.
            const top=center(fore.vert,10),axis=center(fore.to/3-10,10).sub(top);
            const len=axis.length();
            axis.normalize();
            for(let i=0;i<10;i++){
              const point=vec().fromBufferAttribute(position,g.vert+i);
              const length=point.clone().sub(top).dot(axis);
              check(length>0&&length<len,'wrist detached');
              const center=top.clone().addScaledVector(axis,length);
              ray.set(center,point.clone().sub(center).normalize());
              let radius=Infinity;
              for(let k=fore.start;k<fore.end;k+=3){
                a.fromBufferAttribute(position,index[k]);
                b.fromBufferAttribute(position,index[k+1]);
                c.fromBufferAttribute(position,index[k+2]);
                if(ray.intersectTriangle(a,b,c,false,hit))radius=Math.min(radius,hit.distanceTo(center));
              }
              check(Number.isFinite(radius),'open wrist');
              wristMargin=Math.min(wristMargin,radius-point.distanceTo(center));
            }
            const wrist=center(g.vert+22,20);
            const x=vec().fromBufferAttribute(position,g.vert+32).sub(vec().fromBufferAttribute(position,g.vert+22)).normalize();
            const z=x.clone().cross(center(g.vert+62,20).sub(wrist)).normalize(),y=z.clone().cross(x);
            for(let f=0;f<5;f++){
              const base=g.vert+209+96*f;
              const joints=[1,3,6,f===4?10:11].map(k=>center(base+8*k));
              for(let j=1;j<4;j++){
                const d=joints[j].distanceTo(joints[j-1]),slot=3*f+j;
                lengths[slot]??=d;
                maxStretch=Math.max(maxStretch,1000*Math.abs(lengths[slot]-d));
              }
              const p=joints[3].sub(wrist);
              const local=new T.Vector3(p.dot(x),p.dot(y),p.dot(z));
              initial[f]??=local;
              travel[f]=Math.max(travel[f],1000*local.distanceTo(initial[f]));
            }
          });
        }
        for(let j=0;j<28;j++){
          const t=j<18?walk*j/18:walk+pause*(j-18)/10;
          actor.userData.animate(t);
          for(const checkHand of tests)checkHand(t);
        }
        actor.userData.animate(0);
        for(const checkHand of tests)checkHand(-1);
        dispose(actor);
      }
      return {hands,guides,poses,plates,triangles,minFacing,maxStretch,wristMargin:wristMargin*1000,fingerMotion,thumbMotion};
    }""")
    print(result)
    assert result["hands"] == 60 and result["guides"] == 12 and result["plates"] == 360
    assert result["poses"] == 1680 and result["triangles"] == 8467200
    assert result["minFacing"] > 0 and result["wristMargin"] > 1
    assert result["maxStretch"] < .4
    assert result["fingerMotion"] > 2 and result["thumbMotion"] > 2
    browser.close()
