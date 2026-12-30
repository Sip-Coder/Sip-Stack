"""Probe booking contact, bell and desk clearance, gestures and eye rays on both campuses."""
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
      for(const offset of [27,168]) for(const id of [98]){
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
        check(root.getObjectByName('Dining register')&&root.userData.upgradeAction,'missing booking');
        const shoes=groups.filter(g=>g.shoe);
        check(shoes.length===2,'expected two grounded shoes');
        let sole=0, slip=0, stand=0, bell=1, contact=0, line=0,restGap=0;
        const arms=['R','L'].map(k=>({hand:group('Hand '+k),fore:group('Forearm '+k)}));
        const average=(start,n)=>{
          const v=V();
          for(let i=0;i<n;i++)v.add(point(start+i));
          return v.divideScalar(n);
        };
        const duration=11.32;
        let wrist=0, speed=0, high=0, across=0, head=0, low=2, separation=1;
        let gap=0, overlap=0, miss=0, readings=0, previous, samples=0;
        const fps=24,count=Math.ceil(duration*fps);
        const save=[];
        for(let j=0;j<=count;j++) {
          const t=j/fps;
          root.userData.animate(t);
          for(const shoe of shoes){
            let lowest=Infinity;
            for(let k=shoe.vert;k<shoe.to/3;k++)lowest=Math.min(lowest,point(k).y);
            sole=Math.max(sole,Math.abs(lowest));
            const pos=point(shoe.vert);
            shoe.initial??=pos;
            slip=Math.max(slip,pos.distanceTo(shoe.initial));
          }
          for(const [index,arm] of arms.entries()) {
            const {fore,hand}=arm;
            const foreBase=average(fore.vert+10*15,15);
            const joint=average(fore.vert+14*15,15).lerp(average(fore.vert+15*15,15),.71);
            const palm=index?average(hand.vert+122,20):average(hand.vert+11*12,11);
            const bend=joint.clone().sub(foreBase).angleTo(palm.clone().sub(joint))*deg;
            wrist=Math.max(wrist,bend);
            if(arm.previous) speed=Math.max(speed,arm.previous.distanceTo(palm)*fps);
            arm.previous=palm;
            const tips=[];
            for(let k=0;k<5;k++) {
              const start=hand.vert+209+k*96;
              const w=8, size=k===4?88:96;
              const tip=average(start+size-w,w);
              for(const other of tips)separation=Math.min(separation,tip.distanceTo(other));
              tips.push(tip);
              if(index===0&&k===1) {high=Math.max(high,tip.y);low=Math.min(low,tip.y)}
              if(index===1&&k===1)across=Math.max(across,tip.x);
            }
            let closest=Infinity,pad,minimum=Infinity;
            for(let k=fore.vert;k<hand.to/3;k++) {
              const v=point(k);
              if(v.z>.266 && v.z<.69 && Math.abs(v.x)<.49) {
                const d=Math.min(.49-Math.abs(v.x),v.z-.266,.69-v.z,1.003-v.y);
                stand=Math.max(stand,d);
                if(v.y<1.102)bell=Math.min(bell,Math.hypot(v.x-.373,v.z-.54)-.067);
              }
              if(Math.abs(v.x+.129)<.155&&Math.abs(v.z-.479)<.164){
                overlap=Math.max(overlap,1.023-v.y);
                minimum=Math.min(minimum,v.y);
                if(k>=hand.fingers/3&&k<hand.fingers/3+96&&v.y<closest){closest=v.y;pad=v}
              }
            }
            if(index===0&&(t<2.22||t>6.1))restGap=Math.max(restGap,Math.abs(1.023-minimum));
            if(index===0&&t>=3.68&&t<=4.6){
              contact++;
              gap=Math.max(gap,Math.abs(closest-1.023));
              check(pad,'no index on page');
              line=Math.max(line,Math.abs(pad.z-.479));
            }
          }
          const k=42*72;
          const forward=point(k+36).sub(point(k)).normalize();
          const right=point(k+54).sub(point(k+18)).normalize();
          const up=forward.clone().cross(right).normalize();
          if(previous)head=Math.max(head,previous.angleTo(forward)*deg*fps);
          previous=forward;
          if(j===2)save.push(point(arms[0].hand.vert+100),point(k));
          let aim;
          if(t>3.2&&t<4.61)
            aim=new T.Vector3(-.212+.137*T.MathUtils.smoothstep(t,3.6,4.49),1.023,.476);
          if(t>1&&t<2||t>5.6&&t<6.3||t>8.8&&t<9.8)aim=new T.Vector3(-.056+.042*Math.sin(1.75*t),1.58,1.51);
          if(t>7.08&&t<7.85)aim=new T.Vector3(2.194+.042*Math.sin(1.75*t),1.41,1.64);
          if(!aim)continue;
          for(const i of indices) {
            const top=point(i+12+275),bottom=point(i+12);
            if(top.distanceTo(bottom)<.0039)continue;
            const x=-stitch.getX(i+12)/10000,y=zero-stitch.getY(i)/10000;
            const ray=forward.clone().addScaledVector(right,x).addScaledVector(up,y);
            const error=ray.angleTo(aim.clone().sub(top.lerp(bottom,.5)))*deg;
            if(aim.y<1.1)readings++;
            samples++;
            miss=Math.max(miss,error);
          }
        }
        root.userData.animate(2/fps);
        check(save[0].distanceTo(point(arms[0].hand.vert+100))<.00001&&save[1].distanceTo(point(42*72))<.00001,'seek');
        const results={index:id+offset, wrist,speed,high,low,across,head,separation,gap,overlap,miss,readings,samples,stand,contact,sole,slip,line,bell,restGap};
        report.push(results);
        dispose(root);
      }
      return report;
    }""")
    browser.close()
    assert len(report)==2
    for r in report:
        print(r)
        assert r['sole']<.0001 and r['slip']<.00001
        assert r['contact']>=20 and r['gap']<.0001 and r['overlap']<.0001 and r['line']<.008
        assert r['restGap']<.0001 and r['stand']==0 and r['bell']>.01 and r['separation']>.016
        assert r['wrist']<24 and r['across']>.62 and r['speed']<1 and r['head']<115
        assert r['samples']>150 and r['readings']>45 and r['miss']<2
