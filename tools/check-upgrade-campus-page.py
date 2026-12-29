"""Measure each posed Uni and Academy reader against both paper faces."""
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
      const {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      let rig;
      for(const key of ['createVisitor','fromMesh']){
        const create=TourPeople[key];
        TourPeople[key]=(...args)=>rig=create(...args);
      }
      let thumbSlide=1,indexSlide=1,actors=0, poses=0, wrist=0, reach=0, penetration=0, maxGap=0, spacing=1, margin=1, edge=1;
      const vec=()=>new T.Vector3();
      for(const offset of [27,168]) for(const id of [4,7,9,10,16,18,22]) {
        const row=cast[offset+id];
        const root=await revision(row,new AbortController().signal);
        let body;
        root.traverse(n=>{if(n.userData.studioTiming) body=n});
        const {arrival,pause,offset:start}=body.userData.studioTiming;
        const duration=arrival+pause, base=duration-start%duration;
        const point=k=>vec().fromArray(rig.positions,3*k);
        const group=name=>rig.groups.find(g=>g.name===name);
        const hand=group('Hand L'), fore=group('Forearm L'), guide=group('Folded guide');
        const assert=(ok,why)=>{if(!ok)throw Error(row.name+' '+why)};
        const print=root.getObjectByName('Campus field guide');
        assert(print?.material.map?.isCanvasTexture, 'missing guide print');
        assert(body.geometry.drawRange.count===guide.start, 'double cover');
        const released=new Set();
        for(const part of [print.geometry,print.material,print.material.map]) {
          part.addEventListener('dispose',()=>released.add(part));
        }
        const panel=print.geometry.attributes.position;
        const centre=(k,n)=>{
          const v=vec();
          for(let i=0;i<n;i++)v.add(point(k+i));
          return v.divideScalar(n);
        };
        const times=[0,.42*arrival,...Array.from({length:41},(_,i)=>arrival+pause*i/40),.42*arrival];
        const grip=[];
        let previous,version=panel.version,repeat;
        for(const t of times) {
          root.userData.animate(base+t);
          assert(panel.version>version, 'stale texture geometry');
          version=panel.version;
          const at=i=>vec().fromBufferAttribute(panel,i);
          if(t===times[1]) {
            if(repeat) assert(repeat.distanceTo(at(0))<.000001, 'seek drift');
            repeat=at(0);
          }
          // Transform to local page coordinates, metres, right edge at
          // x=0, finger side at z=0 and thumb side at z=-.0024.
          const x=at(2).sub(at(0)), y=at(8).sub(at(2)), z=x.clone().cross(y).normalize();
          const depth=at(2).sub(at(11));
          assert(x.length()>.1141&&x.length()<.1145&&Math.abs(y.length()-.1679)<.0002,'page size');
          assert(Math.abs(depth.dot(z)-.0024)<.0001&&Math.abs(x.dot(y))<.00003,'warped page');
          const frame=new T.Matrix4().makeBasis(x.normalize(),y.normalize(),z).setPosition(at(2)).invert();
          for(let i=0;i<360;i++) {
            const p=point(hand.vert+i).applyMatrix4(frame);
            edge=Math.min(edge,Math.hypot(Math.max(0,p.x),Math.max(0,p.z,-.0024-p.z)));
          }
          const knuckles=vec(), tips=[];
          for(let digit=0;digit<5;digit++) {
            const thumb=digit===4, width=thumb?11:10;
            const start=hand.vert+360+digit*200, count=thumb?209:200;
            const tip=centre(start+count-width,width);
            if(digit===0||thumb) {
              const centre=tip.clone().applyMatrix4(frame);
              if(t===0) grip[digit]=centre;
              if(t===arrival+pause/2) {
                const delta=centre.distanceTo(grip[digit]);
                if(thumb) thumbSlide=Math.min(thumbSlide,delta);
                else indexSlide=Math.min(indexSlide,delta);
              }
              if(t===times[1]) assert(centre.distanceTo(grip[digit])<.0001,'grip drifts');
            }
            if(!thumb) knuckles.add(centre(start+3*width,width));
            for(const prev of tips) spacing=Math.min(spacing,tip.distanceTo(prev));
            tips.push(tip);
            let gap=1;
            for(let j=0;j<count;j++) {
              const p=point(start+j).applyMatrix4(frame);
              if(p.x>0)continue;
              const distance=thumb?-.0024-p.z:p.z;
              gap=Math.min(gap,distance);
              if(thumb&&p.y>.087&&p.y<.144)margin=Math.min(margin,p.x+.1143*(1-.536));
            }
            maxGap=Math.max(maxGap,gap);
            penetration=Math.max(penetration,-gap);
          }
          const foreBase=centre(fore.vert,10);
          const joint=foreBase.clone().lerp(centre(fore.to/3-10,10),.19/.24);
          const bend=joint.clone().sub(foreBase).angleTo(knuckles.multiplyScalar(.25).sub(joint));
          wrist=Math.max(wrist,bend*180/Math.PI);
          const span=joint.distanceTo(at(8));
          if(previous) reach=Math.max(reach,Math.abs(span-previous));
          previous=span;
          poses++;
        }
        dispose(root);
        assert(released.size===3, 'leaked guide');
        actors++;
      }
      return {actors,poses,indexSlide,thumbSlide,wrist,reach,maxGap,penetration,spacing,margin,edge};
    }""")
    print(results)
    browser.close()
    assert results["actors"] == 14 and results["poses"] == 616
    assert results["indexSlide"] > .002 and results["thumbSlide"] > .002
    assert results["wrist"] < 40 and results["reach"] < .0001
    assert results["penetration"] < .0001 and results["maxGap"] < .00055
    assert results["spacing"] > .017 and results["margin"] > .0005
    assert results["edge"] > .0005
