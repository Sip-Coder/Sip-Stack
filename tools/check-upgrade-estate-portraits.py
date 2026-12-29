"""Measure the local gaze, head arc and return to pose of each upgraded estate worker."""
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
    for line in page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const entries=cast.filter(r=>r.kind==='Human'&&r.image.includes('tours-astra'));
      if(entries.length!==10) throw Error('Missing estate workers');
      const log=[];
      for(const row of entries) {
        const actor=await revision(row,new AbortController().signal);
        const head=actor.getObjectByName('Estate portrait');
        const {estateRole,attention,gaze}=head.userData;
        const optical=new T.Vector3(0,0,.067), target=new T.Vector3(), eye=new T.Vector3();
        const last=new T.Quaternion(), orientation=new T.Quaternion();
        const inverse=new T.Matrix4(), saved=head.matrix.clone(), prior=new T.Vector3();
        // Sample one mouth corner and one inner brow in head space.
        // Tilting the entire head cannot fake a change in expression.
        const pos=head.geometry.attributes.position;
        const track=[[.024,-.059,.078],[.021,.016,.078]].map(([x,y,z])=>{
          let index=-1, best=Infinity;
          for(let i=0;i<pos.count;i++) {
            const d=(pos.getX(i)-x)**2+(pos.getY(i)-y)**2+(pos.getZ(i)-z)**2;
            if(d<best) {index=i;best=d;}
          }
          return {index,low:Infinity,high:-Infinity};
        });
        let miss=0, headStep=0, eyeStep=0, visible=0;
        try {
          for(let f=0;f<=216;f++) {
            actor.userData.animate(f/24,1/24);
            const {x,y,z}=gaze;
            for(const mark of track) {
              const h=pos.getY(mark.index);
              mark.low=Math.min(mark.low,h);
              mark.high=Math.max(mark.high,h);
            }
            // Measure iris alignment on a 12 mm globe in local centimetres.
            eye.set(x,y,Math.sqrt(1.44-x*x-y*y));
            target.copy(attention).applyMatrix4(inverse.copy(head.matrix).invert()).sub(optical);
            if(z<.9) {
              visible++;
              miss=Math.max(miss,eye.angleTo(target)*180/Math.PI);
            }
            orientation.setFromRotationMatrix(head.matrix);
            if(f) {
              headStep=Math.max(headStep,last.angleTo(orientation)*180/Math.PI);
              eyeStep=Math.max(eyeStep,eye.distanceTo(prior)*10);
            }
            prior.copy(eye); last.copy(orientation);
          }
          const mm=track.map(mark=>(mark.high-mark.low)*1000);
          const line=estateRole+' lip/brow '+mm.map(n=>n.toFixed(2)).join('/')+' mm'+' gaze '+miss.toFixed(2)+'°, head '+headStep.toFixed(2)+'°, iris '+eyeStep.toFixed(2)+' mm/step';
          actor.userData.animate(0,1/24);
          if(!saved.equals(head.matrix)) throw Error('Pose changed after seek '+estateRole);
          if(!(mm.every(n=>n>.09&&n<6)&&visible>200&&miss<2&&headStep<5&&eyeStep<1.25)) throw Error(line);
          log.push(line);
        } finally {dispose(actor);}
      }
      return log;
    }"""):
        print(line)
    browser.close()
