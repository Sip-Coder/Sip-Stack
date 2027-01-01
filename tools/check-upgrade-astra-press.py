"""Measure both hands against the moving press, including recovery and replay."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async () => {
      const T=await import('three');
      const frame=document.createElement('iframe');
      frame.hidden=true;
      frame.src='../astra/index.html#people';
      await new Promise(resolve=>{frame.onload=resolve; document.body.append(frame)});
      const pose=(t,arm,leg)=>frame.contentWindow.astraPose('press',2,t,true,null,arm,leg)[0].mesh.v;
      const vec=a=>new T.Vector3().fromArray(a);
      const hinge=vec([-13.05,1.17,7.51]), p=new T.Vector3(), radial=new T.Vector3();
      const feet={},last={},peak={'-1':0,1:0},strokes=[[],[]];
      let loadError=0,drift=0,slip=0,stretch=0,step=0,closest=Infinity,widest=0;
      const fps=50,frames=5.3*fps;
      let start,loaded;
      const contact=Math.round(1.92*fps);
      for(let i=0;i<=frames;i++){
        const arms=[],t=i/fps;
        let hip;
        const v=pose(t,(s,a,b,c,d)=>arms.push([s,vec(a),vec(b),vec(c),vec(d)]),
          (s,h,k,a,heel,toe)=>{
            hip=h[1];
            feet[s]??=[vec(heel),vec(toe)];
            slip=Math.max(slip,feet[s][0].distanceTo(vec(heel)),feet[s][1].distanceTo(vec(toe)));
          });
        if(!i)start=v;
        if(i===contact)loaded=v;
        // Average the distal steel ring and cap, independent of the grip
        // targets. The hub and bands on the cage are behind this plane.
        const bytes=new Uint8Array(v.buffer,v.byteOffset,v.byteLength),tip=new T.Vector3();
        let count=0;
        for(let k=0;k<v.length;k+=7)if(bytes[4*k+27]===22&&v[k+2]>7.85&&v[k+1]>1){
          tip.add(p.fromArray(v,k));count++;
        }
        tip.divideScalar(count);
        // Recover the moving wooden follower, excluding the basket wall.
        let plate=-Infinity;
        for(let k=0;k<v.length;k+=7){
          if(bytes[4*k+27]===4&&v[k+1]>.82&&v[k+1]<.89&&
             Math.hypot(v[k]+13.05,v[k+2]-7.34)<.24)plate=Math.max(plate,v[k+1]);
        }
        const travel=(1.17+.55*Math.sin(.582)-tip.y)/(.55*(Math.sin(.582)-Math.sin(-.174)));
        loadError=Math.max(loadError,Math.abs(.879-plate-.012*travel));
        const axis=tip.clone().sub(hinge),length=axis.length();
        if(!(arms.length===2 && arms[0][0]===-arms[1][0] && feet[-1] && feet[1] &&
             Number.isFinite(hip) && Math.abs(length-Math.hypot(.55,.08))<.0001))
          throw Error('Missing pose or changed lever length at '+t);
        axis.normalize();
        // A knee bend alone can lower the hips while the shoulders
        // retreat from the load. Measure the horizontal approach too.
        const shoulders=arms[0][1].clone().lerp(arms[1][1],.5);
        const setback=Math.hypot(shoulders.x-hinge.x,shoulders.z-hinge.z);
        strokes[t<2.65?0:1].push({height:tip.y,hip,setback});
        for(const [s,shoulder,elbow,wrist,grip] of arms){
          const fore=wrist.clone().sub(elbow),palm=grip.clone().sub(wrist);
          peak[s]=Math.max(peak[s],fore.angleTo(palm)*180/Math.PI);
          stretch=Math.max(stretch,Math.abs(shoulder.distanceTo(elbow)-.305),Math.abs(fore.length()-.279));
          if(last[s])step=Math.max(step,wrist.distanceTo(last[s].wrist),elbow.distanceTo(last[s].elbow));
          last[s]={wrist,elbow};
          const station=s<0?.54:.81,center=hinge.clone().lerp(tip,station);
          drift=Math.max(drift,center.distanceTo(grip));
          // Measure skin vertices against the tapered cylinder. Four
          // fingers sit in adjacent 17.8 mm bands, opposite the thumb.
          const back=palm.negate().projectOnPlane(axis).normalize();
          const side=new T.Vector3().crossVectors(axis,back).multiplyScalar(s);
          const gaps=Array(5).fill(Infinity);
          for(let k=0;k<v.length;k+=7){
            if(bytes[4*k+27]!==1)continue;
            p.fromArray(v,k).sub(center);
            const u=p.dot(axis);
            if(Math.abs(u)>.055)continue;
            radial.copy(p).addScaledVector(axis,-u);
            const gap=radial.length()-(.022+.002*(station+u/length));
            closest=Math.min(closest,gap);
            const angle=Math.atan2(radial.dot(side),radial.dot(back));
            const digit=angle<-.5?4:angle>.72&&Math.abs(u)<.0356?Math.round(s*u/.0178+1.5):-1;
            if(digit>=0)gaps[digit]=Math.min(gaps[digit],gap);
          }
          widest=Math.max(widest,...gaps);
        }
      }
      const drop=[],approach=[];
      for(const stroke of strokes){
        stroke.sort((a,b)=>a.height-b.height);
        const low=stroke[0],high=stroke.at(-1);
        if(high.height-low.height<.38)throw Error('Short press stroke');
        drop.push(high.hip-low.hip);
        approach.push(high.setback-low.setback);
      }
      const stats={poses:frames+1,peak,drop,approach,loadError,stretch,slip,drift,step,closest,widest};
      // A free-running bend previously pushed the outer wrist to 38°
      // and the first downstroke lowered the hips by only 16 mm.
      if(!(loadError<.0001 && Math.max(...Object.values(peak))<25 && Math.min(...drop)>.03 &&
           Math.min(...approach)>.015 && stretch<.0001 && slip<.0001 && drift<.0001 && step<.01 &&
           closest>-.0001 && widest<.0009))throw Error(JSON.stringify(stats));
      function same(a,b,label){
        const words=v=>new Uint32Array(v.buffer,v.byteOffset,v.length);
        const other=words(b);
        if(a.length!==b.length||!words(a).every((x,i)=>x===other[i]))throw Error(label);
      }
      same(start,pose(5.3),'Press changed at loop');
      same(loaded,pose(5.3+contact/fps),'Press changed on the second stroke cycle');
      same(loaded,pose(contact/fps),'Press changed after backward seek');
      return stats;
    }"""))
    browser.close()
