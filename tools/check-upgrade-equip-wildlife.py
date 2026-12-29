"""Exercise the 11 Equip animal skins. Supply the base URL serving docs/."""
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
    print(page.evaluate("""async()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {model,dispose}=await import('./models.js');
      const animals=cast.filter(row=>row.tab==='Sip Equip' && row.kind==='Wildlife');
      const v=new T.Vector3(), q=new T.Vector3(), axis=new T.Quaternion();
      const mm=n=>Math.round(n*1e6)/1000;
      const summary=[];
      for(const row of animals) {
        const id=Number(row.image.match(/fauna-(\\d+)/)[1]);
        const fail=(test,why)=>{if(!test)throw Error(row.name+': '+why)};
        const signal=new AbortController().signal;
        const m=await revision(row,signal), reference=await model(row,signal);
        try {
          const g=m.geometry.attributes,b=m.skeleton.bones;
          const {duration,animate}=m.userData;
          const toes=[[3],[3],[8,11,15,18],[3,6,9,12],[7,8,10,11],[7,8,10,11]][id-3]||[];
          const paws=toes.map(()=>[]),face=[],eyes=[],web=[];
          const original=reference.geometry.attributes.position;
          const before=original.array.slice();
          fail(g.position.count>2*original.count,'no surface refinement');
          fail(duration===reference.userData.duration,'action retimed');
          m.traverse(n=>{
            if(n.name==='Cornea')eyes.push(n);
            if(n.name==='Webbing')web.push(n);
            if(n.isMesh)for(const a of Object.values(n.geometry.attributes))fail(a.array.every(Number.isFinite),'mesh');
          });
          fail(eyes.length===2 && !reference.getObjectByName('Cornea'),'eye pair');
          for(let k=0;k<g.position.count;k++) {
            const j=g.skinIndex.getX(k);
            fail(Math.abs(g.skinWeight.getX(k)+g.skinWeight.getY(k)-1)<1e-6,'skin weights');
            if(toes.includes(j)&&g.position.getY(k)<.05)paws[toes.indexOf(j)].push(k);
            if((id===3||id===4)&&j===1&&g.position.getZ(k)>.088||
              id===6&&(j===17||j===18)||
              (id===7||id===8)&&(j===2||j===5)||
              id>=9&&j===2&&g.position.getZ(k)>.292)face.push(k);
          }
          const low=ks=>{
            let y=Infinity;
            for(let k of ks)y=Math.min(y,v.fromBufferAttribute(g.position,k)
                .applyMatrix4(b[g.skinIndex.getX(k)].matrixWorld).y);
            return y;
          };
          function pose(t){
            animate(t,0);
            m.updateMatrixWorld(true);
          }
          function state(){
            const data=[];
            m.traverse(n=>{
              data.push(...n.matrixWorld.elements);
              if(n.name==='Webbing'||n.name==='Cornea')data.push(...n.geometry.attributes.position.array);
            });
            return data;
          }
          let base=1,tip=1,top=0,support=0,slide=0,ankle=0;
          let open=0,close=1,spread=0,fold=1,wingMin=1,wingMax=-1;
          const last=[],heights=[],sweep=[];
          const count=360;
          pose(0);
          const start=state();
          for(let n=0;n<=count;n++){
            pose(n/count*duration);
            for(const bone of b)fail(bone.matrixWorld.elements.every(Number.isFinite),'transform');
            if(id!==2) {
              const eye=eyes[0].geometry.attributes.position;
              const topIndex=eye.count-350+12;
              const aperture=eye.getY(topIndex)-eye.getY(topIndex+175);
              close=Math.min(close,aperture);open=Math.max(open,aperture);
            }
            if(id<3){
              const bone=b[1];
              const angle=v.set(1,0,0).applyQuaternion(bone.quaternion).y;
              wingMin=Math.min(wingMin,angle);wingMax=Math.max(wingMax,angle);
            }
            if(id>=9){
              fail(web.length===2,'missing feet');
              const foot=web[0].geometry.attributes.position;
              spread=Math.max(spread,foot.getX(foot.count-1));
              fold=Math.min(fold,foot.getX(foot.count-1));
              const plane=m.getObjectByName('Waterline');
              v.set(0,0,1).applyQuaternion(plane.getWorldQuaternion(axis));
              fail(v.y>.99999,'waterline tilted');
            }
            if(face.length)tip=Math.min(tip,low(face));
            if(!paws.length)continue;
            const fs=paws.map(low);
            top=Math.max(top,...fs);
            base=Math.min(base,...fs);support=Math.max(support,Math.min(...fs));
            sweep.push(b[0].position.z);
            for(let k=0;k<paws.length;k++){
              const bone=b[toes[k]],pos=bone.position;
              if(last[k]&&heights[k]<.00010&&fs[k]<.00010)
                slide=Math.max(slide,Math.hypot(pos.z-last[k].z,pos.x-last[k].x));
              if(id===5){
                v.set(0,.014,k%2===1?.154:-.161);
                q.copy(v).applyMatrix4(bone.matrixWorld);
                ankle=Math.max(ankle,q.distanceTo(v.applyMatrix4(b[toes[k]-1].matrixWorld)));
              }
              last[k]=pos.clone();heights[k]=fs[k];
            }
          }
          fail(state().every((a,i)=>Math.abs(a-start[i])<1e-6),'loop discontinuity');
          pose(.407*duration);const frozen=state();
          pose(.775*duration);pose(.407*duration);
          fail(state().every((a,i)=>a===frozen[i]),'history-dependent seek');
          fail(original.array.every((a,i)=>a===before[i]),'reference changed');
          if(id!==2)fail(open>.003&&close<.11*open,'eyelid range');
          if(id<3)fail(wingMax-wingMin>.72,'no wing excursion');
          if(paws.length)fail(base>-.0001&&base<.0001&&top>.015,'foot height '+mm(base));
          if(id===5||id===6){
            fail(support<.0001,'unsupported gait');
            fail(slide<.00045,'stance drift '+mm(slide));
            fail(ankle<.00001,'ankle mismatch '+mm(ankle));
            fail(Math.max(...sweep)-Math.min(...sweep)>(id===5?.14:.22),'in-place gait');
          }
          if(id>=9)fail(tip<-.03&&spread-fold>.017,'dabbling or folded foot');
          else if(face.length)fail(tip>=0&&tip<(id===6?.022:.004),'feeding clearance '+mm(tip));
          summary.push([row.name,g.position.count,face.length?mm(tip):null,paws.length?mm(base):null,mm(slide),mm(ankle)]);
        } finally {dispose(m);dispose(reference);}
      }
      if(summary.length!==11)throw Error('Incomplete animal set');
      return {frames:summary.length*361,mm:['name','vertices','feeding','floor','slide','ankle'],summary};
    }"""))
    browser.close()
