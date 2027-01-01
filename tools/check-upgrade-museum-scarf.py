"""Check ISG fringe clearance on the posed coat, including stops and seeks."""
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
      const T=await import('three');
      const {model,dispose}=await import('./models.js');
      const {museumStudy}=await import('../upgrades/museum.js');
      const a=new T.Vector3(),b=a.clone(),c=a.clone(),hit=a.clone();
      const ray=new T.Ray(a.clone(),new T.Vector3(0,0,-1));
      const results=[];
      for(const row of cast.filter(r=>r.tab==='ISG'&&r.kind==='Human')) {
        const actor=await model(row,new AbortController().signal,true);
        try {
          const spec=actor.userData.wardrobe;
          museumStudy(actor);
          let rig;
          const pose=spec.studioPose;
          spec.studioPose=(m,...args)=>{rig=m;return pose(m,...args)};
          actor.userData.animate(0);
          const {groups,V,indices}=rig;
          const scarf=groups.find(g=>g.name==='Fringed scarf');
          if(!scarf)continue;
          const coat=groups.find(g=>/coat|jacket|sweater/i.test(g.name));
          const {from,to}=scarf,hem=V[from+1],fringe=[];
          // Select the loose ends in bind centimetres. Include the raised
          // trims and belt when casting rays against the live mesh in metres.
          for(let i=from;i<to;i+=3)if(V[i+1]<hem)fringe.push(i);
          const {position,normal}=actor.geometry.attributes;
          const p=position.array;
          const {walk,pause,ramp}=spec.studioTiming,end=walk+pause,dt=1/60;
          const times=[0,.215,ramp,walk*.5,walk-ramp,walk-ramp*.2,walk-dt,walk,walk+dt,
            walk+.2,walk+.25,walk+.257,walk+.3,walk+.5,walk+pause*.5,end-dt,end,end+dt,end+.215,end+ramp];
          const snapshots=[];
          let gap=Infinity,when,replay=0;
          for(const time of times) {
            actor.userData.animate(time);
            snapshots.push([p.slice(from,to),normal.array.slice(from,to)]);
            for(let k=coat.start;k<coat.end;k+=3) {
              a.fromArray(p,3*indices[k]);
              b.fromArray(p,3*indices[k+1]);
              c.fromArray(p,3*indices[k+2]);
              const low=Math.min(a.y,b.y,c.y),high=Math.max(a.y,b.y,c.y);
              if(low>hem*.01+.05||high<hem*.01-.12)continue;
              const left=Math.min(a.x,b.x,c.x),right=Math.max(a.x,b.x,c.x);
              for(const i of fringe) {
                const x=p[i],y=p[i+1];
                if(x<left||x>right||y<low||y>high)continue;
                ray.origin.set(x,y,1);
                if(ray.intersectTriangle(a,b,c,false,hit)) {
                  const mm=1000*(p[i+2]-hit.z);
                  if(mm<gap){gap=mm;when=time}
                }
              }
            }
          }
          // Repeat the paused frame, then visit every earlier time backwards.
          for(let j=times.length-1;j>=0;j--) {
            actor.userData.animate(times[j]);
            for(const [index,attr] of [position,normal].entries()) {
              const saved=snapshots[j][index];
              for(let i=from;i<to;i++)
                replay=Math.max(replay,Math.abs(attr.array[i]-saved[i-from]));
            }
          }
          if(!Number.isFinite(gap))throw Error('No coat under fringe for '+row.name);
          results.push({name:row.name,frames:times.length,gap,when,replay});
        } finally {dispose(actor)}
      }
      return results;
    }""")
    browser.close()
    for result in results:
        print(result)
    assert len(results) == 21
    assert all(r['gap'] is not None and r['gap'] > 0 for r in results), 'Fringe enters coat'
    assert all(r['replay'] == 0 for r in results), 'Paused or reverse seek changed scarf'
