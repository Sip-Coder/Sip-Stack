"""Measure turn taking, stem contact, gaze and clearance on the Tidelight pair."""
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
    page.on('console', lambda message: print(message.text, flush=True) if message.type == 'log' else None)
    page.evaluate("""async () => {
      const {model,dispose}=await import('./models.js');
      const {revision}=await import('../upgrades/revision.js');
      const T=await import('three');
      const source=new AbortController();
      const point=new T.Vector3(),target=new T.Vector3();
      const fail=(ok,msg)=>{if(!ok)throw Error(msg)};
      const rows=['Pier hand','Terrace taster'].map(name=>cast.find(r=>r.tab==='Village'&&r.name===name));
      const signatures=[];
      for(const [index,row] of rows.entries()){
        const original=await model(row,source.signal);
        const study=await revision(row,source.signal);
        const dock=study.getObjectByName('Pier hand'),taster=study.getObjectByName('Terrace taster');
        fail(!original.getObjectByName(rows[1-index].name),'Original gained a partner');
        fail(study.children[0].getObjectByName(row.name)&&study.children.length===2,'Lost selected actor');
        const clock=study.userData.animate;
        const head=taster.getObjectByName('Face skin').parent;
        const lip=head.getObjectByName('Lip skin').geometry.attributes.position;
        const contactPoint=new T.Vector3(),poses=[];
        let rim=0,sealed=0,replay=0;
        const glass=study.getObjectByName('Stem socket'),bowl=glass.children[0];
        const palm=taster.getObjectByName('L index 1');
        const pair=[dock,taster].map(actor=>{
          const head=actor.getObjectByName('Face skin').parent;
          const eyes=head.children.filter(n=>n.name==='Cornea and iris');
          const aim=eyes.map(eye=>{
            const s={uniforms:{},vertexShader:'',fragmentShader:''};
            eye.material.onBeforeCompile(s);
            return s.uniforms.fixation.value;
          });
          const mouth=head.getObjectByName('Smile').geometry.attributes.position;
          return {head,aim,eyes,mouth,words:0,watch:0,miss:0};
        });
        let touches=0,contacts=0,prior=false,free=Infinity,flexMin=Infinity,flexMax=-Infinity;
        let lid=0,difference=0;
        const n=24,frames=n*12;
        for(let j=0;j<frames;j++){
          const t=j/n;
          clock(t);
          study.updateMatrixWorld(true);
          poses.push(bowl.getWorldPosition(new T.Vector3()));
          const tilt=-glass.rotation.x-Math.PI/2;
          if(tilt>.69){
            const width=lip.count/11;
            contactPoint.fromBufferAttribute(lip,2*width+Math.floor(width/2));
            bowl.worldToLocal(head.localToWorld(contactPoint));
            rim=Math.max(rim,Math.hypot(Math.hypot(contactPoint.x,contactPoint.z)-.0286,contactPoint.y-.187));
            if(!prior)touches++;
            contacts++;
          }
          prior=tilt>.69;
          // Model-space clearance between the gesturing hand and a
          // conservative cylinder enclosing the glass, from foot to rim.
          bowl.worldToLocal(palm.getWorldPosition(point));
          const distance=Math.hypot(point.x,point.z,point.y-T.MathUtils.clamp(point.y,0,.187));
          free=Math.min(free,distance-.038-.011);
          flexMin=Math.min(flexMin,palm.rotation.z);
          flexMax=Math.max(flexMax,palm.rotation.z);
          let voices=0;
          for(const [i,item] of pair.entries()){
            const {mouth,head,aim,eyes}=item;
            const k=Math.floor(mouth.count/22);
            const gap=1000*(mouth.getY(mouth.count-1-k)-mouth.getY(k));
            if(i && t>=5.1 && t<=5.26 && gap<.18)sealed++;
            if(gap>2){
              voices++;
              item.words++;
              fail(i?t>6&&t<10.6:t<4.7,'Wrong speaker at '+t);
              fail(i===0||tilt<.15,'Taster speaking into glass');
            }
            const p=eyes[0].geometry.attributes.position;
            const c=Math.floor(p.count/34);
            if(i&&prior&&p.getY(p.count-1-c)-p.getY(c)<.0004)lid++;
            // Both library routes must show the very same exchange.
            const signature=[gap,aim[0].x,aim[1].y,head.rotation.y,tilt];
            if(!index)signatures.push(signature);
            else for(const [k,value] of signature.entries())
              difference=Math.max(difference,Math.abs(value-signatures[j*2+i][k]));
            const watch=!i && t>=2.27&&t<3.65;
            const returnToFace=t>6.37&&t<7.29;
            if(!watch&&!returnToFace)continue;
            if(watch)bowl.localToWorld(target.set(0,.145,0));
            else pair[1-i].head.localToWorld(target.set(0,.113,.083));
            head.worldToLocal(target);
            for(const [side,iris] of aim.entries()){
              const sign=2*side-1,x=target.x-.033*sign,z=target.z-.083;
              const yaw=(iris.x-33*sign)/12-Math.atan2(x,z);
              const pitch=(iris.y-113.8)/12-Math.atan2(target.y-.113,Math.hypot(x,z));
              item.watch++;
              item.miss=Math.max(item.miss,T.MathUtils.radToDeg(Math.hypot(yaw,pitch)));
            }
          }
          fail(voices<=1,'Overlapping voices at '+t);
        }
        console.log(row.name+' · '+touches+' sip, '+contacts+' contact frames, '+lid+
          ' with closed lid, free hand '+(free*1000).toFixed(1)+' mm, index excursion '+
          T.MathUtils.radToDeg(flexMax-flexMin).toFixed(2)+'°, gaze error '+
          pair.map(a=>a.miss.toFixed(2)).join('/')+'°, route difference '+difference);
        fail(touches===1&&contacts>=8&&lid>=5,'Sip timing or lid reaction');
        fail(free>.05&&flexMax-flexMin>.1,'Taster free hand');
        fail(pair.every(a=>a.words>=24&&a.watch>=36&&a.miss<3.3),'Missing phrase or gaze');
        fail(difference<.00001,'Different performance according to selection');
        for(let j=frames-1;j>=0;j--){
          clock(j/n);
          replay=Math.max(replay,poses[j].distanceTo(bowl.getWorldPosition(point)));
        }
        console.log('Rim mm',1000*rim,'swallow seals',sealed,'reverse drift',replay);
        fail(rim<.0005 && sealed>=3,'Missing rim contact or swallow seal');
        fail(replay<.00001,'Glass moved on rewind');
        dispose(study);dispose(original);
      }
    }""")
    browser.close()
