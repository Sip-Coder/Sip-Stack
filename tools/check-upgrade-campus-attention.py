"""Measure campus walkers' line of sight and face motion on the final deformed rigs."""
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
    print(page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {identity}=await import('../campus/identity.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const T=await import('three');
      const roster=await (await fetch('./campus-data/roster.json')).json();
      const rigs=new WeakMap();
      for(const key of ['createCrew','createVisitor','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const rig=build(...args);
          rigs.set(rig.positions,rig);
          return rig;
        };
      }
      const V=()=>new T.Vector3(),deg=180/Math.PI;
      let actors=0, frames=0, readers=0, samples=0, glance=180, miss=0, incidence=0;
      let near=10,far=0,headSpeed=0,eyeSpeed=0,travel=180,smile=10,brow=10;
      let distanceVergence=0,readingVergence=180;
      for(const row of cast.filter(r=>['Uni','Sip Academy'].includes(r.tab)&&r.kind==='Human')) {
        const id=Number(row.image.split('-').pop().split('.')[0]);
        if(![3,4,7,9,10,11,79].includes(id)&&!(id>=14&&id<=30))continue;
        const root=await revision(row,new AbortController().signal);
        const assert=(v,msg)=>{if(!v)throw Error(row.image+' '+msg)};
        try {
          let body;
          root.traverse(n=>{if(n.geometry?.attributes.locks)body=n;});
          const {arrival,pause,offset}=body.userData.studioTiming;
          const start=arrival+pause-offset%(arrival+pause)+arrival;
          const {position,stitch}=body.geometry.attributes;
          const {groups}=rigs.get(position.array);
          const guide=groups.find(g=>g.name==='Folded guide');
          const {slant,length}=identity(roster[id].identity);
          const inner=-.12-.5*slant, zero=inner*(inner<0?length:1)-.046;
          const indices=[];
          for(let i=0;i<stitch.count;i++) if(stitch.getZ(i)===-2&&stitch.getZ(i-1)!==-2) indices.push(i);
          assert(indices.length===2,'eye patches');
          const point=i=>V().fromBufferAttribute(position,i);
          const k=42*72;
          let last,prior,base,arc=0,raised=0,read=0,reread=0,error=0,angle=0;
          const count=Math.ceil(20*pause);
          const face=[14*72+40,35*72+40].map(i=>({i,min:Infinity,max:-Infinity}));
          let bind;

          for(let j=-2;j<=count+2;j++) {
            const u=j/count;
            root.userData.animate(start+pause*u);
            frames++;
            const forward=point(k+36).sub(point(k)).normalize();
            const right=point(k+54).sub(point(k+18)).normalize();
            const up=forward.clone().cross(right).normalize();
            // Cancel the rigid head transform and torso shear using an
            // unchanged ring above the brow and a point on the rear skull.
            const origin=point(k);
            const axes=new T.Matrix4().makeBasis(point(k+54).sub(point(k+18)),
              point(k+432).sub(origin),point(k+36).sub(origin)).setPosition(origin);
            bind??=axes.clone();
            const rest=axes.invert().premultiply(bind);
            for(const mark of face){
              const y=point(mark.i).applyMatrix4(rest).y;
              mark.min=Math.min(mark.min,y);mark.max=Math.max(mark.max,y);
            }
            base??=forward;
            arc=Math.max(arc,base.angleTo(forward)*deg);
            if(last)headSpeed=Math.max(headSpeed,last.angleTo(forward)*deg*count/pause);
            last=forward;
            const looks=indices.map(i=>{
              const top=point(i+12+275),bottom=point(i+12);
              const x=-stitch.getX(i+12)/10000, y=zero-stitch.getY(i)/10000;
              return {open:top.distanceTo(bottom)>.0039,x,y,
                origin:top.lerp(bottom,.5),
                ray:forward.clone().addScaledVector(right,x).addScaledVector(up,y).normalize()};
            });
            const convergence=looks[0].ray.angleTo(looks[1].ray)*deg;
            if(looks.every(x=>x.open)) {
              if(u>.494&&u<.56)distanceVergence=Math.max(distanceVergence,convergence);
              if(guide&&u>.21&&u<.3)readingVergence=Math.min(readingVergence,convergence);
            }
            for(const [q,{x,y,open,origin,ray}] of looks.entries()){
              if(prior)eyeSpeed=Math.max(eyeSpeed,Math.hypot(prior[q].x-x,prior[q].y-y)*count/pause*10);
              if(!guide||!open)continue;
              const at=(x,y)=>point(guide.vert+9+3*y+x);
              const a=at(0,0),r=at(2,0).sub(a),h=at(0,2).sub(a);
              const normal=h.clone().cross(r).normalize();
              const line=(x,y)=>a.clone().addScaledVector(r,x).addScaledVector(h,y);
              const centre=line(.33,.71).sub(origin);
              if(u>.494&&u<.56)raised=Math.max(raised,centre.angleTo(ray)*deg);
              const second=u>.747&&u<.795;
              if(!(u>.209&&u<.301||second))continue;
              const v=.838-.044*(second?5+id%2:id%3);
              const letters=new T.Line3(line(.119,v),line(.536,v));
              const hit=origin.clone().addScaledVector(ray,normal.dot(a.clone().sub(origin))/normal.dot(ray));
              const nearest=letters.closestPointToPoint(hit,true,V()).sub(origin);
              error=Math.max(error,nearest.angleTo(ray)*deg);
              angle=Math.max(angle,normal.angleTo(centre.clone().negate())*deg);
              near=Math.min(near,centre.length());far=Math.max(far,centre.length());
              if(second)reread++;else read++;
              samples++;
            }
            prior=looks;
          }
          if(guide) {
            glance=Math.min(glance,raised);miss=Math.max(miss,error);incidence=Math.max(incidence,angle);
            assert(read>1&&reread>1&&raised>42,'missing reading pass or glance');
            readers++;
          }
          const [lip,arch]=face.map(m=>1000*(m.max-m.min));
          smile=Math.min(smile,lip);brow=Math.min(brow,arch);
          travel=Math.min(travel,arc);
          actors++;
        } finally {dispose(root);}
      }
      const report={actors,readers,frames,samples,glance,miss,incidence,near,far,headSpeed,eyeSpeed,
        travel,smile,brow,distanceVergence,readingVergence};
      if(!(actors===48 && readers===14 && samples>240 && miss<2.5 && incidence<42 &&
          near>.22 && far<.39 && travel>12 && headSpeed<160 && eyeSpeed<30 &&
          smile>.25 && brow>.45 && distanceVergence<3 && readingVergence>8))
        throw Error(JSON.stringify(report));
      // Explicit Face used to throw for characters without a named anchor.
      // Check the cap adjustment in both editions and a shared camera reset.
      const {createStage}=await import('../upgrades/stage.js');
      const host=document.createElement('div');
      host.style.cssText='width:600px;height:360px;position:fixed;left:0;top:0';
      document.body.append(host);
      let status;
      const stage=createStage(host,s=>{status=s});
      try {
        for(const row of cast.filter(r=>r.image.endsWith('uni-16.webp'))){
          await stage.load(row);
          stage.command('portrait');
          if(!(status.zoom>1)) throw Error(row.image+' portrait');
          stage.command('step');
          stage.command('reset');
          if(status.zoom!==1) throw Error(row.image+' reset');
        }
      } finally {
        stage.destroy();
        host.remove();
      }
      return report;
    }"""))
    browser.close()
