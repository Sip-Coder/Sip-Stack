"""Exercise the actual estate builder. Compare both limbs across each work cycle."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Base URL of the served docs directory')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    for line in page.evaluate("""async () => {
      const frame=document.createElement('iframe');
      frame.hidden=true;
      frame.src='../astra/index.html#people';
      await new Promise(resolve=>{ frame.onload=resolve; document.body.append(frame); });
      const pose=frame.contentWindow.astraPose;
      const summary=[];
      const sub=(a,b)=>a.map((x,i)=>x-b[i]);
      const length=v=>Math.hypot(...v);
      function angle(a,b) {
        const dot=a.reduce((s,x,i)=>s+x*b[i],0);
        return Math.acos(Math.max(-1,Math.min(1,dot/length(a)/length(b))))*180/Math.PI;
      }
      const fps=24;
      for(const [name,station] of [['picker',1],['carrier',1],['press',2],['near',1],['far',1],
          ['pour',5],['walk',3],['stir',3],['walk',4],['sampler',4]]) {
        const last={};
        let peak=0,drift=0,step=0,count=0;
        const steady=['pour','press','stir'].includes(name);
        let gap=Infinity,incline=0,fill=0,time=0;
        function observe(s,shoulder,elbow,wrist,grip,valve) {
          count++;
          const upper=sub(elbow,shoulder),fore=sub(wrist,elbow),palm=sub(grip,wrist);
          const held=steady && (name!=='pour' || s<0);
          drift=Math.max(drift,Math.abs(length(upper)-(held?.305:.316)),Math.abs(length(fore)-(held?.279:.282)));
          if (valve && s>0) {
            // Approximate the tapered forearm by sections. At each one
            // measure the closest point of the horizontal crank segment.
            const {hub,handle}=valve;
            const shaft=[handle[0],0,handle[2]-5.49];
            const project=v=>v.reduce((a,x,i)=>a+x*shaft[i],0)/length(shaft)**2;
            for(let j=0;j<=40;j++) {
              const u=j/40;
              const r=sub(elbow.map((x,i)=>x+fore[i]*u),[0,hub,5.49]);
              const t=Math.min(1,Math.max(0,project(r)));
              gap=Math.min(gap,length(r.map((x,i)=>x-t*shaft[i]))-(.055-u*.026)-.018);
            }
            incline=Math.max(incline,Math.abs(angle(fore,[0,1,0])-90));
            if(length(sub(grip,handle))>.0001 || time<5.3 && valve.fill<fill) throw Error('Detached grip or reverse flow');
            fill=valve.fill;
          }
          // This measures the centre line to the seized object. Free hands
          // have no external grip, so do not count them as zero-degree grips.
          if (held) {
            peak=Math.max(peak,angle(fore,palm));
            if (last[s]) step=Math.max(step,angle(last[s],palm));
            last[s]=palm;
          }
        }
        // Test the moving ankle centre and both loaded edges of the sole.
        // Keep the stance measure separate from recovery of the trailing leg.
        const knees=[],rests={},thighs={};
        let legs=0,slip=0,driftLeg=0,recovery=0,unsupported=0,ground=0,air=0;
        const walking=['carrier','near','far','walk'].includes(name);
        function inspect(s,hip,knee,ankle,heel,toe,floor,walk) {
          legs++;
          const femur=sub(knee,hip),shin=sub(ankle,knee);
          thighs[s]??=length(femur);
          driftLeg=Math.max(driftLeg,Math.abs(length(femur)-thighs[s]),
             Math.abs(length(shin)-.425),Math.abs(length(sub(heel,toe))-.264));
          const gap=Math.min(heel[1],toe[1])-floor;
          ground=Math.max(ground,-gap);
          air=Math.min(air,gap);
          if (gap<1e-6) knees.push(angle(femur,shin));
          if (walk>.6) recovery=Math.max(recovery,gap);
          if(!walking) {
            rests[s]??=[heel,toe];
            slip=Math.max(slip,length(sub(heel,rests[s][0])),length(sub(toe,rests[s][1])));
          }
        }
        const frames=Math.ceil(5.5*fps);
        for(let i=0;i<frames;i++) {
          air=Infinity;
          time=i/fps;
          pose(name,station,time,true,null,observe,inspect);
          unsupported=Math.max(unsupported,air);
        }
        knees.sort((a,b)=>a-b);
        const median=knees[Math.floor(knees.length/2)];
        const limit={sampler:34,press:41,pour:29,stir:34,picker:69,carrier:25}[name] ?? 22;
        const line=name+' '+station+' · '+count+' arms, max length error '+(drift*1000).toFixed(3)+' mm'+
          (steady?', grip angle '+peak.toFixed(1)+'°, max direction step '+step.toFixed(1)+'°':'')+
          ', planted knee '+median.toFixed(1)+'° median, leg and sole error '+(1000*driftLeg).toFixed(3)+' mm';
        if (!(legs===frames*2 && driftLeg<.0001 && slip<.0001 && ground<.0001 && unsupported<.0001 &&
            median<limit && knees[0]>6 && (!walking || recovery>.03))) {
          throw Error(line+' '+JSON.stringify({legs,slip,ground,unsupported,recovery,min:knees[0]}));
        }
        if (!(count===2*frames && drift<.0001 && peak<45 && step<24)) throw Error(line);
        if(name==='sampler') {
          if(!(Number.isFinite(gap)&&gap>.012&&incline<25)) throw Error('Crank clearance '+gap+' angle '+incline);
          summary.push('Approximate crank clearance '+(1000*gap).toFixed(1)+' mm, forearm elevation '+incline.toFixed(1)+'°');
        }
        summary.push(line);
      }
      frame.remove();
      return summary;
    }"""):
        print(line)
    browser.close()
