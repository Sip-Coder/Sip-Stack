"""Long sessions, reverse seeks and idle timing on the campus studio tracks."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="no-preference")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    report = page.evaluate("""async()=>{
      const life=await import('../upgrades/campus-life.js');
      const {identity}=await import('../campus/identity.js');
      const roster=await (await fetch('campus-data/roster.json')).json();
      const {hash01,drift,saccade,followGaze,authoredBlink,blinkAmount,breath,weightShift}=life;
      const {max,min,abs,hypot}=Math;
      const check=(ok,label)=>{if(!ok)throw Error(label)};
      // Match the initial random schedule and an uninterrupted spring.
      // The reference advances once per sample and has no cache.
      let error=0, ticks=0, closures=0, extra=0, seam=0;
      const deadline=performance.now()+60000;
      for(const [id,member] of roster.entries()){
        const {blink}=identity(member.identity);
        const salt=id*13+5;
        let next=0,n=0,x=0,y=0,px=0,py=0,start=0,duration=0;
        let yaw=0,pitch=0,vy=0,vp=0,dt=1/60,w=5.4;
        const seconds=[0,6,12,13].includes(id)?300:12;
        for(let frame=1;frame<=seconds*60;frame++){
          if(frame%60===0)check(performance.now()<deadline,'Campus motion replay exceeded one minute');
          const t=frame*dt;
          if(t>next) {
            n++; px=x; py=y;
            x=(hash01(n,salt)*2-1)*.046;
            y=(hash01(n,salt+3)*2-1)*.046*.42;
            duration=.032+.05*min(1,hypot(x-px,y-py)/.046);
            start=next;
            next+=.38+1.9*hash01(n,salt+11);
          }
          const u=min(1,(t-start)/duration), k=u*u*(3-2*u);
          const gx=px+(x-px)*k+.0045*drift(t*3.1,2+id);
          const gy=py+(y-py)*k+.0032*drift(t*2.7,4+id);
          vy+=(w*w*((abs(gx)>.012?.42*gx:0)-yaw)-2*w*vy)*dt; yaw+=vy*dt;
          vp+=(w*w*(.28*gy-pitch)-2*w*vp)*dt; pitch+=vp*dt;
          const gaze=saccade(t,id), head=followGaze(t,id);
          error=max(error,abs(gx-gaze.x),abs(gy-gaze.y),
            abs(yaw+.008*drift(t*.6,12+id)-head.yaw),
            abs(pitch+.005*drift(t*.5,15+id)-head.pitch));
          const shut=blinkAmount(t,id,blink), authored=authoredBlink(t,id,blink);
          check(shut>=authored && shut<=1,'Lost a scripted blink '+id);
          if(authored===1)closures++;
          if(!authored&&shut===1)extra++;
          ticks++;
        }
        // Neither a round-off error in the repeat count nor an omitted
        // last target can leave the eyes on a different point at a join.
        let period=0;
        for(let i=1;i<=320;i++)period+=.38+1.9*hash01(i,salt+11);
        for(const multiple of [1,3,60]){
          const t=multiple*period;
          const a=saccade(t-1e-7,id), b=saccade(t,id), c=saccade(t+1e-7,id);
          seam=max(seam,hypot(b.x-a.x,b.y-a.y),hypot(c.x-b.x,c.y-b.y));
        }
      }
      check(seam<1e-7,'Gaze jumped at an interval boundary '+seam);
      check(roster.length===105&&closures>300&&extra>100&&error<1e-11,
        JSON.stringify({closures,extra,error}));
      // Different paths to the same instant must give identical values.
      const sample=(t,id)=>[followGaze(t,id),saccade(t,id),blinkAmount(t,id),breath(t,id),weightShift(t,id)];
      const seeks=[0,1,12.85,59.99,180,301.2,3600,7000,86400];
      for(const id of [0,6,12,13,104]){
        const forward=seeks.map(t=>JSON.stringify(sample(t,id)));
        for(let i=seeks.length-1;i>=0;i--)
          check(forward[i]===JSON.stringify(sample(seeks[i],id)),'Reverse seek '+seeks[i]);
      }
      // At long session times, each inhalation should still take a few
      // seconds. Check successive rising midpoints at 60 Hz.
      let shortest=Infinity,longest=0,intervals=0;
      for(const id of [0,6,12,13,104])for(const start of [0,180,3600,86400]){
        let last,previous=breath(start,id);
        for(let i=1;i<=3600;i++){
          const current=breath(start+i/60,id);
          if(current>=.5&&previous<.5) {
            if(last) {
              shortest=min(shortest,(i-last)/60); longest=max(longest,(i-last)/60);
              intervals++;
            }
            last=i;
          }
          previous=current;
        }
      }
      check(intervals>200&&shortest>=3.92&&longest<=5.20,JSON.stringify({shortest,longest}));
      // Measure cold blocks as well as adjacent frames. Use a median
      // across samples to avoid a single browser GC or process preemption.
      function cost(start) {
        const values=[];
        for(let i=0;i<21;i++){
          const t=performance.now();
          for(let j=0;j<8;j++)sample(start+i+j/60,6);
          values.push(performance.now()-t);
        }
        return values.sort((a,b)=>a-b)[10];
      }
      const ms=[cost(8),cost(180),cost(3600),cost(86400)];
      check(max(...ms)<max(4,6*ms[0]),'Head replay cost '+JSON.stringify(ms));
      window.motionSample=()=>sample(8.31,6);
      return {ticks,error,closures,extra,seam,shortest,longest,intervals,ms,full:motionSample()};
    }""")
    page.emulate_media(reduced_motion="reduce")
    reduced = page.evaluate("motionSample()")
    page.emulate_media(reduced_motion="no-preference")
    full = report.pop("full")
    assert page.evaluate("motionSample()") == full
    assert reduced[2] == full[2]
    for a, b in [(reduced[1]["x"], full[1]["x"]), (reduced[1]["y"], full[1]["y"]),
                 (reduced[3], full[3]), (reduced[4], full[4])]:
        assert abs(a - .18 * b) < 1e-12
    assert abs(reduced[0]["yaw"]) < .003
    print(report)
    browser.close()
