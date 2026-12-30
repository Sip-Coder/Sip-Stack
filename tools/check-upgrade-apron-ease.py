"""Compare apron walkers with their Originals at matched stride phases."""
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
    page.on('console', lambda msg: print(msg.text, flush=True) if msg.type == 'log' else None)
    page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {model,dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      let rig;
      for(const key of ['createCrew','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>rig=build(...args);
      }
      // Use centres of the elbow and wrist rings of the same forearm
      // tube in both models. Exclude the watch and the new finger mesh.
      function sample({indices,positions,groups}){
        const arms=['L','R'].map(side=>groups.find(g=>g.name==='Forearm '+side));
        function ring(g,k,axis){
          const width=Math.max(indices[g.start+1],indices[g.start+2])-g.vert;
          if(width!==15)throw Error('Unknown walker arm');
          let sum=0;
          for(let i=0;i<width;i++)sum+=positions[g.from+3*(k*width+i)+axis];
          return 1000*sum/width;
        }
        return ()=>{
          const [left,right]=arms;
          return {
            elbow:(ring(left,5,0)-ring(right,5,0))/2,
            wrist:(ring(left,15,0)-ring(right,15,0))/2,
            swing:(ring(left,15,2)-ring(right,15,2))/2,
            reach:(ring(left,15,2)+ring(right,15,2))/2
          };
        };
      }

      for(const base of [27,168])for(const id of [14,17,19,20,23,24,29]){
        const row=cast[base+id],signal=new AbortController().signal;
        const original=await model(row,signal);
        const ref=sample(rig);
        const actor=await revision(row,signal);
        const study=sample(rig);
        try {
          let timing;
          actor.traverse(n=>{if(n.userData.studioTiming)timing=n.userData.studioTiming;});
          const {arrival,pause,offset,pace}=timing;
          const period=arrival+pause,start=period-offset%period;
          const frames=24;
          let elbow=0,wrist=0,reach=0,delta=0,refWidth=0,studyWidth=0;
          let min=Infinity,max=-Infinity;
          for(let k=0;k<frames;k++){
            // Compare a full stride at cruising speed. The Upgrade has
            // a .46 s launch ramp, the Original runs at 1.04 strides/s.
            const phase=1+k/frames;
            original.userData.animate(phase/1.04);
            actor.userData.animate(start+.23+phase/pace);
            const a=ref(),b=study();
            elbow+=Math.abs(a.elbow-b.elbow)/frames;
            wrist+=Math.abs(a.wrist-b.wrist)/frames;
            reach+=Math.abs(a.reach-b.reach)/frames;
            delta+=Math.abs(a.swing-b.swing)/frames;
            min=Math.min(min,b.swing);
            max=Math.max(max,b.swing);
            refWidth+=a.elbow/frames;
            studyWidth+=b.elbow/frames;
          }
          // Half-span removes torso sway. Capture the pause separately
          // because the source loops without ever coming to a stop.
          let rest=0;
          for(const f of [0,.24,.5,.76,.99]){
            actor.userData.animate(start+arrival+pause*f);
            rest=Math.max(rest,Math.abs(study().elbow-refWidth));
          }
          const result={who:row.tab+' '+row.name,elbow,wrist,reach,delta,swing:max-min,rest,refWidth,studyWidth};
          console.log(JSON.stringify(result,(k,v)=>typeof v==='number'?+v.toFixed(2):v));
          // Allow room around the thickest apron. Both arms must still
          // follow the original direction and retain a full pendulum.
          if(!(elbow<3&&wrist<10&&reach<16&&delta<15&&max-min>300&&rest<12))
            throw Error('Apron arm drift '+JSON.stringify(result));
        }finally{dispose(actor);dispose(original);}
      }
    }""")
    browser.close()
