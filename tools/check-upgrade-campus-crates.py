"""Check real shoe plants, case contact, wrists and eye rays in both editions."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument("ids",nargs="*",type=int)
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    report = page.evaluate("""async ids => {
      const {revision}=await import('../upgrades/revision.js');
      const {goods}=await import('../upgrades/campus-goods.js');
      const {model,dispose}=await import('./models.js');
      const {identity}=await import('../campus/identity.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const T=await import('three');
      const roster=await (await fetch('./campus-data/roster.json')).json();
      const rigs=new WeakMap();
      let legs;
      for(const key of ['createCrew','createVisitor','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const spec=key==='fromMesh' ? args[0].spec : args[0];
          spec.inspectStride=feet=>{legs=feet};
          const rig=build(...args);
          rigs.set(rig.positions,rig);
          return rig;
        };
      }
      const V=()=>new T.Vector3(),deg=180/Math.PI;
      const report=[];
      for(const offset of [27,168]) for(const id of [36,42,46,66]){
        if(ids.length&&!ids.includes(offset+id))continue;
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
        const box=root.getObjectByName('Delivery case'),bench=root.getObjectByName('Receiving stand');
        check(box&&bench&&root.userData.upgradeAction,'missing case or action');
        check(indices.length===2,'missing eyes');
        const {period,offset:delay,width,marks,track,rake}=goods[id];
        const shoes=groups.filter(g=>g.shoe);
        check(legs&&shoes.length===2,'missing planted stride');
        const arms=['R','L'].map(k=>({hand:group('Hand '+k),fore:group('Forearm '+k)}));
        const average=(start,n)=>{
          const v=V();
          for(let i=0;i<n;i++)v.add(point(start+i));
          return v.divideScalar(n);
        };

        let wrist=0,speed=0,rise=0,head=0,low=2,separation=1,gap=0,overlap=0,miss=0;
        let sole=0,slip=0,foot=0,drift=0,error=0,peak=0,travel=0,legSpeed=0;
        let clear=1,space=1,previous,through=0,rest=0;
        let airborne=0,prelift=-1,release=1;
        const light=bench.getObjectByName('Dispatch indicator');
        const scan=bench.getObjectByName('Scan line');
        check((id===66)===!!light,'scanner on wrong job');
        let sweeps=0,ok=0;
        const shaft=V().set(0,Math.cos(rake),Math.sin(rake));
        const axis=v=>Math.hypot(Math.abs(v.x)-width,v.z*shaft.y-v.y*shaft.z);
        const fps=18,count=Math.ceil(period*fps),inverse=new T.Matrix4();
        const save=[],readings=marks.map(()=>0),swings={'1':0,'-1':0};
        const prev={}, base=-delay+period;
        const torso=group('Work shirt apron');
        const channels=[0,0,0,0,0];
        for(let j=0;j<=count;j++) {
          const t=base+j/fps;
          const u=j/(period*fps)%1;
          root.userData.animate(t);
          low=Math.min(low,box.position.y);
          rise=Math.max(rise,box.position.y);
          inverse.copy(box.matrix).invert();
          const room=box.parent.position.z;
          if(j===0)travel=room;
          if(j===Math.floor(.5*period*fps))travel=room-travel;
          let floor=1;
          for(const shoe of shoes) {
            const s=shoe.side,old=prev[s];
            const {x,z,ay,az,kx,ky,kz,hx,hy,hz,sn,cs,planted}=legs[s];
            const heel=V().set(x,ay,az),knee=V().set(kx,ky,kz),hip=V().set(hx,hy,hz);
            error=Math.max(error,Math.abs(knee.distanceTo(hip)-38.32),
              Math.abs(knee.distanceTo(heel)-38.32));
            knee.z+=100*room;
            const anchor=V().set(x*.01,0,room+(z-(sn<0?-6.37:18.31)*(1-cs))*.01);
            let y=1;
            for(let k=shoe.vert;k<shoe.to/3;k++)y=Math.min(y,position.getY(k));
            if(planted)sole=Math.max(sole,Math.abs(y));
            foot=Math.max(foot,y);floor=Math.min(floor,y);
            const flat=planted&&Math.abs(sn)<1e-6;
            const marker=point(shoe.vert);marker.z+=room;
            if(old) {
              if(old.flat&&flat)slip=Math.max(slip,old.marker.distanceTo(marker));
              if(old.planted&&!planted)swings[s]++;
              if(old.planted&&planted)drift=Math.max(drift,anchor.distanceTo(old.anchor));
              legSpeed=Math.max(legSpeed,knee.distanceTo(old.knee)*fps*.01);
            }
            prev[s]={planted,anchor,knee,flat,marker};
          }
          sole=Math.max(sole,Math.abs(floor));
          // Base corners stay above the platform during the approach and
          // sit flat, in one fixed place, through the inspection.
          for(const x of [-.242,.242])for(const z of [-.1345,.1345]) {
            const corner=V().set(x,-.107,z).applyMatrix4(box.matrix);
            through=Math.max(through,bench.position.y-corner.y);
            if(u>.392&&u<.6) {
              rest=Math.max(rest,corner.distanceTo(V().set(x,bench.position.y,bench.position.z+z-room)));
            }
          }
          for(let k=torso.vert;k<torso.to/3;k++) {
            const a=point(k).applyMatrix4(inverse);
            clear=Math.min(clear,Math.hypot(Math.max(0,Math.abs(a.x)-.255),
              Math.max(0,Math.abs(a.y+.019)-.088),Math.max(0,Math.abs(a.z)-.147)));
          }
          const supported=box.position.y-.107<=bench.position.y+.000001;
          for(const [index,arm] of arms.entries()) {
            const {fore,hand}=arm,side=index?1:-1;
            // The distal thumb ring slides up the handle as pressure eases.
            // Check both the unsupported case and the last frame on the stand.
            const along=average(hand.vert+1013+13*9,9).applyMatrix4(inverse).dot(shaft);
            if(!j)arm.loaded=along;
            const relief=along-arm.loaded;
            if(!supported) {
              airborne=Math.max(airborne,Math.abs(relief));
              if(arm.supported)prelift=Math.max(prelift,Math.abs(arm.relief));
            }
            if(u>.45&&u<.54)release=Math.min(release,relief);
            arm.supported=supported;
            arm.relief=relief;
            const foreBase=average(fore.vert+10*15,15);
            const joint=average(fore.vert+14*15,15).lerp(average(fore.vert+15*15,15),.71);
            const palm=average(hand.vert+23*14,23);
            const bend=joint.clone().sub(foreBase).angleTo(palm.clone().sub(joint))*deg;
            wrist=Math.max(wrist,bend);
            palm.z+=room;
            if(arm.previous)speed=Math.max(speed,arm.previous.distanceTo(palm)*fps);
            arm.previous=palm;
            const tips=[];
            for(let k=0;k<5;k++) {
              const start=hand.vert+437+k*144;
              const tip=average(start+135,9);
              for(const other of tips)separation=Math.min(separation,tip.distanceTo(other));
              tips.push(tip);
              let d=1;
              for(let i=start;i<start+144;i++) {
                const v=point(i).applyMatrix4(inverse);
                d=Math.min(d,axis(v)-.015);
              }
              gap=Math.max(gap,d);
              channels[k]=Math.max(channels[k],d);
            }
            for(let k=hand.vert;k<hand.to/3;k++) {
              const v=point(k).applyMatrix4(inverse);
              overlap=Math.max(overlap,.015-axis(v));
              space=Math.min(space,side*v.x-.258,.0545-Math.abs(v.y));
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
          if(scan?.visible) {
            const center=scan.position.clone().add(bench.position);
            center.z-=room;center.applyMatrix4(inverse);
            check(Math.abs(center.x)<.001&&Math.abs(center.z-.151)<.001&&center.y<-.017&&center.y>-.038,
              'scan misses printed label');
            sweeps++;
          }
          if(light?.material.color.getHex()===0x34eb95)ok++;
          if(u<.355||u>.634||u>track&&u<track+(id===66?.091:.065))continue;
          if(id===42&&u>.506&&u<.573)continue;
          const idx=u<track?0:id===42&&u>.573?2:1;
          const aim=V().fromArray(marks[idx]).applyMatrix4(box.matrix);
          if(id===66&&idx===1) {
            aim.copy(light.position).add(bench.position);
            aim.z-=room;
          }
          for(const i of indices) {
            const top=point(i+12+275),bottom=point(i+12);
            if(top.distanceTo(bottom)<.0039)continue;
            const x=-stitch.getX(i+12)/10000,y=zero-stitch.getY(i)/10000;
            const ray=forward.clone().addScaledVector(right,x).addScaledVector(up,y);
            const error=ray.angleTo(aim.clone().sub(top.lerp(bottom,.5)))*deg;
            readings[idx]++;
            miss=Math.max(miss,error);
          }
        }
        root.userData.animate(base+2/fps);
        check(save[0].distanceTo(point(arms[0].hand.vert+100))<.00001&&save[1].distanceTo(point(42*72))<.00001,'seek');
        check(!source.userData.upgradeAction&&!source.getObjectByName('Delivery case'),'source modified');
        check(before.every((v,i)=>v===original.geometry.attributes.position.array[i]),'source positions changed');
        report.push({index:id+offset,wrist,speed,rise:rise-low,head,peak,separation,gap,overlap,channels,
          airborne,prelift,release,
          through,rest,miss,readings,clear,space,sole,drift,slip,sweeps,ok,swings,error,travel,legSpeed,foot,poses:count+1});
        dispose(source);
        dispose(root);
      }
      return report;
    }""",args.ids)
    browser.close()
    assert len(report)==(len(args.ids) or 8)
    for r in report:
        print(r)
    for r in report:
        assert r['swings']=={'1':2,'-1':2} and .27<r['travel']<.36
        assert r['sole']<.00001 and r['slip']<.00001 and r['drift']<.00001
        assert r['foot']>.03 and r['legSpeed']<1 and r['error']<.00001
        assert r['speed']<.82 and r['head']<133 and r['peak']<56 and r['wrist']<20
        assert r['separation']>.016 and r['rise']>.07 and r['space']>.001
        assert min(r['readings'])>=5 and r['miss']<3
        assert r['clear']>.02 and r['gap']<.0004 and r['overlap']<.0001
        assert r['airborne']<.00001 and 0<=r['prelift']<.00001 and .0014<r['release']<.0016
        assert r['through']<.0001 and r['rest']<.0001
        if r['index'] in (93,234):
            assert r['sweeps']>9 and r['ok']>5
