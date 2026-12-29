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
        function observe(s,shoulder,elbow,wrist,grip) {
          count++;
          const upper=sub(elbow,shoulder),fore=sub(wrist,elbow),palm=sub(grip,wrist);
          const held=steady && (name!=='pour' || s<0);
          drift=Math.max(drift,Math.abs(length(upper)-(held?.305:.316)),Math.abs(length(fore)-(held?.279:.282)));
          // This measures the centre line to the seized object. Free hands
          // have no external grip, so do not count them as zero-degree grips.
          if (held) {
            peak=Math.max(peak,angle(fore,palm));
            if (last[s]) step=Math.max(step,angle(last[s],palm));
            last[s]=palm;
          }
        }
        const frames=Math.ceil(5.5*fps);
        for(let i=0;i<frames;i++) pose(name,station,i/fps,true,null,observe);
        const line=name+' '+station+' · '+count+' arms, max length error '+(drift*1000).toFixed(3)+' mm'+
          (steady?', grip angle '+peak.toFixed(1)+'°, max direction step '+step.toFixed(1)+'°':'');
        if (!(count===2*frames && drift<.0001 && peak<45 && step<24)) throw Error(line);
        summary.push(line);
      }
      frame.remove();
      return summary;
    }"""):
        print(line)
    browser.close()
