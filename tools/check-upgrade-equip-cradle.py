"""Measure support-hand contact on both ceramic profiles and the sample beaker."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    result = page.evaluate("""async ()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const rows=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human' &&
        /· (Intake|Preparation)$/.test(r.location));
      const p=new T.Vector3(),inv=new T.Quaternion();
      const stats={workers:rows.length,frames:0,profiles:{},maxStep:0,minPressure:1};
      for(const row of rows){
        const actor=await revision(row,new AbortController().signal);
        try {
          const cup=actor.skeleton.bones[0],hands=actor.getObjectByName('Fingertips');
          const {position,pressure}=hands.geometry.attributes,start=hands.userData.digits[1][0];
          const shell=cup.getObjectByName('Sample beaker') || cup.getObjectByName('Glazed cup');
          // Distance in the radial section of the actual lathe. Include the
          // chamfer under the foot. A nearby handle cannot count as support.
          const profile=shell.geometry.parameters.points.slice(0,7);
          const key=Math.round(profile[6].x*1000);
          const gaps=stats.profiles[key]??={workers:0,ring:0,middle:0,thumb:0};
          gaps.workers++;
          const prev=[p.clone(),p.clone(),p.clone()];
          const {duration,animate}=actor.userData;
          for(let frame=0;frame<=Math.ceil(duration*30)+1;frame++){
            animate(frame/30);
            inv.copy(cup.quaternion).invert();
            stats.frames++;
            for(const [j,f] of [1,2,4].entries()){
              const digit=['ring','middle','thumb'][j];
              let best=Infinity,load=0;
              const lo=start+144*f;
              for(let i=lo+12;i<lo+144;i++){
                p.fromBufferAttribute(position,i).sub(cup.position).applyQuaternion(inv).divide(cup.scale);
                if(i===lo+132){
                  if(frame)stats.maxStep=Math.max(stats.maxStep,1000*p.distanceTo(prev[j]));
                  prev[j].copy(p);
                }
                const r=Math.hypot(p.x,p.z);
                for(let k=1;k<profile.length;k++){
                  const a=profile[k-1],b=profile[k],dx=b.x-a.x,dy=b.y-a.y;
                  const x=r-a.x,y=p.y-a.y;
                  const t=T.MathUtils.clamp((x*dx+y*dy)/(dx*dx+dy*dy),0,1);
                  const d=(x-t*dx)**2+(y-t*dy)**2;
                  if(d<best){best=d;load=pressure.getX(i);}
                }
              }
              gaps[digit]=Math.max(gaps[digit],1000*Math.sqrt(best));
              stats.minPressure=Math.min(stats.minPressure,load);
            }
          }
        } finally {dispose(actor);}
      }
      return stats;
    }""")
    browser.close()
    print(result)
    assert result['workers'] == 30 and len(result['profiles']) == 3
    for profile in result['profiles'].values():
        assert max(profile[d] for d in ('ring', 'middle', 'thumb')) < 1, profile
    assert result['minPressure'] > .9 and result['maxStep'] < 1
