"""Watch an actual scarf panel, binding and fringe through a walk and a stop."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args=parser.parse_args()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    result=page.evaluate("""async()=>{
      const {museumStudy}=await import('../upgrades/museum.js');
      const {model,dispose}=await import('./models.js');
      const T=await import('three');
      const p=new T.Vector3(),q=p.clone(),a=p.clone(),b=p.clone(),c=p.clone(),hit=p.clone();
      const ray=new T.Ray(p,new T.Vector3(0,0,-1));
      const report={scarves:0,checks:0,fixed:0,step:0,stretch:0,drift:0,closest:1e3,
          minSwing:1e3,maxSwing:0,settle:0};
      for(let id=132;id<168;id++){
        const actor=await model(cast[id],new AbortController().signal,true);
        const spec=actor.userData.wardrobe;
        museumStudy(actor);
        let m;
        const original=spec.studioPose;
        spec.studioPose=(mesh,...args)=>{m=mesh;return original(mesh,...args);};
        actor.userData.animate(0,0);
        const scarf=m.groups.find(g=>g.name==='Fringed scarf');
        if(!scarf){dispose(actor);continue;}
        const {walk,pause}=spec.studioTiming;
        const {V,N,indices:I}=m, rest=V.slice();
        const {from}=scarf,mid=from+36,lock=mid+3*25*14;
        const coat=m.groups.find(g=>/coat|jacket|sweater/i.test(g.name));
        function clearance(){
          // Measure free panel rows over the actual jacket, including trim.
          for(let j=0;j<=8;j+=2)for(let col=0;col<=24;col+=4){
            p.fromArray(V,from+(j*25+col)*3);
            const z=p.z;p.z=50;
            for(let k=coat.start;k<coat.end;k+=3){
              a.fromArray(V,3*I[k]); b.fromArray(V,3*I[k+1]); c.fromArray(V,3*I[k+2]);
              if((a.y-p.y)*(b.y-p.y)>0&&(a.y-p.y)*(c.y-p.y)>0)continue;
              if((a.x-p.x)*(b.x-p.x)>0&&(a.x-p.x)*(c.x-p.x)>0)continue;
              if(ray.intersectTriangle(a,b,c,false,hit)){
                if(z-hit.z<report.closest){report.closest=z-hit.z;report.near=[id,col,j];}
              }
            }
          }
        }
        const edge=(v,j)=>p.fromArray(v,j).distanceTo(q.fromArray(v,j+75));
        const last=new T.Vector3().fromArray(rest,mid);
        let swing=0,atStop=0,after=0;
        for(let k=0;k<=Math.ceil(walk*60)+70;k++){
          const t=k/60;
          actor.userData.animate(t,1/60);
          report.checks++;
          const d=p.fromArray(V,mid).distanceTo(q.fromArray(rest,mid));
          if(!Number.isFinite(d+N[mid]+N[mid+1]+N[mid+2]))throw Error('Invalid panel '+id);
          report.step=Math.max(report.step,last.distanceTo(p));
          last.copy(p);
          swing=Math.max(swing,d);
          if(k===Math.ceil(walk*60))atStop=d;
          if(t>walk+1.1)after=Math.max(after,d);
          report.fixed=Math.max(report.fixed,p.fromArray(V,lock).distanceTo(q.fromArray(rest,lock)));
          for(let j=0;j<11;j++)for(const col of [0,12,24]){
            const v=from+3*(25*j+col);
            report.stretch=Math.max(report.stretch,Math.abs(edge(V,v)/edge(rest,v)-1));
          }
          if(k%42===0)clearance();
        }
        report.scarves++;
        report.maxSwing=Math.max(report.maxSwing,swing);
        report.minSwing=Math.min(report.minSwing,swing);
        report.settle=Math.max(report.settle,after/atStop);
        actor.userData.animate(walk+pause,1/60);
        for(let j=from;j<scarf.to;j++)report.drift=Math.max(report.drift,Math.abs(rest[j]-V[j]));
        dispose(actor);
      }
      return report;
    }""")
    print(result)
    browser.close()
    # Lengths here are centimetres in the garment frame. Shirt and collar
    # can flex independently above the tuck during the readers' head dip.
    assert result['scarves']==21 and result['checks']>8000
    assert result['fixed'] < .25 and result['drift'] < .01
    assert result['step'] < .14 and result['stretch'] < .04
    assert .74 < result['minSwing'] <= result['maxSwing'] < 1.55
    assert result['settle'] < .015 and .3 < result['closest'] < 2
