"""Check who the upgraded Cantina conversation partners look at, and when."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.on('console', lambda message: print(message.text, flush=True) if message.type == 'log' else None)
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    page.evaluate("""async () => {
      const {villageModel}=await import('./village-live.js');
      const {villageStudy}=await import('../upgrades/village.js');
      const T=await import('three');
      const row=cast.find(r=>r.tab==='Village' && r.name==='Cantina guest');
      const root=villageModel(row,true);
      const tails=root.userData.worker.dynamics.panels.filter(p=>p.kind==='scarf');
      villageStudy(root,row);
      const positions=tails.map(p=>p.mesh.geometry.attributes.position);
      const tips=()=>positions.map(p=>new T.Vector3().fromBufferAttribute(p,p.count-4));
      const cloth=[],pitch=[];
      const pair=root.children.map((person,i)=>{
        const head=person.getObjectByName('Face skin').parent;
        const eyes=head.children.filter(n=>n.name==='Cornea and iris');
        const pupils=eyes.map(eye=>{
          const shader={uniforms:{},vertexShader:'',fragmentShader:''};
          eye.material.onBeforeCompile(shader);
          return shader.uniforms.fixation.value;
        });
        const mouth=head.getObjectByName('Smile').geometry.attributes.position;
        const hand=person.getObjectByName(i?'R index 1':'L index 1');
        return {head,pupils,mouth,hand,track:0,miss:0,seals:0,breaths:0,returns:0,lag:0};
      });
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const target=new T.Vector3();
      for(let j=0;j<12*24;j++){
        const t=j/24;
        root.userData.animate(t);
        cloth.push(tips());
        pitch.push(pair.map(p=>p.head.rotation.x));
        let speaking=0;
        for(const [i,item]of pair.entries()){
          const {head,mouth,pupils}=item,other=pair[1-i];
          const k=Math.floor(mouth.count/22);
          const opening=1000*(mouth.getY(mouth.count-1-k)-mouth.getY(k));
          if(opening>2)speaking++;
          if(opening<.18)item.seals++;
          const start=i?0:6.1,phase=(12+t-start)%12;
          if(phase<.18&&opening>.75&&opening<1.6)item.breaths++;
          const jaw=head.getObjectByName('Face skin').morphTargetInfluences[0];
          item.lag=Math.max(item.lag,10.4*jaw-opening);
          const glance=t-(i?8.69:1.55);
          const tracking=glance>=0&&glance<.41,returning=glance>.68&&glance<.95;
          if(!tracking&&!returning)continue;
          if(tracking)other.hand.getWorldPosition(target);
          else other.head.localToWorld(target.set(0,.113,.083));
          head.worldToLocal(target);
          for(const [side,pupil]of pupils.entries()){
            const sign=2*side-1,x=target.x-.033*sign,z=target.z-.083;
            const yaw=(pupil.x-33*sign)/12-Math.atan2(x,z);
            const pitch=(pupil.y-113.8)/12-Math.atan2(target.y-.113,Math.hypot(x,z));
            const error=T.MathUtils.radToDeg(Math.hypot(yaw,pitch));
            if(tracking){
              item.track++;
              item.miss=Math.max(item.miss,error);
            } else if(error<2.4)item.returns++;
          }
        }
        check(speaking<2,'Interrupted reply at '+t);
      }
      let drift=0,swing=0;
      for(let j=cloth.length-1;j>=0;j--){
        root.userData.animate(j/24);
        tips().forEach((v,k)=>{
          drift=Math.max(drift,v.distanceTo(cloth[j][k]));
          swing=Math.max(swing,v.distanceTo(cloth[0][k]));
        });
      }
      console.log('Scarf travel '+(1000*swing).toFixed(2)+' mm, reverse error '+(1000*drift).toFixed(4)+' mm');
      check(positions.length===2 && swing>.004 && drift<.00001,'Scarf frozen or moved on rewind');
      for(const [i,p] of pair.entries()){
        const at=t=>pitch[Math.round(24*t)][i];
        const onset=i?10.67:4.35,peak=onset+(i?.25:.18);
        const nod=at(peak)-Math.max(at(onset),at(peak+.42));
        console.log('Silent response '+T.MathUtils.radToDeg(nod).toFixed(2)+' degrees');
        check(nod>.05 && nod<.15,'Missing acknowledgment after the phrase');
        const name=i?'Neighbor':'Guest';
        console.log(name+' · '+p.track+' gaze samples, '+p.miss.toFixed(2)+'° peak hand error, '+
          p.returns+' returns to face, '+p.breaths+' inhalation frames, '+p.seals+
          ' lip seals, '+p.lag.toFixed(2)+' mm jaw follow-through');
        check(p.track>=18 && p.miss<1 && p.returns>=9,'Glance missed hand or face');
        check(p.breaths>=3 && p.seals>64 && p.lag>.32,'Missing breath, seal or jaw follow-through');
      }
    }""")
    browser.close()
