"""Keep the lips sealed while a listener reacts to the other speaker."""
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
    results = page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const results=[];
      const pairs=[['Terrace taster','Pier hand'],['Cantina guest','Cantina neighbor']];
      for(const names of pairs){
        const row=cast.find(r=>r.tab==='Village' && r.name===names[0]);
        const root=await revision(row,new AbortController().signal);
        const pair=root.children.map(person=>{
          const face=person.getObjectByName('Face skin');
          const patches=label=>face.parent.children.filter(n=>n.name===label)
            .map(n=>n.geometry.attributes.position);
          const [lower,upper]=patches('Lip skin'),brows=patches('Brow hair');
          // First row of each lip is the inner edge, measured in head
          // space so a listener's nod cannot be mistaken for speech.
          const mid=Math.floor((lower.count/11)/2);
          const gap=()=>1000*(upper.getY(mid)-lower.getY(mid));
          return {gap,face,brows};
        });
        // Both turns include a glance and a reaction, well away from
        // the sip, the phrase breaks and the breath before each reply.
        for(const [i,start] of [1.3,8.4].entries()){
          const {gap,face,brows}=pair[i];
          function sample(t){
            root.userData.animate(t);
            return [gap(),face.morphTargetInfluences[0],pair[1-i].gap(),
              ...brows.map(p=>1000*p.getY(Math.floor(p.count/2)))];
          }
          const frames=Array.from({length:31},(_,j)=>sample(start+j/30));
          const peak=k=>Math.max(...frames.map(f=>f[k]));
          const lift=Math.max(peak(3)-frames[0][3],peak(4)-frames[0][4]);
          let replay=0;
          for(let j=frames.length-1;j>=0;j--){
            const again=sample(12+start+j/30);
            frames[j].forEach((v,k)=>replay=Math.max(replay,Math.abs(v-again[k])));
          }
          const label=names[i]+' at '+start+' s';
          const low=Math.min(...frames.map(f=>f[0]));
          results.push({label,low,gap:peak(0),jaw:peak(1),speech:peak(2),lift,replay});
        }
        dispose(root);
      }
      return results;
    }""")
    browser.close()

for r in results:
    print(f"{r['label']} · peak lip gap {r['gap']:.3f} mm, brow lift {r['lift']:.3f} mm, "
          f"partner opening {r['speech']:.3f} mm, replay error {r['replay']:.7f}")
for r in results:
    assert r['speech'] > 4, r['label'] + ' · missing partner line'
    assert 0 < r['low'] and r['gap'] < .18 and r['jaw'] < .002, r['label'] + ' · silent jaw opened'
    assert .5 < r['lift'] < 2, r['label'] + ' · missing or exaggerated brow response'
    assert r['replay'] < .0001, r['label'] + ' · inconsistent reverse replay'
