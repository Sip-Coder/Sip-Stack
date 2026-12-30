"""Compare the campus fit against each face's own landmarks and speech."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()

# Observe the real, unposed mesh immediately before and after the fit. The
# control pass skips only this one operation on a fresh copy of each speaker.
probe = """
import {anatomy as fit} from './campus-anatomy.js?unwrapped';
export function anatomy(m,parts) {
  if(window.controlFace)return;
  const {V,eyes,head,spec}=m;
  const [left,right]=eyes.map(([first])=>parts.findIndex(p=>p.from===first));
  if(left<0||right<0)throw Error('Missing campus eye patches');
  const before=V.slice(0,parts.at(-1).to);
  fit(m,parts);
  // The archive stores centimetres. Track the same vertices in both
  // poses. The recessed nostril guides are reference points, not skin.
  function measure(v) {
    function level(patches,central=false) {
      let sum=0,n=0;
      for(const p of patches)for(let i=p.from;i<p.to;i+=3){
        if(central&&Math.abs(before[i])>.45)continue;
        sum+=v[i+1]-head;n++;
      }
      return 10*sum/n;
    }
    const nose=level([parts[left+8],parts[right+8]]);
    const upper=level([parts[right+10]],true);
    const lower=level([parts[right+9]],true);
    // Lowest point on the front 30 mm of the chin, excluding the neck.
    let chin=Infinity, projection=0, nearest=Infinity;
    for(let i=parts[0].from;i<parts[0].to;i+=3){
      if(Math.abs(before[i])>=1.5||before[i+2]<=3.2||before[i+1]>=head-6)continue;
      chin=Math.min(chin,10*(v[i+1]-head));
      // Track the centre of the chin pad independently of its lower edge.
      const distance=Math.hypot(before[i],before[i+1]-head+9.35*spec.identity.length);
      if(distance<nearest){nearest=distance;projection=10*v[i+2];}
    }
    return {upper,chin,projection,gap:nose-upper,below:lower-chin};
  }
  const {name,outline,nasal}=spec.identity;
  window.fits.set(name,{outline,nasal,source:measure(before),fitted:measure(V)});
}
"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="no-preference")
    page.route("**/campus-anatomy.js", lambda r: r.fulfill(body=probe, content_type="text/javascript"))
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    result = page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const roster=await (await fetch('campus-data/roster.json')).json();
      const T=await import('three'),a=new T.Vector3(),b=a.clone();
      const studies=new Map([[36,[6.23,7.91]],[31,[.18,1.44]],[92,[1.04,3.8]]]);
      const faces=[],words=[];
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
        window.fits=new Map();
        const row=id=>cast.find(r=>r.image.endsWith('/'+prefix+'-'+id+'.webp'));
        // Fern brings Jo, her conversation partner, into the same scene.
        const ids=[0,1,2,3,6,7,8,9,12,31,36,92];
        for(const id of ids){
          const entry=row(id), span=studies.get(id);
          const record={name:entry.name,tab:entry.tab};
          for(const control of span?[true,false]:[false]){
            window.controlFace=control;
            const actor=await revision(entry,new AbortController().signal);
            try {
              if(span)record[control?'source':'fitted']=speech(actor,span);
            } finally {dispose(actor);}
          }
          if(span)words.push(record);
        }
        for(const id of [...ids,13]){
          const {name,tab}=row(id);
          const fit=fits.get(roster[id].identity);
          if(!fit)throw Error('Missing measured face '+tab+' '+name);
          faces.push({name,tab,...fit});
        }
      }
      return {faces,words,poses,drift};
    }""")
    browser.close()

for row in result["faces"] + result["words"]:
    values = [{k: round(v, 3) for k, v in row[key].items()} for key in ("source", "fitted")]
    print(row["tab"], row["name"], *values)
print("Speech poses", result["poses"], "maximum replay error (mm)", result["drift"])
assert len(result["faces"]) == 26 and len(result["words"]) == 6
assert len({f["outline"] for f in result["faces"]}) == 10
assert len({f["nasal"] for f in result["faces"]}) == 8
for face in result["faces"]:
    src, fit = face["source"], face["fitted"]
    # Preserve individual proportions. The old fit increased the gap
    # above the mouth by over 40% and dropped the lips by over 12 mm.
    assert 0 < src["gap"] and .85 < fit["gap"] / src["gap"] < 1.16, face
    assert abs(fit["upper"] - src["upper"]) < 4, face
    assert abs(fit["chin"] - src["chin"]) < 4, face
    assert abs(fit["projection"] - src["projection"]) < 4, face
    assert 0 < src["below"] and .85 < fit["below"] / src["below"] < 1.16, face
for word in result["words"]:
    src, fit = word["source"], word["fitted"]
    # A moving jaw alone can still mask lost corner and rounding controls.
    assert src["width"] > 1.4 and .8 < fit["width"] / src["width"] < 1.2, word
    assert src["opening"] > 1.8 and .9 < fit["opening"] / src["opening"] < 1.1, word
assert result["drift"] < .001
