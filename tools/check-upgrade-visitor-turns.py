"""Track the posed skull and line of sight from the last step through departure."""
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
    print(page.evaluate("""async()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const rows=cast.filter(r=>r.tab==='ISG'&&r.kind==='Human');
      const vec=()=>new T.Vector3(), degrees=180/Math.PI, fps=24;
      let readers=0, wide=0, detail=0, frames=0, speed=0, accel=0, gazeSpeed=0;
      let pageLift=180, across=180, down=180, drift=0;
      for(const row of rows) {
        const actor=await revision(row,new AbortController().signal);
        try {
          const {animate,studioTiming:{walk,pause,ramp},gaze}=actor.userData;
          const {position,labRest,astraSurface,eyeOpening}=actor.geometry.attributes;
          const eye=astraSurface.array.indexOf(4), h=labRest.getY(eye)-.01*eyeOpening.getY(eye);
          // Fit the head frame from four rigid points above and behind the face.
          const landmark=(x,y,z)=>{
            const aim=vec().set(x,y+h,z), p=vec();
            let best=Infinity, index=-1;
            for(let k=0;k<eye;k++){
              const d=p.fromBufferAttribute(labRest,k).distanceToSquared(aim);
              if(d<best){best=d;index=k;}
            }
            return index;
          };
          const points=[landmark(0,0,-.11),landmark(-.074,.028,0),
            landmark(.074,.028,0),landmark(0,.10,0)];
          function frame(attr) {
            const [o,x,y,z]=points.map(i=>vec().fromBufferAttribute(attr,i));
            return new T.Matrix4().makeBasis(x.sub(o),y.sub(o),z.sub(o));
          }
          const bind=frame(labRest).invert();
          function at(t){
            animate(t);
            frames++;
            const pose=frame(position).multiply(bind);
            const {x,y}=gaze;
            return {
              head:vec().set(0,0,1).transformDirection(pose),
              sight:vec().set(x,y,Math.sqrt(1.44-x*x-y*y)).transformDirection(pose)
            };
          }
          let last, velocity;
          const margin=Math.ceil(fps*ramp)+3;
          for(let j=-margin;j<=Math.ceil(pause*fps)+margin;j++){
            const sample=at(walk+j/fps);
            if(last) {
              speed=Math.max(speed,sample.head.angleTo(last.head)*degrees*fps);
              gazeSpeed=Math.max(gazeSpeed,sample.sight.angleTo(last.sight)*degrees*fps);
              // Difference the axis-angle increments, including changes of direction.
              const delta=vec().crossVectors(last.head,sample.head)
                .setLength(sample.head.angleTo(last.head)*degrees*fps);
              if(velocity) accel=Math.max(accel,delta.distanceTo(velocity)*fps);
              velocity=delta;
            }
            last=sample;
          }
          const examine=u=>at(walk+pause*u);
          const upper=examine(.23), wall=examine(.52), lower=examine(.78);
          if(astraSurface.array.includes(9)){
            readers++;
            for(const page of [upper,lower]){
              pageLift=Math.min(pageLift,degrees*(Math.asin(wall.sight.y)-Math.asin(page.sight.y)));
            }
          } else if(actor.userData.upgradeAction.startsWith('Follow')){
            wide++;
            const yaw=u=>{const {sight}=examine(u);return Math.atan2(sight.x,sight.z);};
            across=Math.min(across,degrees*Math.abs(yaw(.31)-yaw(.70)));
          } else {
            detail++;
            down=Math.min(down,degrees*(Math.asin(upper.sight.y)-Math.asin(wall.sight.y)));
          }
          const repeated=examine(.23);
          drift=Math.max(drift,repeated.head.distanceTo(upper.head),repeated.sight.distanceTo(upper.sight));
        } finally { dispose(actor); }
      }
      const report={readers,wide,detail,frames,speed,accel,gazeSpeed,pageLift,across,down,drift};
      if(!(readers===12 && wide===12 && detail===12 && drift<1e-6 && pageLift>35 && across>35 &&
        down>4 && speed<95 && accel<440 && gazeSpeed<240)) throw Error(JSON.stringify(report));
      return report;
    }"""))
    browser.close()
