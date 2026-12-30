"""Check that the campus eyelids reveal a fixed-scale iris through a blink."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Root of the served docs directory')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    reports = page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {identity}=await import('../campus/identity.js');
      const {seat,conversation}=await import('../upgrades/campus-conversation.js');
      const roster=await (await fetch('./campus-data/roster.json')).json();
      const T=await import('three');
      const results=[];
      for(const tab of ['Uni','Sip Academy']) for(const id of [0,12,94]) {
        const row=cast.find(r=>r.tab===tab && r.image.endsWith('-'+id+'.webp'));
        const root=await revision(row,new AbortController().signal);
        try {
          const {position,stitch}=root.getObjectByName('Lashes and brow fibres').parent.geometry.attributes;
          const eyes=[];
          for(let i=0;i<stitch.count;i++)
            if(stitch.getZ(i)===-2 && stitch.getZ(i-1)!==-2)eyes.push(i+12);
          if(eyes.length!==2)throw Error(row.image+' missing eye patches');
          const point=i=>new T.Vector3().fromBufferAttribute(position,i);
          const stats={tab,name:row.name,frames:0,closed:0,partial:0,reopen:0,glances:0,error:0,hidden:0};
          function sample(t) {
            root.userData.animate(t);
            stats.frames++;
            // Remove head motion without reading any eyelid controller state.
            const ring=42*72;
            const up=point(ring+36).sub(point(ring)).cross(point(ring+54).sub(point(ring+18))).normalize();
            return eyes.map(i=>{
              // The shader samples the iris in stitch.xy. Differences along
              // the centre column cancel translation from the gaze target.
              const base=point(i), uv=stitch.getY(i);
              const y=[],v=[];
              for(let j=0;j<12;j++) {
                y.push(point(i+25*j).sub(base).dot(up));
                v.push(stitch.getY(i+25*j)-uv);
              }
              return {y,v,gap:y[11],span:v[11],look:stitch.getY(i-12)};
            });
          }
          const period=10.18+.149*(id%9);
          const beat=id===94?4.19+.104*(id%12):1.30;
          const t=2*period+(beat-identity(roster[id].identity).blink-.73*id)%period;
          const open=sample(t-.13);
          function compare(frame) {
            for(const [k,{y,v}] of frame.entries()) {
              const {gap,span}=open[k];
              if(y[11]/gap<.10)continue;
              for(let j=0;j<12;j++)
                stats.error=Math.max(stats.error,Math.abs(y[j]/gap-v[j]/span));
            }
          }
          for(const dt of [-.070,-.053,-.031,0,.062,.088,.112,.21]) {
            const frame=sample(t+dt);
            compare(frame);
            for(const [k,eye] of frame.entries()) {
              const ratio=eye.gap/open[k].gap;
              if(open[k].gap<.004 || open[k].span<2000)throw Error(row.image+' missing open eye');
              if(dt===0 && Math.abs(ratio)<.01) {
                stats.closed++;
                stats.hidden=Math.max(stats.hidden,Math.abs(eye.span/open[k].span));
              }
              if(ratio>.15 && ratio<.85) stats[dt<0?"partial":"reopen"]++;
              if(dt===.21 && ratio<.75)throw Error(row.image+' failed to reopen');
            }
          }
          if(id===12) {
            // Two independent glances from the partner down to the drink.
            for(const start of [0,11.24]) {
              const place=seat(id);
              const before=sample(start+1);
              const at=start+3.46;
              const drink=sample(at);
              compare(before);compare(drink);
              if(conversation(place,start+1).glance<.01 && conversation(place,at).glance>.98 && drink.every((e,k)=>
                Math.abs(e.look-before[k].look)>500 && e.gap>.001))stats.glances++;
            }
          }
          const replay=sample(t-.13);
          if(JSON.stringify(open)!==JSON.stringify(replay))throw Error(row.image+' reverse seek drift');
          results.push(stats);
        } finally {dispose(root)}
      }
      return results;
    }""")
    browser.close()
for report in reports:
    print(report)
for report in reports:
    assert report['closed'] == 2 and report['partial'] >= 2 and report['reopen'] >= 2, report
    assert report['error'] < .005 and report['hidden'] < .001, report
assert sum(r['glances'] for r in reports) == 4
