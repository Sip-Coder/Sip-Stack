"""Check speaker turns on the deformed campus mouths, including loaded replies."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/")+"/people/")
    page.wait_for_selector("article")
    result = page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const T=await import('three');
      const a=new T.Vector3(),b=new T.Vector3();
      function mouth(actor){
        const {position:p,color}=actor.getObjectByName('Mouth lining').geometry.attributes;
        const n=p.count/5, mid=Math.floor(n/2);
        const dist=(i,j)=>1000*a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(p,j));
        return ()=>{
          const gap=dist(mid,4*n+mid);
          if(gap<1.3&&color.getX(2*n+mid)>.05)throw Error('Teeth across shut lips');
          return [gap,dist(0,n-1)];
        };
      }
      // Acknowledge a delivery, serve, greet, then compare with a silent
      // stride, reading pause and the aroma check. Seconds in the action.
      const studies=[
        [36,6.23,7.91],[42,5.81,7.98],[46,5.3,7.05],[66,4.47,6.11],
        [87,4.42,6.05],[90,7.49,8.81],[104,5.25,7.16],[31,.18,1.44],
        [92,1.04,3.8],[3,.88,2.54,true],[4,1.22,3.85,true],[94,6.31,6.77,true]
      ];
      const report=[];
      let poses=0,peakStep=0,replay=0;
      for(const base of [27,168]) {
        for(const [id,start,end,quiet] of studies) {
          const actor=await revision(cast[base+id],new AbortController().signal);
          const read=mouth(actor);
          let low=Infinity,high=0,narrow=Infinity,wide=0,previous,initial;
          for(let k=0;k<=Math.round((end-start)*24);k++){
            actor.userData.animate(start+k/24);
            const [gap,width]=read();
            if(k===0)initial=gap;
            else peakStep=Math.max(peakStep,Math.abs(gap-previous));
            previous=gap;
            low=Math.min(low,gap);high=Math.max(high,gap);
            narrow=Math.min(narrow,width);wide=Math.max(wide,width);
            poses++;
          }
          const metrics={i:base+id,low,high,range:wide-narrow};
          if(quiet ? !(high<1.6) : !(high>1.85 && high<9 && high-low>1.7 && wide-narrow>.4))
            throw Error('Reply '+JSON.stringify(metrics));
          report.push(metrics);
          actor.userData.animate(start);
          replay=Math.max(replay,Math.abs(read()[0]-initial));
          dispose(actor);
        }
        // The two speaking tracks must still respect their turn boundaries.
        const pair=await revision(cast[base+84],new AbortController().signal);
        const guests=pair.children.slice(0,2).map(mouth),turns=[0,0];
        for(let k=0;k<=144;k++){
          pair.userData.animate(k/24);
          const speaking=guests.map(read=>read()[0]>2);
          if(speaking.every(Boolean))throw Error('Overlapping voices '+k);
          for(let j=0;j<2;j++)if(speaking[j])turns[j]++;
          poses++;
        }
        if(!turns.every(n=>n>14))throw Error('Missing turn '+base);
        dispose(pair);
      }
      return {report,poses,peakStep,replay};
    }""")
    browser.close()
    print(result)
    assert result["replay"] < .001
    assert result["peakStep"] < 5.5
