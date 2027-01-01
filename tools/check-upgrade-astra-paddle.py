"""Measure the fermentation worker against the actual wooden paddle and vat."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    page = browser.new_page()
    page.goto(args.url.rstrip('/')+'/people/')
    print(page.evaluate("""async()=>{
      const T=await import('three'),vec=a=>new T.Vector3().fromArray(a);
      const frame=document.createElement('iframe');
      frame.hidden=true;
      frame.src='../astra/index.html#people';
      await new Promise(resolve=>{frame.onload=resolve; document.body.append(frame)});
      const pose=(t,arm,leg)=>frame.contentWindow.astraPose('stir',3,t,true,null,arm,leg)[0].mesh.v;
      const feet={},last={},first={},p=new T.Vector3();
      let lowerAngle=0,upperAngle=0,stretch=0,slip=0,gap=0,step=0,seam=0,wall=1,depth=1,deep=0,loaded,start;
      let deepest=0,widest=-Infinity;
      const speeds=[],fps=40;
      let previous;
      for(let i=0;i<=212;i++){
        const hands={};
        const v=pose(i/fps,(s,a,b,c,d)=>{
          const elbow=vec(b),wrist=vec(c);
          stretch=Math.max(stretch,Math.abs(vec(a).distanceTo(elbow)-.305),Math.abs(elbow.distanceTo(wrist)-.279));
          hands[s]=vec(d);
          const bend=wrist.clone().sub(elbow).angleTo(vec(d).sub(wrist))*180/Math.PI;
          if(s>0)lowerAngle=Math.max(lowerAngle,bend);
          else upperAngle=Math.max(upperAngle,bend);
          for(const [key,joint] of [['e'+s,elbow],['w'+s,wrist]]){
            if(i)step=Math.max(step,last[key].distanceTo(joint));
            else first[key]=joint;
            if(i===212)seam=Math.max(seam,first[key].distanceTo(joint));
            last[key]=joint;
          }
        },(s,h,k,a,heel,toe)=>{
          feet[s]??=[vec(heel),vec(toe)];
          slip=Math.max(slip,feet[s][0].distanceTo(vec(heel)),feet[s][1].distanceTo(vec(toe)));
        });
        if(!i)start=v;
        if(i===106)loaded=v;
        const bytes=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);
        let shaft,low=Infinity;
        for(let k=0;k<v.length;k+=7){
          const j=4*k+24;
          if(bytes[j+3]!==4)continue;
          const rgb=bytes[j]*65536+bytes[j+1]*256+bytes[j+2];
          if(rgb!==0xc38c50&&rgb!==0xe4b97b&&rgb!==0x935333)continue;
          // First ash tube starts with one quad followed by two cap centres.
          if(!shaft&&rgb===0xc38c50)shaft=new T.Line3(p.clone().fromArray(v,k+42),p.clone().fromArray(v,k+63));
          p.fromArray(v,k);
          low=Math.min(low,p.y);
          if(p.y<1.07)wall=Math.min(wall,.67*Math.cos(Math.PI/32)-.012-Math.hypot(p.x+.45,p.z-4.35));
        }
        if(!shaft||Math.abs(shaft.distance()-.657)>.00001||!feet[-1]||!feet[1])throw Error('Missing shaft or stance');
        const at=d=>shaft.at((d+.087)/.657,new T.Vector3());
        gap=Math.max(gap,at(0).distanceTo(hands[-1]),at(.202).distanceTo(hands[1]));
        // Compare skin vertices within each palm width to the tapered ash shaft.
        const axis=shaft.delta(new T.Vector3()).normalize(),nearest=[Infinity,Infinity];
        for(let k=0;k<v.length;k+=7){
          if(bytes[4*k+27]!==1)continue;
          p.fromArray(v,k).sub(shaft.start);
          const u=p.dot(axis),index=u>.188?1:0;
          if(Math.abs(u-.087-index*.202)>.049)continue;
          const distance=p.addScaledVector(axis,-u).length()-(.019-.002*u/.657);
          nearest[index]=Math.min(nearest[index],distance);
        }
        deepest=Math.max(deepest,-nearest[0],-nearest[1]);
        widest=Math.max(widest,...nearest);
        const toe=at(1.158),immersion=1.035-low;
        depth=Math.min(depth,immersion);deep=Math.max(deep,immersion);
        if(previous)speeds.push(toe.distanceTo(previous)*fps);
        previous=toe;
      }
      const stats={lowerAngle,upperAngle,deepest,widest,stretch,slip,gap,wall,depth,deep,step,seam,minSpeed:Math.min(...speeds),peakSpeed:Math.max(...speeds)};
      if(!(upperAngle<35&&lowerAngle<20&&deepest<.001&&widest<.001&&stretch<.0001&&slip<.0001&&gap<.0001&&wall>.025&&depth>.045&&deep-depth>.06&&
          step<.02&&seam<.0001&&stats.minSpeed>.02&&stats.peakSpeed<1))throw Error(JSON.stringify(stats));
      for(const [t,expected] of [[5.3,start],[2.65,loaded],[0,start]]){
        const actual=pose(t),words=v=>new Uint32Array(v.buffer,v.byteOffset,v.length),other=words(actual);
        if(actual.length!==expected.length||!words(expected).every((x,k)=>x===other[k]))throw Error('Replay changed '+t);
      }
      return stats;
    }"""))
    browser.close()
