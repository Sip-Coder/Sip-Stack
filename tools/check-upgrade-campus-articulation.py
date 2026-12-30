"""Check pre-reshape speech ranges and repeatable expressions in both casts."""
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
    result = page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const T=await import('three'),a=new T.Vector3(),b=a.clone();
      const studies=new Map([[36,[6.23,7.91]],[31,[.18,1.44]],[92,[1.04,3.8]]]);
      const words=[];
      let poses=0,drift=0;

      function speech(actor,[start,end]) {
        // Distances on the animated mouth lining ignore the head turn.
        const p=actor.getObjectByName('Mouth lining').geometry.attributes.position;
        const n=p.count/5,mid=Math.floor(n/2);
        const dist=(i,j)=>1000*a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(p,j));
        function sample(k) {
          actor.userData.animate(start+k/24,1/24);
          return [dist(0,n-1),dist(mid,4*n+mid)];
        }
        const count=Math.round((end-start)*24)+1;
        const frames=Array.from({length:count},(_,k)=>sample(k));
        poses+=count;
        // Scrub back to a word, then return to its start.
        for(const k of [Math.floor(count/2),0]){
          sample(k).forEach((v,j)=>{drift=Math.max(drift,Math.abs(v-frames[k][j]));});
        }
        const range=axis=>{
          const values=frames.map(f=>f[axis]);
          return Math.max(...values)-Math.min(...values);
        };
        return {width:range(0),opening:range(1)};
      }

      for(const prefix of ['uni','pedia_uni']){
        for(const [id,span] of studies){
          const entry=cast.find(r=>r.image.endsWith('/'+prefix+'-'+id+'.webp'));
          const actor=await revision(entry,new AbortController().signal);
          try {
            words.push({tab:entry.tab,name:entry.name,...speech(actor,span)});
          } finally {dispose(actor);}
        }
      }
      return {words,poses,drift};
    }""")
    browser.close()

# Ranges in mm at the lip corners and the centre of the mouth on fe1bb64.
reference = {
    ("Uni", "Mira"): (1.909, 6.329),
    ("Uni", "Dante"): (2.362, 2.682),
    ("Uni", "Lina"): (1.800, 5.678),
    ("Sip Academy", "Mira"): (2.276, 6.328),
    ("Sip Academy", "Dante"): (2.392, 2.682),
    ("Sip Academy", "Lina"): (2.057, 5.678),
}
for word in result["words"]:
    width, opening = reference.pop((word["tab"], word["name"]))
    print(word)
    assert abs(word["width"] - width) < .02, word
    assert abs(word["opening"] - opening) < .02, word
assert not reference, reference
print("Speech poses", result["poses"], "maximum replay error (mm)", result["drift"])
assert result["drift"] < .001
