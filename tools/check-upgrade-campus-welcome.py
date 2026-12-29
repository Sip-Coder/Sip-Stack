"""Probe hand geometry, ledger contact, directions and eye rays on both campuses."""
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
    report = page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {identity}=await import('../campus/identity.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const T=await import('three');
      const roster=await (await fetch('./campus-data/roster.json')).json();
      const rigs=new WeakMap();
      for(const key of ['createCrew','createVisitor','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const rig=build(...args);
          rigs.set(rig.positions,rig);
          return rig;
        };
      }
      const V=()=>new T.Vector3(),deg=180/Math.PI;
      const report=[];
      for(const offset of [27,168]) for(const id of [31,32,33]){
        const row=cast[offset+id];
        const root=await revision(row,new AbortController().signal);
        const check=(ok,why)=>{if(!ok)throw Error(row.name+' '+why)};
        let body;
        root.traverse(n=>{if(n.geometry?.attributes.locks)body=n});
        const {position,stitch}=body.geometry.attributes;
        const {groups}=rigs.get(position.array);
        const point=i=>V().fromBufferAttribute(position,i);
        const {slant,length}=identity(roster[id].identity);
        const inner=-.12-.5*slant, zero=inner*(inner<0?length:1)-.046;
        const indices=[];
        for(let i=0;i<stitch.count;i++)if(stitch.getZ(i)===-2&&stitch.getZ(i-1)!==-2)indices.push(i);
        const group=name=>groups.find(g=>g.name===name);
        const book=root.getObjectByName('Campus ledger');
        const pin=root.getObjectByName('Compass pin');
        check(root.userData.upgradeAction&&root.userData.action,'missing comparison labels');
        if(id>31)check(pin,'missing compass pin');
        const arms=['R','L'].map(k=>({hand:group('Hand '+k),fore:group('Forearm '+k)}));
        const average=(start,n)=>{
          const v=V();
          for(let i=0;i<n;i++)v.add(point(start+i));
          return v.divideScalar(n);
        };
        const duration=[7.46,8.58,8.93][id-31];
        let wrist=0, speed=0, high=0, across=0, head=0, low=2, separation=1;
        let gap=0, overlap=0, miss=0, readings=0, previous, samples=0;
        const fps=12, count=Math.ceil(duration*fps),inverse=new T.Matrix4();
        const save=[];
        for(let j=0;j<=count;j++) {
          const t=j/fps;
          root.userData.animate(t);
          if(book)inverse.copy(book.matrix).invert();
          for(const [index,arm] of arms.entries()) {
            const {fore,hand}=arm;
            const foreBase=average(fore.vert+10*15,15);
            const joint=average(fore.vert+14*15,15).lerp(average(fore.vert+15*15,15),.71);
            const palm=book?average(hand.vert+23*14,23):average(hand.vert+11*12,11);
            const bend=joint.clone().sub(foreBase).angleTo(palm.clone().sub(joint))*deg;
            wrist=Math.max(wrist,bend);
            if(arm.previous) speed=Math.max(speed,arm.previous.distanceTo(palm)*fps);
            arm.previous=palm;
            const tips=[];
            for(let k=0;k<5;k++) {
              const start=book?hand.vert+437+k*144:hand.vert+209+k*96;
              const w=book?9:8, size=book?144:k===4?88:96;
              const tip=average(start+size-w,w);
              for(const other of tips)separation=Math.min(separation,tip.distanceTo(other));
              tips.push(tip);
              if(index===0&&k===1) {high=Math.max(high,tip.y);low=Math.min(low,tip.y)}
              if(index===1&&k===1)across=Math.max(across,tip.x);
              if(book) {
                let d=1;
                for(let i=start;i<start+size;i++) {
                  const v=point(i).applyMatrix4(inverse);
                  if(Math.abs(v.x)<.127&&Math.abs(v.y)<.0955) d=Math.min(d,(k===4?-v.z:v.z)-.023);
                }
                gap=Math.max(gap,d);
              }
            }
            if(book) {
              for(let k=hand.vert;k<hand.to/3;k++) {
                const v=point(k).applyMatrix4(inverse);
                overlap=Math.max(overlap,.005-Math.hypot(Math.max(0,Math.abs(v.x)-.127),
                  Math.max(0,Math.abs(v.y)-.0955),Math.max(0,Math.abs(v.z)-.018)));
              }
            }
          }
          const k=42*72;
          const forward=point(k+36).sub(point(k)).normalize();
          const right=point(k+54).sub(point(k+18)).normalize();
          const up=forward.clone().cross(right).normalize();
          if(previous)head=Math.max(head,previous.angleTo(forward)*deg*fps);
          previous=forward;
          if(j===2)save.push(point(arms[0].hand.vert+100),point(k));
          // Recover the two printed route markers from the UV layout of
          // the back cover, and check the gaze at stable points of the scan.
          let aim;
          if(book){
            const u=(t+.936)%8.93;
            if(u>1.08&&u<1.22||u>2.42&&u<3||u>6&&u<6.4){
              const [x,y]=u<1.22?[690,100]:[848,201];
              aim=new T.Vector3(.264*(.5-(x/1024-.505)/.49),.201*((1-y/512-.257)/.735-.5),-.023)
                .applyMatrix4(book.matrix);
            }
          } else if(id===32&&t>1.19&&t<2) {
            aim=new T.Vector3(2.35,1.41,2.47);
          } else if(id===31&&t>1&&t<2) {
            aim=new T.Vector3(0,1.575,1.92);
          }
          if(!aim)continue;
          for(const i of indices) {
            const top=point(i+12+275),bottom=point(i+12);
            if(top.distanceTo(bottom)<.0039)continue;
            const x=-stitch.getX(i+12)/10000,y=zero-stitch.getY(i)/10000;
            const ray=forward.clone().addScaledVector(right,x).addScaledVector(up,y);
            const error=ray.angleTo(aim.clone().sub(top.lerp(bottom,.5)))*deg;
            if(book)readings++;
            samples++;
            miss=Math.max(miss,error);
          }
        }
        root.userData.animate(2/fps);
        check(save[0].distanceTo(point(arms[0].hand.vert+100))<.00001&&save[1].distanceTo(point(42*72))<.00001,'seek');
        const results={index:id+offset, wrist,speed,high,low,across,head,separation,gap,overlap,miss,readings,samples,pin:!!pin};
        report.push(results);
        dispose(root);
      }
      return report;
    }""")
    browser.close()
    assert len(report)==6
    for r in report:
        print(r)
        assert r['speed'] < 2 and r['head'] < 130 and r['wrist'] < 15
        assert r['separation'] > .016 and r['samples'] >= 12 and r['miss'] < 4
        if r['index'] in [58,199]:
            assert r['high'] > 1.48 and r['low'] < .83
        if r['index'] in [59,200]:
            assert r['across'] > .62 and r['high'] < 1.28
        if r['index'] in [60,201]:
            assert r['readings'] >= 16 and r['gap'] < .0004 and r['overlap'] < .00005
