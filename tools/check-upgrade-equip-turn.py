"""Follow both café guests through the approach, reply and answering nod."""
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
    print(page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const v=()=>new T.Vector3(),degrees=180/Math.PI;
      const p=v(),ray=v(),goal=v(),target=v();
      const capture=a=>{
        const eyes=a.getObjectByName('Tracking irises');
        const {position,uv}=eyes.geometry.attributes;
        const centers=[25,80].map(i=>position.getX(i)-uv.getX(i)/1000);
        const voice=a.getObjectByName('Speech aperture'),head=eyes.parent;
        const hand=a.skeleton.bones[a.userData.equipPanels.w+3];
        return {a,eyes,centers,voice,head,hand,focus:eyes.userData.focus};
      };
      const records=[34,35].map(id=>({id,clamps:0,step:0,eyeStep:0,speaking:0,held:0,
        cup:0,partner:0,perEye:0,pitch:[],hand:[],arrival:0,reply:0}));
      const reference=[];
      for(const selected of [34,35]){
        const row=cast.find(r=>r.tab==='Sip Equip'&&r.image.endsWith('/shots-'+selected+'.webp'));
        const root=await revision(row,new AbortController().signal);
        try {
          const actors=root.children.filter(a=>a.userData.staffImage).sort((a,b)=>a.position.x-b.position.x).map(capture);
          const table=root.getObjectByName('Shared café table');
          const cups=actors.map(({a})=>{
            // Measure the coffee surface on the selected side of the table.
            const attr=table.geometry.attributes.position,box=new T.Box3();
            for(let i=0;i<attr.count;i++){
              p.fromBufferAttribute(attr,i);
              if(p.x*a.position.x>0&&p.y>.8735)box.expandByPoint(p);
            }
            check(!box.isEmpty(),'missing cup');
            return table.localToWorld(box.getCenter(v()));
          });
          const last=actors.map(()=>({q:new T.Quaternion(),focus:v()}));
          const sample=f=>{
            root.userData.animate(f/60);
            root.updateMatrixWorld(true);
            return actors.flatMap(({head,focus,voice,hand})=>
              [...head.quaternion.toArray(),...focus.toArray(),voice.visible,hand.position.y]);
          };
          if(selected===35){
            // Reverse seeks and switch the selected guest. Both people must
            // present the same gesture and direction of attention.
            for(let f=708;f>=0;f-=4)
              check(sample(f).every((x,i)=>x===reference[f][i]),'selection drift '+f);
            continue;
          }
          for(let f=0;f<=708;f++){
            reference.push(sample(f));
            check(!actors.every(a=>a.voice.visible),'overlapping speakers');
            for(const [i,{head,hand,eyes,focus,centers,voice}] of actors.entries()){
              const r=records[i],prev=last[i],time=f/60;
              const sec=(time+(i?0:5.9))%11.8;
              const {x,y,z}=focus;
              if(Math.abs(x)>=4.2||Math.abs(y)>=3.36)r.clamps++;
              if(f){
                r.step=Math.max(r.step,head.quaternion.angleTo(prev.q)*degrees);
                r.eyeStep=Math.max(r.eyeStep,focus.distanceTo(prev.focus));
              }
              prev.q.copy(head.quaternion);
              prev.focus.copy(focus);
              r.pitch.push(Math.asin(p.set(0,0,1).transformDirection(head.matrixWorld).y)*degrees);
              r.hand.push(hand.getWorldPosition(p).y);
              // Compare the cornea shader's 12 mm optical sphere against
              // the actual moving partner and the measured drink surface.
              const holding=sec>=3.24&&sec<=3.57;
              if(holding)goal.copy(cups[i]);
              else actors[1-i].a.userData.eyeLine(goal);
              head.worldToLocal(goal).sub(p.set(0,.13,.078));
              const miss=cx=>{
                const dx=x-Math.sign(cx)*z;
                ray.set(dx,y,Math.sqrt(144-dx*dx-y*y));
                target.copy(goal); target.x-=cx;
                return ray.angleTo(target)*degrees;
              };
              const angle=miss(0);
              // A speaks across the seam, so the first visible lip opening
              // counts as a reply only after that guest's cup glance.
              if(voice.visible&&r.arrival&&!r.reply)r.reply=time;
              if(sec>=3.75&&sec<4.25&&angle>1.5)r.arrival=time+1/60;
              if(!eyes.visible)continue;
              if(holding){r.held++;r.cup=Math.max(r.cup,angle);}
              if(voice.visible){
                r.partner=Math.max(r.partner,angle);
                r.speaking++;
              }
              if(holding||voice.visible)
                r.perEye=Math.max(r.perEye,miss(centers[0]),miss(centers[1]));
            }
          }
        } finally {dispose(root)}
      }
      const peak=(series,start,end,largest=false)=>{
        const section=series.slice(Math.round(start*60),Math.round(end*60)+1);
        const value=(largest?Math.max:Math.min)(...section);
        return [value,(Math.round(start*60)+section.indexOf(value))/60];
      };
      for(const [i,r] of records.entries()){
        const start=i?6:11;
        const [,lift]=peak(r.hand,start,start+.7,true);
        const [low,nod]=peak(r.pitch,start,start+.7);
        const [high]=peak(r.pitch,start-.45,start,true);
        const lead=r.reply-r.arrival;
        // The eyes should settle first while the chin finishes rising.
        const rise=r.pitch[Math.round(r.reply*60)]-r.pitch[Math.round(r.arrival*60)];
        Object.assign(r,{lift,nod,accent:high-low,lead,rise});
        delete r.hand; delete r.pitch;
        const report=JSON.stringify(r);
        check(r.speaking>100&&r.held>6&&r.arrival>0&&lead>.06&&lead<.3&&rise>2,report);
        check(!r.clamps&&r.step<2.6&&r.eyeStep<.48,report);
        check(r.partner<1.5&&r.cup<1&&r.perEye<1.9,report);
        check(r.accent>2.5&&r.accent<6&&nod>lift&&nod-lift<.2,report);
      }
      return records;
    }"""))
    browser.close()
