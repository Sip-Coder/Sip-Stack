"""Check the Upgrade II barrel sampler against its glass, crank and 5.3 s loop."""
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
      const pose=(t,observe)=>frame.contentWindow.astraPose('sampler',4,t,true,null,observe)[0].mesh.v;
      const vec=a=>new T.Vector3().fromArray(a),p=new T.Vector3();
      const fps=50,period=5.3,frames=fps*period;
      const start={},previous={},seam={},peak={},contact={};
      let rateError=0,outletError=0,surfaceError=0,lastTurn=0;
      let stretch=0,step=0,fill=0,first,opening,inspect;
      for(let i=0;i<=frames;i++){
        const arms=[],t=i/fps;
        const v=pose(t,(s,a,b,c,d,valve)=>arms.push({s,shoulder:vec(a),elbow:vec(b),
          wrist:vec(c),hand:vec(d),valve}));
        if(i===0)first=v;
        if(i===.9*fps)opening=v;
        if(i===3*fps)inspect=v;
        // Recover the wood knob and narrow crystal stem from the emitted
        // vertices independently of the targets used to solve the arms.
        const bytes=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);
        const stream=new T.Box3();
        const knob=new T.Box3(),stem=new T.Box3();
        for(let k=0;k<v.length;k+=7){
          const material=bytes[4*k+27],y=v[k+1];
          if(material===12&&y>.969&&y<1.112){
            const r=Math.hypot(v[k],v[k+2]-5.6);
            if(r>.00001&&r<.005)stream.expandByPoint(p.fromArray(v,k));
          }
          if(material===4&&y>1.35&&y<1.46&&v[k]>-.02&&v[k+2]>5.35&&v[k+2]<5.51)
            knob.expandByPoint(p.fromArray(v,k));
          if(material===21&&y>.874&&y<.964)stem.expandByPoint(p.fromArray(v,k));
        }
        if(!(arms.length===2&&arms[0].s===-arms[1].s&&
             Math.abs(knob.max.y-knob.min.y-.097)<.0001&&
             Math.abs(stem.max.y-stem.min.y-.085*1.03)<.0001))throw Error('Missing arm or prop at '+t);
        const valve=arms[0].valve;
        // The wine resets for a fresh sample only at the cycle boundary.
        if(i<frames&&valve.fill<fill || i===frames&&valve.fill!==0 ||
           t>=1.45&&t<=3.34&&valve.turn<.499 || t>=4.3&&i<frames&&valve.fill<.999)
          throw Error('Valve timing changed at '+t);
        // The two 0.95 s ramps together deliver one ramp of full flow.
        if(i<frames)rateError=Math.max(rateError,
          Math.abs((valve.fill-fill)*fps*2.85-(lastTurn+valve.turn)));
        if(valve.turn>.001){
          outletError=Math.max(outletError,Math.abs(stream.max.y-1.11));
          const level=.859+1.03*(valve.fill>.001?.113+.054*valve.fill+.00086:.107);
          surfaceError=Math.max(surfaceError,Math.abs(stream.min.y-level));
        }
        lastTurn=valve.turn;
        fill=valve.fill;
        for(const {s,shoulder,elbow,wrist,hand} of arms){
          const name=s>0?'knob':'stem';
          const tool=(s>0?knob:stem).getCenter(new T.Vector3());
          // The knob runs 49 mm below and 48 mm above its grip point.
          // The other hand can hold anywhere along the narrow stem.
          if(s>0)tool.y+=.0005;
          else tool.y=T.MathUtils.clamp(hand.y,stem.min.y,stem.max.y);
          contact[name]=Math.max(contact[name]??0,hand.distanceTo(tool));
          peak[name]=Math.max(peak[name]??0,shoulder.distanceTo(wrist)/(.316+.282));
          stretch=Math.max(stretch,Math.abs(shoulder.distanceTo(elbow)-.316),
            Math.abs(elbow.distanceTo(wrist)-.282));
          const joints=[elbow,wrist];
          if(i===0)start[name]=joints;
          else for(const [j,q] of joints.entries())step=Math.max(step,q.distanceTo(previous[name][j]));
          if(i===frames)seam[name]=joints.map((q,j)=>q.distanceTo(start[name][j]));
          previous[name]=joints;
        }
      }
      const stats={poses:frames+1,rateError,outletError,surfaceError,peak,contact,stretch,step,seam};
      // Before the fix the stem-side elbow jumped 23.5 mm on replay.
      if(!(rateError<.001 && outletError<.00001 && surfaceError<.00001 &&
           Math.max(contact.stem,contact.knob)<.0001 && stretch<.0001 &&
           Math.max(peak.stem,peak.knob)<.96 && step<.01 &&
           Math.max(...seam.stem,...seam.knob)<.0001))throw Error(JSON.stringify(stats));
      function same(a,b){
        const words=v=>new Uint32Array(v.buffer,v.byteOffset,v.length);
        const other=words(b);
        return a.length===b.length && words(a).every((x,i)=>x===other[i]);
      }
      if(!same(first,pose(period)))throw Error('Sampler changed at loop boundary');
      if(!same(opening,pose(period+.9)))throw Error('Crank changed on second opening');
      if(!same(inspect,pose(period+3)))throw Error('Inspection changed on second cycle');
      if(!same(inspect,pose(3)))throw Error('Sampler changed after backward seek');
      return stats;
    }"""))
    browser.close()
