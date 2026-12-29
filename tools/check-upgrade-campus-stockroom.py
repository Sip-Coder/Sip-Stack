"""Check real shoe plants, freight contact, wrists and eye rays in both editions."""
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
      const {shopJobs}=await import('../upgrades/campus-stockroom.js');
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
      for(const offset of [27,168]) for(const id of [74,75,76,77,82]){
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

        const item=root.getObjectByName('Shelf bottle'),jack=id===82;
        const truck=root.getObjectByName(jack?'Pallet jack':'Case dolly');
        const garment=root.getObjectByName('Safety vest');
        const shirt=groups.find(g=>g.shirt);
        const onTop=garment?.geometry.attributes.position;
        check(Boolean(truck)===Boolean(garment),'safety wear');
        const tool=item||truck?.getObjectByName('Rubber grip');
        check(tool&&root.userData.upgradeAction&&legs,'missing task, grip or legs');
        const {period,step,lead}=shopJobs[id];
        const wheels=truck?.children.filter(n=>n.name==='Caster');
        if(truck)check(wheels.length===4&&truck.getObjectByProperty('isInstancedMesh',true)
          &&truck.children.at(-1).children.find(n=>n.name.endsWith(" cases")).count===(jack?36:4),'wrong freight');
        const caseHeight=root.getObjectByName('Receiving pallet');
        const shoes=groups.filter(g=>g.shoe);
        const arms=['R','L'].map(k=>({hand:group('Hand '+k),fore:group('Forearm '+k)}));
        const average=(start,n)=>{
          const p=V();
          for(let i=0;i<n;i++)p.add(point(start+i));
          return p.divideScalar(n);
        };
        let wrist=0,speed=0,head=0,separation=1,gap=0,overlap=0,miss=0;
        let sole=0,slip=0,foot=0,drift=0,error=0,peak=0,travel=0,legSpeed=0;
        let space=1,previous,through=0,rest=0,rotation=0,free=1;
        const fps=15,count=Math.ceil(period*fps);
        const save=[],readings=[0,0],swings={'1':0,'-1':0};
        const prev={},base=0;
        const v=V();
        const channels=[0,0,0,0,0];
        let smallest=1,largest=0,extension=0,axial=0,bendAt=0,missAt=0;
        let faceError=0,post=1,heel=1,near=1,seat=1,handleSpin=0;
        for(let j=0;j<=count;j++) {
          const t=j/fps,u=t/period%1;
          root.userData.animate(t);
          const room=body.parent.position.z;
          const center=tool.position;
          if(garment&&j%3===0){
            const I=rigs.get(position.array).indices;
            const width=Math.max(I[shirt.start+1],I[shirt.start+2])-shirt.vert;
            for(let i=0;i<onTop.count;i++) {
              const y=Math.floor(i/(width+1)),x=i%(width+1);
              const k=shirt.vert+width*y+x%width;
              const d=v.fromBufferAttribute(onTop,i).distanceTo(point(k));
              smallest=Math.min(d,smallest);largest=Math.max(d,largest);
            }
          }
          if(item) {
            if(u>.47&&u<.525)faceError=Math.max(faceError,Math.abs(item.rotation.y-Math.PI/2));
            axial=Math.max(axial,Math.abs(item.rotation.y-Math.PI/2));
            const step=Math.max(.85,center.x<-.025&&center.z>.405?1.12:0);
            through=Math.max(through,step+.111-center.y);
            if(u<.08||u>.922)rest=Math.max(rest,Math.abs(center.y-.961));
            if(u>.422&&u<.59)rest=Math.max(rest,Math.abs(center.y-1.231));
          } else {
            for(const wheel of wheels)rotation=Math.max(rotation,Math.abs(room-.059*wheel.rotation.x));
            if(jack&&u>.419&&u<.575)rest=Math.max(rest,Math.abs(caseHeight.position.y));
          }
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

          if(item){
            // The unobstructed aisle, spare stock and occupied shelf spot
            // must remain clear of feet and both raised arms.
            for(const shoe of shoes)for(let k=shoe.vert;k<shoe.to/3;k++)
              heel=Math.min(heel,.356-position.getZ(k));
            for(const arm of arms)for(const g of [arm.fore,arm.hand])
              for(let k=g.vert;k<g.to/3;k++) {
                const x=position.getX(k),y=position.getY(k),z=position.getZ(k);
                const d=Math.max(.85-y,y-1.155,0);
                near=Math.min(near,Math.hypot(d,Math.max(0,Math.hypot(x-.302,z-.63)-.042)));
                const b=Math.max(1.12-y,y-1.425,0);
                post=Math.min(post,Math.hypot(b,Math.max(0,Math.hypot(x+.395,z-.539)-.042)));
                seat=Math.min(seat,Math.hypot(Math.max(0,Math.abs(x+.289)-.222),
                  Math.max(0,Math.abs(y-1.101)-.019),Math.max(0,Math.abs(z-.537)-.092)));
              }
          }
          for(const [index,arm] of arms.entries()) {
            const {fore,hand}=arm;
            if(index&&item){
              for(let k=hand.vert;k<hand.to/3;k++) {
                const p=point(k);
                free=Math.min(free,Math.hypot(Math.max(0,.356-p.z),Math.max(0,p.y-.85),
                  Math.max(0,p.x-.459)),Math.hypot(p.x-.302,p.z-.63)-.043);
              }
              continue;
            }
            const elbow=average(fore.vert+15*5,15);
            const joint=average(fore.vert+15*14,15).lerp(average(fore.vert+15*15,15),.71);
            extension=Math.max(extension,Math.abs(joint.distanceTo(elbow)-.264));
            const target=center.clone();
            if(truck)target.x=(index?1:-1)*(jack?.143:.155);
            const bend=joint.clone().sub(elbow).angleTo(target.clone().sub(joint))*deg;
            if(bend>wrist){wrist=bend;bendAt=u;}
            const palm=average(hand.vert+23*14,23);
            if(item){
              const a=Math.atan2(palm.x-center.x,palm.z-center.z)+Math.PI;
              handleSpin=Math.max(handleSpin,Math.abs(a-(id===74?.585:.485)-item.rotation.y));
            }
            palm.z+=room;
            if(arm.previous)speed=Math.max(speed,arm.previous.distanceTo(palm)*fps);
            arm.previous=palm;
            const tips=[];
            for(let d=0;d<5;d++){
              const start=hand.vert+437+d*144;
              const tip=average(start+135,9);
              for(const other of tips)separation=Math.min(separation,tip.distanceTo(other));
              tips.push(tip);
              let dist=1;
              for(let i=start;i<start+144;i++){
                v.fromBufferAttribute(position,i).sub(center);
                dist=Math.min(dist,item?Math.hypot(v.x,v.z)-.04242:Math.hypot(v.y,v.z)-.023);
              }
              if(!item||u>.14&&u<.37||u>.63&&u<.84){
                gap=Math.max(gap,dist);
                channels[d]=Math.max(channels[d],dist);
              }
            }
            for(let k=hand.vert;k<hand.to/3;k++){
              v.fromBufferAttribute(position,k).sub(center);
              const d=item?Math.hypot(v.x,v.z)-.04242:Math.hypot(v.y,v.z)-.023;
              overlap=Math.max(overlap,-d);
              if(!item)space=Math.min(space,.226-Math.abs(v.x));
              else space=Math.min(space,v.y+.111);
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

          let aim,idx=0;
          if(item){
            if(u>.395&&u<.607) {
              if(u<.47||u>.535)continue;
              aim=V().set(-.185,1.078,.44);idx=1;
            } else aim=center.clone().add(V().set(0,.165,0));
          } else if(u>.4&&u<.5) {
            aim=V().set(jack?.131:.131*lead,jack?.981:.637,jack?.7885:.6615);idx=1;
          } else if(u<.268||u>.632)aim=V().set(-.29*lead,1.62,1.83-room);
          else continue;
          for(const i of indices) {
            const top=point(i+12+275),bottom=point(i+12);
            if(top.distanceTo(bottom)<.0039)continue;
            const x=-stitch.getX(i+12)/10000,y=zero-stitch.getY(i)/10000;
            const ray=forward.clone().addScaledVector(right,x).addScaledVector(up,y);
            const error=ray.angleTo(aim.clone().sub(top.lerp(bottom,.5)))*deg;
            readings[idx]++;
            if(error>miss){miss=error;missAt=u;}
          }
        }
        root.userData.animate(base+2/fps);
        check(save[0].distanceTo(point(arms[0].hand.vert+100))<.00001&&save[1].distanceTo(point(42*72))<.00001,'seek');
        check(Array.from(position.array).every(Number.isFinite),'invalid posed coordinates');
        check(!source.userData.upgradeAction&&!source.getObjectByName('Shelf bottle'),'source modified');
        check(before.every((v,i)=>v===original.geometry.attributes.position.array[i]),'source positions changed');

        report.push({index:id+offset,smallest,largest,axial,faceError,post,heel,near,seat,handleSpin,extension,wrist,bendAt,speed,head,peak,separation,gap,overlap,channels,
          through,rest,miss,missAt,readings,space,free,sole,drift,slip,rotation,swings,error,travel,legSpeed,foot,poses:count+1});
        dispose(source);
        dispose(root);
      }
      return report;
    }""",args.ids)
    browser.close()
    assert len(report)==(len(args.ids) or 10)
    for r in report:
        print(r['index'],{k:round(v,5) if isinstance(v,float) else v for k,v in r.items()})
    for r in report:
        assert r['extension']<.003 and r['wrist']<26 and r['speed']<.72
        assert r['head']<104 and r['peak']<53
        assert min(r['readings'])>10 and r['miss']<1.8
        assert r['gap']<.0004 and r['overlap']<.0001 and r['space']>.016
        assert r['separation']>.016 and r['free']>.065
        assert r['sole']<.00001 and r['drift']<.00001 and r['slip']<.00001
        assert r['error']<.00001 and r['legSpeed']<1
        assert r['through']<.0001 and r['rest']<.0001
        if r['index'] in (101,103,242,244):
            assert r['swings']=={'1':0,'-1':0}
            assert r['handleSpin']<.001 and r['faceError']<.043 and r['axial']>.36
            assert min(r['post'],r['near'],r['seat'],r['heel'])>.038
        else:
            assert .003<r['smallest']<=r['largest']<.014
            assert r['swings']=={'1':2,'-1':2} and r['foot']>.03
            assert .25<abs(r['travel'])<.32 and r['rotation']<.0001
            assert (r['travel']<0)==(r['index'] in (109,250))
