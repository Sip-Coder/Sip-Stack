"""Check actual Oarsman support and drive contacts against the moving cutter."""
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
      const T=await import('three');
      const {skinPoint}=await import('../life/deformation.js');
      const {villageModel}=await import('./village-live.js');
      const {villageStudy}=await import('../upgrades/village.js');
      const row=cast.find(r=>r.name==='Oarsman' && r.tab==='Village');
      const root=villageModel(row,true),worker=root.userData.worker;
      const old=worker.targets.map(g=>g.parent.children[0].geometry);
      const body=worker.tiers[0][0],attr=body.geometry.attributes;
      const boat=worker.g.parent,mm=1000/worker.g.scale.y;
      const {sides,bones}=worker.rig;
      const pads=sides.map(({fingers})=>fingers.map(chain=>{
        const ids=[];
        for(let i=0;i<attr.skinIndex.count;i++) if(chain.includes(attr.skinIndex.getX(i))) ids.push(i);
        return ids;
      }));
      villageStudy(root,row);
      const river=root.getObjectByName('Blade wakes');
      const board=boat.getObjectByName('Toe board'),base=boat.getObjectByName('Foot stretcher');
      const floor=base.position.y+base.geometry.parameters.height/2;
      const stop=board.position.x-board.geometry.parameters.width/2;
      const v=new T.Vector3(),tip=new T.Vector3(),pivot=new T.Vector3();
      const frame=new T.Matrix4(),rig=new T.Matrix4(),bench=[],soles=[[],[]];
      const support=boat.getObjectsByProperty('name','Heel pad')[0];
      const heel=support.position.x+support.geometry.parameters.width/2;
      const shoulder=new T.Vector3(),elbow=new T.Vector3();
      let renderedSeat=0,renderedMin=Infinity,renderedMax=-Infinity;
      let worst=0,digitMin=Infinity,digitMax=-Infinity,foot=0,seat=0,brace=0;
      let shallow=0,depth=0,press=0,clear=0,minFlex=180,maxFlex=0,previous=0;
      const check=(ok,label)=>{if(!ok)throw Error(label)};
      for(let j=0;j<=210;j++){
        root.userData.animate(j/30);
        root.updateMatrixWorld(true);
        body.onBeforeRender();
        rig.copy(boat.matrixWorld).invert().multiply(body.matrixWorld);
        if(!j)for(let k=0;k<attr.position.count;k++){
          body.getVertexPosition(k,v).applyMatrix4(rig);
          if(v.x<0 && v.x>-.16 && Math.abs(v.z)<.2 && v.y<.345) bench.push(k);
          if(v.x>.16 && v.y<.245) soles[Number(v.z>0)].push(k);
        }
        // The ankle solver targets the centreline of each sole. Also
        // check the actual boot profile against both ends of its support.
        for(const shoe of soles){
          let fore=-1,aft=1,low=1;
          for(const k of shoe){
            body.getVertexPosition(k,v).applyMatrix4(rig);
            fore=Math.max(fore,v.x); aft=Math.min(aft,v.x); low=Math.min(low,v.y);
          }
          foot=Math.max(foot,Math.abs(low-floor)*mm);
          brace=Math.max(brace,Math.abs(stop-fore)*mm,Math.abs(aft-heel)*mm);
        }
        // Keep the linear skinning checks and test the dual-quaternion
        // palette used in the actual high-detail colour and depth passes.
        const contact=[1,1],rendered=[1,1];
        for(const k of bench){
          body.getVertexPosition(k,v).applyMatrix4(rig);
          const side=Number(v.z>0);
          if(v.x<0 && v.x>-.16)contact[side]=Math.min(contact[side],v.y);
          skinPoint(body,k,v).applyMatrix4(rig);
          const index=Number(v.z>0);
          if(v.x<0 && v.x>-.16)rendered[index]=Math.min(rendered[index],v.y);
        }
        for(const h of contact)seat=Math.max(seat,mm*Math.abs(.3075-h));
        for(const h of rendered)renderedSeat=Math.max(renderedSeat,mm*Math.abs(.3075-h));
        const {load}=worker.stroke;
        check(!j || Math.abs(load-previous)<.29,'Jolt on water entry');
        previous=load;
        for(const [i,g] of worker.targets.entries()){
          const lock=g.parent,blade=lock.children[0],s=Math.sign(lock.position.z);
          const side=sides[i],shoe=worker.feet[i];
          for(const p of [shoe.heel,shoe.toe]){
            boat.worldToLocal(shoe.ankle.localToWorld(v.copy(p)));
            foot=Math.max(foot,Math.abs(v.y-floor)*mm);
            if(p===shoe.toe) check((stop-v.x)*mm>0 && (stop-v.x)*mm<5,'Missing toe brace');
          }
          bones[side.elbow].getWorldPosition(elbow);
          bones[side.arm].getWorldPosition(shoulder);
          bones[side.hand].getWorldPosition(v);
          const flex=180-T.MathUtils.radToDeg(v.sub(elbow).angleTo(shoulder.sub(elbow)));
          minFlex=Math.min(minFlex,flex);maxFlex=Math.max(maxFlex,flex);
          check(old[i]!==blade.geometry,'Modified shared oar');
          const eye=lock.getObjectByName('Rowlock eye');
          boat.worldToLocal(eye.getWorldPosition(v));
          check(Math.abs(v.y-.444)<1e-6 && Math.abs(v.x+.009)<1e-6 &&
                Math.abs(v.z-s*.419)<1e-6,'Loose rowlock pivot');
          const wake=river.material.uniforms.wakes.value[i];
          river.worldToLocal(lock.getWorldPosition(pivot));
          const end=s>0?blade.geometry.boundingBox.max.z:blade.geometry.boundingBox.min.z;
          river.worldToLocal(blade.localToWorld(tip.set(0,0,end)));
          depth=Math.max(depth,-mm*tip.y);
          shallow=Math.max(shallow,mm*tip.y);
          if(wake.w>.01){
            check(tip.y<0 && Math.abs(blade.rotation.z)>1.47,'Pushing on air or a flat blade');
            v.lerpVectors(pivot,tip,pivot.y/(pivot.y-tip.y));
            worst=Math.max(worst,mm*Math.hypot(wake.x-v.x,wake.y-v.z));
          }
          if(j%4===0){
            // Compare the skinned pad of every digit, including the opposing
            // thumb, to the 38 mm grip rather than using only a wrist socket.
            frame.copy(lock.matrixWorld).invert().multiply(body.matrixWorld);
            for(const chain of pads[i]) {
              let gap=Infinity,skinGap=Infinity;
              for(const k of chain){
                body.getVertexPosition(k,v).applyMatrix4(frame);
                if(Math.abs(v.z)>.196 && Math.abs(v.z)<.285)
                  gap=Math.min(gap,mm*Math.hypot(v.x,v.y)-19);
                skinPoint(body,k,v).applyMatrix4(frame);
                if(Math.abs(v.z)>.196 && Math.abs(v.z)<.285)
                  skinGap=Math.min(skinGap,mm*Math.hypot(v.x,v.y)-19);
              }
              renderedMin=Math.min(renderedMin,skinGap);
              renderedMax=Math.max(renderedMax,skinGap);
              digitMin=Math.min(digitMin,gap); digitMax=Math.max(digitMax,gap);
            }
          }
          if(load>.8 && tip.y<-.08)press++;
          if(tip.y>.055 && Math.abs(blade.rotation.z)<.1 && !load)clear++;
        }
      }
      console.log('Oarsman · '+press+' loaded / '+clear+' feathered samples, '+
          depth.toFixed(1)+' mm deep / '+shallow.toFixed(1)+' mm clear, wake error '+
          worst.toFixed(3)+' mm, elbow flex '+minFlex.toFixed(1)+'–'+maxFlex.toFixed(1)+'°');
      console.log('  signed pad gap '+digitMin.toFixed(2)+' to '+digitMax.toFixed(2)+
          ' mm, seat offset '+seat.toFixed(2)+' mm, soles '+foot.toFixed(3)+' mm, brace '+brace.toFixed(2)+' mm');
      console.log('  rendered pad gap '+renderedMin.toFixed(2)+' to '+renderedMax.toFixed(2)+
          ' mm, rendered seat offset '+renderedSeat.toFixed(2)+' mm');
      check(renderedSeat<2.7,'Rendered trousers lose contact with the thwart');
      check(renderedMin>-2 && renderedMax<.5,'Rendered pad misses or sinks into grip');
      check(foot<.2 && brace<1.25 && seat<2.7,'Losing seat or sole contact');
      check(digitMin>-2 && digitMax<.5,'Finger loses shaft contact');
      check(worst<.01 && depth>150 && shallow>120 && press>70 && clear>70,'Missing catch or feather');
      check(minFlex>10 && minFlex<90 && maxFlex-minFlex>30 && maxFlex<145,'Abnormal elbow extension');
    }""")
    browser.close()
