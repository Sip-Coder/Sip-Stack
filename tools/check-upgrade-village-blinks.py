"""Check both participants' eyelids through each twelve-second conversation."""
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
    page.on('console', lambda m: print(m.text, flush=True) if m.type == 'log' else None)
    page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const hz=60,frames=12*hz;
      for (const [speaker,listener] of [['cast-talk','cast-cantina-guest'],['cast-pier-hand','cast-terrace-taster']]){
        const check=(ok,msg)=>{if(!ok)throw Error(speaker+' · '+msg)};
        const samples=[];
        for(const selected of [speaker,listener]){
          const row=cast.find(r=>r.tab==='Village' && r.image.endsWith('/'+selected+'.webp'));
          const actor=await revision(row,new AbortController().signal);
          try {
            const pair=actor.children.slice();
            if(selected===listener)pair.reverse();
            const eyes=pair.flatMap(person=>person.getObjectByName('Face skin').parent.children
              .filter(n=>n.name==='Cornea and iris').map(n=>n.geometry.attributes.position));
            check(eyes.length===4,'Expected two eyes per person');
            const read=i=>{
              actor.userData.animate(i/hz);
              return eyes.map(p=>(p.getY(p.count-23)-p.getY(22))*1000);
            };
            const starts=eyes.map(()=>[]),durations=eyes.map(()=>[]);
            if(selected===speaker){
              for(let i=0;i<frames;i++){
                const gaps=read(i);
                samples.push(gaps);
                check(gaps.some(x=>x>3),'Both participants lost eye contact at '+i);
                for(const [j,gap] of gaps.entries()){
                  check(gap>=0 && gap<10,'Inverted or stretched aperture');
                  if(gap>.15)continue;
                  if(!i || samples[i-1][j]>.15){
                    starts[j].push(i);
                    durations[j].push(0);
                  }
                  durations[j][durations[j].length-1]++;
                }
              }
              for(const [eye,events] of starts.entries()){
                const peer=starts[eye^1];
                check(events.length>=3 && events.length===peer.length,'Missing blink');
                for(const [k,n] of events.entries()){
                  check(Math.abs(n-peer[k])<=1,'Blink became a wink');
                  const duration=durations[eye][k];
                  const sip=listener==='cast-terrace-taster' && eye>=2 && Math.abs(n/hz-4.32)<.06;
                  check(sip ? duration>=21 && duration<=28 : duration>=1 && duration<=4,
                    'Closed lid duration '+duration+' on frame '+n);
                }
              }
              console.log(speaker+' · closure times in s '+JSON.stringify(starts.map(list=>
                list.map(n=>Number((n/hz).toFixed(3))))));
            }
            // Return to every third sample in reverse order. Switching the
            // selected guest must not change either person's blink phase.
            let peak=0;
            for(let i=frames-1;i>=0;i-=3){
              const pose=read(i);
              pose.forEach((gap,j)=>peak=Math.max(peak,Math.abs(gap-samples[i][j])));
            }
            check(peak<.001,'Inconsistent aperture on replay '+peak+' mm');
            console.log(selected+' · peak replay error '+peak.toFixed(6)+' mm');
          }finally{dispose(actor)}
        }
      }
    }""")
    browser.close()
