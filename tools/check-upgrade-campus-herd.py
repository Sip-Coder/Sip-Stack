"""Measure the 16 skinned livestock across a full graze, lift and stance change."""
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
    results = page.evaluate("""async()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose,model}=await import('./models.js');
      const out=[];
      const signal=new AbortController().signal;
      for(const first of [409,431]) for(let i=first;i<first+8;i++) {
        const at=cast[i],root=await revision(at,signal);
        const beast=root.children[0],bj=beast.skeleton.bones;
        const {position,skinIndex,skinWeight,coat}=beast.geometry.attributes;
        const head=bj[2], eyes=bj.filter(j=>j.name==='Lids'), jaw=beast.getObjectByName('Jaw');
        const feet=bj.filter(j=>j.name==='Hoof');
        const assert=(ok,why)=>{if(!ok)throw Error(i+' '+at.name+' '+why)};
        assert(eyes.length===2&&jaw&&feet.length===4&&coat,'missing anatomy');
        const soles=feet.map(()=>[]), lips=[],other=[];
        const p=new T.Vector3();
        for(let k=0;k<position.count;k++){
          const bone=bj[skinIndex.getX(k)];
          assert(bone&&skinWeight.getX(k)===1,'invalid weight');
          const f=feet.indexOf(bone);
          if(f>=0)soles[f].push(k);
          else if(bone===head&&coat.getX(k)===3||bone===jaw)lips.push(k);
          else other.push(k);
        }
        const bottom=ids=>{
          let y=Infinity;
          for(const k of ids) {
            const e=bj[skinIndex.getX(k)].matrixWorld.elements;
            y=Math.min(y,e[1]*position.getX(k)+e[5]*position.getY(k)+e[9]*position.getZ(k)+e[13]);
          }
          return y;
        };
        const snapshot=()=>bj.flatMap(b=>b.matrixWorld.elements);
        let drift=0,min=1,near=1,far=0,step=0,blink=1,jMin=1,jMax=0,nods=0;
        let last,initial,previous=0,maxAccel=0,stance=4,transfer=0;
        let gap=1;
        const firstPosition=[];
        let minBody=1,glance=0;
        for(let f=0;f<=600;f++) {
          root.userData.animate(f/30,1/30); root.updateMatrixWorld(true);
          if(!f)initial=snapshot();
          const floor=soles.map(bottom);
          min=Math.min(min,...floor);
          step=Math.max(step,...floor);
          stance=Math.min(stance,floor.filter(y=>Math.abs(y)<.0001).length);
          feet.forEach((foot,idx)=>{
            if(floor[idx]>.000001) {
              const hip=foot.parent.parent;
              const side=hip.position.x>0?1:-1;
              if(floor[idx]>.018) {
                assert(bj[0].position.x*side<0,'body moved towards lifted hoof');
                transfer=Math.max(transfer,Math.abs(bj[0].position.x*beast.scale.x));
              }
              return;
            }
            const pt=foot.getWorldPosition(p);
            if(!firstPosition[idx])firstPosition[idx]=pt.clone();
            drift=Math.max(drift,pt.distanceTo(firstPosition[idx]));
          });
          if(f%10===0)minBody=Math.min(minBody,bottom(other));
          const jawPoint=jaw.localToWorld(p.set(0,-.025,.092));
          for(const foot of feet) {
            const joint=foot.parent.matrixWorld.elements;
            gap=Math.min(gap,Math.hypot(jawPoint.x-joint[12],jawPoint.y-joint[13],jawPoint.z-joint[14]));
          }
          const lip=bottom(lips); near=Math.min(near,lip);far=Math.max(far,lip);
          blink=Math.min(blink,Math.max(...eyes.map(j=>j.scale.y)));
          jMin=Math.min(jMin,jaw.rotation.x);jMax=Math.max(jMax,jaw.rotation.x);
          glance=Math.max(glance,Math.abs(head.rotation.y));
          const pt=head.getWorldPosition(p);
          if(last){
            const jump=pt.distanceTo(last);
            nods=Math.max(nods,jump);
            if(f>1)maxAccel=Math.max(maxAccel,Math.abs(previous-jump));
            previous=jump;
          }
          last=pt.clone();
        }
        root.userData.animate(0,0);root.updateMatrixWorld(true);
        assert(snapshot().every((v,k)=>v===initial[k]),'time seek changed pose');
        const original=await model(at,signal);
        assert(!original.children[0].geometry.attributes.coat && !original.getObjectByName('Lids'),'original was changed');
        assert(near>.001&&near<.011&&far>.48,'bite height range');
        assert(min>-.00001&&minBody>.001,'below floor');
        assert(step>.018&&step<.055&&stance>=3&&drift<.00001&&transfer>.008,'unstable stance');
        assert(glance>.2&&blink<.03&&jMax-jMin>.08,'missing face motion');
        assert(nods<.019&&maxAccel<.0016,'abrupt head motion');
        assert(position.count<52000,'excessive coat geometry');
        out.push({i,name:at.name,near,far,min,minBody,step,stance,blink,drift,nods,maxAccel,glance,
          jaw:jMax-jMin,vertices:position.count,gap,transfer});
        dispose(original);dispose(root);
      }
      return out;
    }""")
    assert len(results) == 16
    for v in results:
        print(f"{v['i']} {v['name']}: forage {v['near']*1000:.1f} mm, lift {v['step']*1000:.1f} mm, "
              f"support {v['stance']}, slip {v['drift']*1000:.4f} mm, weight {v['transfer']*1000:.1f} mm, "
              f"jaw-knee gap {v['gap']*1000:.1f} mm, peak travel {v['nods']*1000:.2f} mm/frame, "
              f"vertices {v['vertices']}")
    browser.close()
