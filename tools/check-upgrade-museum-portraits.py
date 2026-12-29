"""Measure visitor expressions and sightlines on the posed reverse of each paper guide."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args=parser.parse_args()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const check=(pass,reason)=>{if(!pass) throw Error(reason)};
      const rows=cast.filter(r=>r.tab==='ISG');
      const V=()=>new T.Vector3(), p=(attr,i)=>V().fromBufferAttribute(attr,i);
      const deg=180/Math.PI;
      let frames=0,readers=0,holds=0,miss=0,incidence=0,headSpeed=0,irisSpeed=0;
      let closest=10,farthest=0,lipMin=10,browMin=10,wall=0;
      for(const [id,row] of rows.entries()) {
        const actor=await revision(row,new AbortController().signal);
        try {
          const {position,labRest,astraSurface,eyeOpening}=actor.geometry.attributes;
          const {studioTiming:{walk,pause,focus},gaze}=actor.userData;
          const labels=astraSurface.array, guide=labels.indexOf(9);
          if(guide>=0) readers++;
          const i=labels.indexOf(4), h=labRest.getY(i)-.01*eyeOpening.getY(i);
          // Recover the entire affine transform of the head from unchanged
          // points on the skull. Neither eye motion nor torso shear is baked
          // into these local measurements.
          function landmark(x,y,z) {
            const at=V().set(x,h+y,z), v=V();
            let best=Infinity, index=0;
            for(let k=0;k<i;k++) {
              const d=v.fromBufferAttribute(labRest,k).distanceToSquared(at);
              if(d<best){index=k;best=d;}
            }
            return index;
          }
          const anchors=[landmark(0,0,-.111),landmark(.073,0,0),
            landmark(-.073,0,0),landmark(0,.102,0)];
          const face=[landmark(.024,-.059,.078),landmark(.021,.016,.078)]
            .map(index=>({index,min:Infinity,max:-Infinity}));
          const matrix=attr=>{
            const [o,x,y,z]=anchors.map(k=>p(attr,k));
            return new T.Matrix4().makeBasis(x.sub(o),y.sub(o),z.sub(o)).setPosition(o);
          };
          const bind=matrix(labRest).invert(), last=V(), prior=V();
          let observed=0,returnToGuide=false, raised=false;
          const count=Math.ceil(pause*16);
          for(let j=0;j<=count;j++) {
            const u=j/count;
            actor.userData.animate(walk+pause*u);
            frames++;
            const transform=matrix(position).multiply(bind), inverse=transform.clone().invert();
            for(const mark of face) {
              const y=p(position,mark.index).applyMatrix4(inverse).y;
              mark.min=Math.min(mark.min,y);mark.max=Math.max(mark.max,y);
            }
            const {x,y,z}=gaze, sight=V().set(x,y,Math.sqrt(1.44-x*x-y*y));
            const forward=V().set(0,0,1).transformDirection(transform);
            if(j) {
              headSpeed=Math.max(headSpeed,forward.angleTo(last)*deg*count/pause);
              irisSpeed=Math.max(irisSpeed,sight.distanceTo(prior)*10*count/pause);
            }
            last.copy(forward);prior.copy(sight);
            if(guide<0||z>.9) continue;
            const origin=V().set(0,h,.067);
            const b=guide+425;
            const corner=(x,y)=>p(position,b+17*y+x).applyMatrix4(inverse);
            const a=corner(0,0), top=corner(0,24), right=corner(16,0);
            const centre=corner(8,16).sub(origin);
            if(u>.49&&u<.557) {
              raised||=sight.angleTo(centre)*deg>30;
              continue;
            }
            if(focus(u)<.99999) continue;
            const normal=top.sub(a).cross(right.sub(a)).normalize();
            incidence=Math.max(incidence,normal.angleTo(centre.clone().negate())*deg);
            closest=Math.min(closest,centre.length());farthest=Math.max(farthest,centre.length());
            // Nearest point on the intended printed line. The viewer sees
            // the cover while the visitor reads the reverse right-to-left in UV.
            const v=.787-.043*(u>.5?5+id%2:Math.floor(id/3)%3);
            const k=Math.floor(v*24);
            const at=column=>corner(column,k).lerp(corner(column,k+1),24*v-k);
            const line=new T.Line3(at(4),at(u>.5?8:14));
            const ray=origin.clone().addScaledVector(sight,normal.dot(a.clone().sub(origin))/normal.dot(sight));
            const nearest=line.closestPointToPoint(ray,true,V()).sub(origin);
            miss=Math.max(miss,sight.angleTo(nearest)*deg);
            observed++;holds++;
            if(u>.5) returnToGuide=true;
          }
          if(guide>=0) {
            check(observed>9&&raised&&returnToGuide,'No comparison '+id);
            wall++;
          }
          const [lip,brow]=face.map(m=>1000*(m.max-m.min));
          lipMin=Math.min(lipMin,lip);browMin=Math.min(browMin,brow);
        } finally {dispose(actor);}
      }
      const report={frames,readers,holds,wall,miss,incidence,closest,farthest,headSpeed,irisSpeed,lipMin,browMin};
      check(rows.length===36&&readers===12&&wall===readers,JSON.stringify(report));
      check(miss<5&&incidence<42&&closest>.23&&farthest<.48,JSON.stringify(report));
      check(headSpeed<200&&irisSpeed<32&&lipMin>.06&&browMin>.08,JSON.stringify(report));
      return report;
    }"""))
    browser.close()
