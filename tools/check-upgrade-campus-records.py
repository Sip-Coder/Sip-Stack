"""Check ledger grips and the actual eye rays at two printed records per role."""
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
      const {model,dispose}=await import('./models.js');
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
      for(const offset of [27,168]) for(const id of [61,67,68,83]){
        const row=cast[offset+id];
        const source=await model(row,new AbortController().signal);
        source.userData.animate(.95);
        let original;
        source.traverse(n=>{if(rigs.has(n.geometry?.attributes.position?.array))original=n});
        const before=original.geometry.attributes.position.array.slice();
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
        check(book&&book.getObjectByName('Record binding'),'missing binding');
        check(root.userData.upgradeAction&&root.userData.action,'missing comparison labels');
        check(indices.length===2,'missing eyes');
        const accessory=root.getObjectByName(id===68?'Tie bar':'Pocket pen');
        check(accessory,'missing uniform detail');
        const arms=['R','L'].map(k=>({hand:group('Hand '+k),fore:group('Forearm '+k)}));
        const average=(start,n)=>{
          const v=V();
          for(let i=0;i<n;i++)v.add(point(start+i));
          return v.divideScalar(n);
        };
        // Times refer to the two settled readings in the performance.
        const [duration,markers]=({
          61:[7.42,[[.83,1,2,707,156],[.83,3.96,4.82,823,234]]],
          67:[9.61,[[.24,1.37,2.16,698,169],[.24,4.61,6.05,827,251]]],
          68:[10.32,[[1.47,2.99,3.78,745,135],[1.47,4.39,5.11,745,245]]],
          83:[9.07,[[.71,.97,1.58,708,151],[.71,4.93,5.69,815,234]]]
        })[id];
        let wrist=0, speed=0, rise=0, head=0, low=2, separation=1;
        let gap=0, overlap=0, miss=0, readings=[0,0], previous, angle=0;
        const fps=12, count=Math.ceil(duration*fps),inverse=new T.Matrix4();
        const save=[];
        let clearance=1,thumb=0,peak=0;
        const nearby=groups.filter(g=>/shirt|apron|blouse|Forearm/.test(g.name));
        for(let j=0;j<=count;j++) {
          const t=j/fps;
          root.userData.animate(t);
          low=Math.min(low,book.position.y);
          rise=Math.max(rise,book.position.y);
          inverse.copy(book.matrix).invert();
          // Closest posed shirt, apron and forearm vertices to the case.
          if(j%4===0)for(const g of nearby)for(let i=g.vert;i<g.to/3;i++) {
            const v=point(i).applyMatrix4(inverse);
            clearance=Math.min(clearance,Math.hypot(Math.max(0,Math.abs(v.x)-.127),
              Math.max(0,Math.abs(v.y)-.0955),Math.max(0,Math.abs(v.z)-.018))-.005);
          }
          for(const arm of arms) {
            const {fore,hand}=arm;
            const foreBase=average(fore.vert+10*15,15);
            const joint=average(fore.vert+14*15,15).lerp(average(fore.vert+15*15,15),.71);
            const palm=average(hand.vert+23*14,23);
            const bend=joint.clone().sub(foreBase).angleTo(palm.clone().sub(joint))*deg;
            wrist=Math.max(wrist,bend);
            if(arm.previous) speed=Math.max(speed,arm.previous.distanceTo(palm)*fps);
            arm.previous=palm;
            const tips=[];
            for(let k=0;k<5;k++) {
              const start=hand.vert+437+k*144;
              const w=9, size=144;
              const tip=average(start+size-w,w);
              for(const other of tips)separation=Math.min(separation,tip.distanceTo(other));
              tips.push(tip);
              if(k===4) {
                const y=tip.applyMatrix4(inverse).y;
                arm.min=Math.min(arm.min??1,y);
                arm.max=Math.max(arm.max??-1,y);
                thumb=Math.max(thumb,arm.max-arm.min);
              }
              let d=1;
              for(let i=start;i<start+size;i++) {
                const v=point(i).applyMatrix4(inverse);
                if(Math.abs(v.x)<.127&&Math.abs(v.y)<.0955) d=Math.min(d,(k===4?-v.z:v.z)-.023);
              }
              gap=Math.max(gap,d);
            }
            for(let k=hand.vert;k<hand.to/3;k++) {
              const v=point(k).applyMatrix4(inverse);
              overlap=Math.max(overlap,.005-Math.hypot(Math.max(0,Math.abs(v.x)-.127),
                Math.max(0,Math.abs(v.y)-.0955),Math.max(0,Math.abs(v.z)-.018)));
            }
          }
          const k=42*72;
          const forward=point(k+36).sub(point(k)).normalize();
          const right=point(k+54).sub(point(k+18)).normalize();
          const up=forward.clone().cross(right).normalize();
          if(previous)head=Math.max(head,previous.angleTo(forward)*deg*fps);
          peak=Math.max(peak,Math.asin(-forward.y)*deg);
          previous=forward;
          if(j===2)save.push(point(arms[0].hand.vert+100),point(k));
          const idx=markers.findIndex(([offset,a,b])=>{
            const u=(t+offset)%duration;return u>a&&u<b;
          });
          if(idx<0)continue;
          const [,,,x,y]=markers[idx];
          const aim=new T.Vector3(.264*(.5-(x/1024-.505)/.49),.201*((1-y/512-.257)/.735-.5),-.023)
            .applyMatrix4(book.matrix);
          const normal=new T.Vector3(0,0,-1).transformDirection(book.matrix);
          for(const i of indices) {
            const top=point(i+12+275),bottom=point(i+12);
            if(top.distanceTo(bottom)<.0039)continue;
            const x=-stitch.getX(i+12)/10000,y=zero-stitch.getY(i)/10000;
            const ray=forward.clone().addScaledVector(right,x).addScaledVector(up,y);
            const error=ray.angleTo(aim.clone().sub(top.lerp(bottom,.5)))*deg;
            readings[idx]++;
            angle=Math.max(angle,normal.angleTo(top.sub(aim))*deg);
            miss=Math.max(miss,error);
          }
        }
        root.userData.animate(2/fps);
        check(save[0].distanceTo(point(arms[0].hand.vert+100))<.00001&&save[1].distanceTo(point(42*72))<.00001,'seek');
        check(!source.userData.upgradeAction&&!source.getObjectByName('Campus ledger'),'source modified');
        check(before.every((v,i)=>v===original.geometry.attributes.position.array[i]),'source positions changed');
        report.push({index:id+offset,wrist,speed,rise:rise-low,head,separation,gap,overlap,miss,angle,readings,clearance,thumb,peak,poses:count+1});
        dispose(source);
        dispose(root);
      }
      return report;
    }""")
    browser.close()
    assert len(report)==8
    for r in report:
        print(r)
    for r in report:
        assert r['speed'] < .61 and r['head'] < 128 and r['wrist'] < 15
        assert r['separation'] > .016 and r['rise'] > .07
        assert min(r['readings']) >= 9 and r['miss'] < 4 and r['angle'] < 28
        assert r['gap'] < .0004 and r['overlap'] < .00005
        assert r['clearance'] > .014 and .002 < r['thumb'] < .007
        assert r['peak'] < 57
