"""Sample the actual right-side Village eyelids, iris shader, lips and brows."""
import argparse
import os
from playwright.sync_api import sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.on('console', lambda m: print(m.text, flush=True) if m.type == 'log' else None)
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    page.evaluate("""async () => {
      const {dispose}=await import('./models.js');
      const {revision}=await import('../upgrades/revision.js');
      const villagers=cast.filter(r=>r.tab==='Village' && r.kind==='Human');
      if(villagers.length!==11) throw Error('Village roster changed');
      const speakers=[];
      for(const row of villagers) {
        const root=await revision(row,new AbortController().signal);
        const head=root.getObjectByName('Face skin').parent;
        const matches=name=>head.children.filter(n=>n.name===name);
        const eyes=matches('Cornea and iris');
        const lips=matches('Lip skin'),mouth=matches('Smile')[0].geometry.attributes.position;
        const brows=matches('Brow hair');
        const pupils=eyes.map(n=>{
          const shader={uniforms:{},vertexShader:'',fragmentShader:''};
          n.material.onBeforeCompile(shader);
          return shader.uniforms.fixation.value;
        });
        function check(ok,message) {
          if(!ok) throw Error(row.name+' · '+message);
        }
        check(lips.length===2&&brows.length===2&&eyes.length===2,'Missing facial surfaces');
        const speaking=root.userData.duetSide||row.name==='Pier hand';
        // Capture both halves of the conversation. A shorter sample covers
        // a load/release, stair transition or a full wine-tasting gesture.
        const hz=24,frames=hz*(speaking?12:6);
        let min=Infinity,max=0,narrow=Infinity,wide=0,peak=0,motion=0;
        let last,low=Infinity,high=-Infinity;
        const curve=[];
        for(let j=0;j<=frames;j++) {
          root.userData.animate(j/hz);
          const width=mouth.count/11,centre=Math.floor(width/2);
          const gap=1000*(mouth.getY(mouth.count-width+centre)-mouth.getY(centre));
          const span=1000*(mouth.getX(width-1)-mouth.getX(0));
          min=Math.min(min,gap);
          max=Math.max(max,gap);
          narrow=Math.min(narrow,span);
          wide=Math.max(wide,span);
          if(last!=null) peak=Math.max(peak,hz*Math.abs(gap-last));
          last=gap;
          check(gap>0&&gap<12&&span>36&&span<65,'Jaw or mouth width at '+j);
          for(const [i,lip] of lips.entries()) {
            const p=lip.geometry.attributes.position;
            for(const k of [centre>>1,centre,centre+(centre>>1)]) {
              const edge=(i?mouth.count-width:0)+k;
              check(Math.abs(p.getY(k)-mouth.getY(edge))<.00005,'Lip detached from mouth');
            }
          }
          if(speaking) curve.push(gap);
          for(const [i,eye] of eyes.entries()) {
            const p=eye.geometry.attributes.position;
            const n=p.count/17,c=Math.floor(n/2);
            check(Math.abs(pupils[i].x-1000*p.getX(c))<10&&
              Math.abs(pupils[i].y-113.8)<7,'Pupil out of orbit');
            for(let k=0;k<n;k+=3) {
              const aperture=p.getY(p.count-n+k)-p.getY(k);
              check(aperture>=-.00001&&aperture<.011,'Crossed lids');
            }
            const brow=brows[i].geometry.attributes.position;
            const y=brow.getY(Math.floor(brow.count/2))*1000;
            low=Math.min(low,y);
            high=Math.max(high,y);
          }
          if(j%hz===0) {
            for(const mesh of head.children.filter(n=>n.isMesh)) {
              for(const attr of Object.keys(mesh.geometry.attributes)) {
                check(mesh.geometry.attributes[attr].array.every(Number.isFinite),mesh.name+' · invalid '+attr);
              }
            }
          }
        }
        console.log(row.name+' · aperture '+min.toFixed(2)+'–'+max.toFixed(2)+
          ' mm, width '+narrow.toFixed(2)+'–'+wide.toFixed(2)+' mm, brow excursion '+
          (high-low).toFixed(2)+' mm, peak jaw speed '+peak.toFixed(2)+' mm/s');
        check(max-min>.19&&peak<115,'Rigid or jumping lips');
        if(speaking) {
          check(max>7.5&&min<.75&&wide-narrow>8&&high-low>1.2,'Speech did not articulate');
          for(let k=2;k<curve.length;k++) {
            if(curve[k-1]>4&&curve[k-2]<curve[k-1]&&curve[k]<curve[k-1])motion++;
          }
          check(motion>=6,'Missing syllables');
          speakers.push(curve);
        }
        dispose(root);
      }

      if(speakers.length!==3) throw Error('Missing speaking roles');
      for(const [k,a] of speakers.entries())for(const b of speakers.slice(k+1)) {
        if(!a.some((gap,i)=>Math.abs(gap-b[i])>4))throw Error('Repeated voice performance');
      }
    }""")
    browser.close()
