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
      // Weld the triangle soup at 0.01 mm, then follow the cloth from
      // one knee to the other. The waistband and cuffs can be open.
      // An open thigh or two separate leg tubes must fail this test.
      function continuousTrousers(name,room,t) {
        const hips=[],knees=[];
        const [{mesh:{v}}]=pose(name,room,t,true,null,null,(s,hip,knee)=>{hips.push(hip);knees.push(knee)});
        const bytes=new Uint8Array(v.buffer,v.byteOffset,v.length*4);
        const at=k=>[v[k],v[k+1],v[k+2]];
        const nodes=new Map(),links=new Map(),point=new Map();
        function vertex(k){
          const key=at(k).map(x=>Math.round(x*1e5)).join(',');
          if(!nodes.has(key)){point.set(key,at(k));nodes.set(key,new Set())}
          return key;
        }
        for(let i=0;i<v.length;i+=21) {
          if(bytes[4*i+27]!==2)continue; // trousers and other woven panels
          const triangle=[vertex(i),vertex(i+7),vertex(i+14)];
          for(let j=0;j<3;j++) {
            const a=triangle[j],b=triangle[(j+1)%3];
            nodes.get(a).add(b);nodes.get(b).add(a);
            const key=a<b?a+' '+b:b+' '+a;
            links.set(key,(links.get(key)||0)+1);
          }
        }
        const d=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
        while(nodes.size) {
          const component=new Set([nodes.keys().next().value]),edge=new Set();
          for(let a of component) {
            for(let b of nodes.get(a)) {
              component.add(b);
              if(links.get(a<b?a+' '+b:b+' '+a)===1)edge.add(a)
            }
            nodes.delete(a)
          }
          if(component.size<72)continue;
          const ends=Array.from(edge,p=>point.get(p));
          if(knees.every(k=>ends.some(p=>d(k,p)<.085))
             &&hips.every(h=>ends.some(p=>d(h,p)<.176))
             &&ends.every(p=>knees.some(k=>d(p,k)<.085)||hips.some(h=>d(p,h)<.176)))return true;
        }
        return false;
      }
      const sub=(a,b)=>a.map((x,i)=>x-b[i]);
      const length=v=>Math.hypot(...v);
      function angle(a,b) {
        const dot=a.reduce((s,x,i)=>s+x*b[i],0);
        return Math.acos(Math.max(-1,Math.min(1,dot/length(a)/length(b))))*180/Math.PI;
      }
      const fps=24;
      for(const [name,station] of [['picker',1],['carrier',1],['press',2],['near',1],['far',1],
          ['pour',5],['walk',3],['stir',3],['walk',4],['sampler',4]]) {
        for(const t of [.16,.57,1.18,1.56,1.84,2.12,2.48,2.64,2.72,3.19,3.84,4.75,5.25]) {
          if(!continuousTrousers(name,station,t))throw Error(name+' open trouser seam at '+t);
        }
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
