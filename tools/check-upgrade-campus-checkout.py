"""Check real shoe plants, shop contact, wrists and eye rays in both editions."""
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
      for(const offset of [27,168]) for(const id of [70,71,72,73,78,80,81]){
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
        const pair=id!==78,home=pair?root.children[0]:root;
        home.traverse(n=>{if(n.geometry?.attributes.locks)body=n});
        const {position,stitch}=body.geometry.attributes;
        const {groups}=rigs.get(position.array);
        const point=i=>V().fromBufferAttribute(position,i);
        const {slant,length}=identity(roster[id].identity);
        const inner=-.12-.5*slant, zero=inner*(inner<0?length:1)-.046;
        const indices=[];
        for(let i=0;i<stitch.count;i++)if(stitch.getZ(i)===-2&&stitch.getZ(i-1)!==-2)indices.push(i);
        const group=name=>groups.find(g=>g.name===name);
        const period={70:8.22,71:8.22,72:8.91,73:8.91,78:7.47,80:9.16,81:9.16}[id];
        const fps=16, count=Math.ceil(period*fps);
        const mobile=home.getObjectByName('Mobile');
        const basket=home.getObjectByName('Basket');
        const bottle=home.getObjectByName('Bottle');
        const prop=mobile||basket||bottle;

        const arms=['R','L'].map(k=>({hand:group('Hand '+k),fore:group('Forearm '+k)}));
        const average=(start,n)=>{
          const v=V();
          for(let i=0;i<n;i++)v.add(point(start+i));
          return v.divideScalar(n);
        };
        const peer=pair&&root.children[1].userData.atCounter;
        check(!source.userData.duetSide&&!source.userData.upgradeAction,'source gained partner');
        check(!!root.userData.duetSide===pair&&root.userData.upgradeAction,'pair or action');
        check(indices.length===2,'eye surfaces missing');
        const beam=home.getObjectByName('Scan window');
        const code=home.getObjectByName('Barcode reflection');
        const checkout=root.getObjectByName('Contactless reader');
        check(!!checkout===(id===72||id===73),'wrong terminal');
        const r={index:offset+id,poses:count+1,wrist:0,speed:0,head:0,slip:0,sole:0,
            separation:1,gap:0,overlap:0,desk:0,miss:0,mutual:0,eyeSamples:0,contact:0,beam:0};
        let last,first,inv=new T.Matrix4();
        const shoes=groups.filter(g=>g.shoe);
        for(let j=0;j<=count;j++) {
          const t=j/fps,u=(t/period)%1;
          root.userData.animate(t);
          if(prop){
            prop.updateMatrix();
            inv.copy(prop.matrix).invert();
          }
          let height=bottle?.position.y-.111;
          if(height)r.low=Math.min(r.low??2,height);
          if(beam?.visible){
            check(code.visible,'missing reflection');
            const label=V().set(0,-.068,.042).applyMatrix4(bottle.matrix);
            check(Math.abs(label.x+.121)<.045&&Math.abs(label.y-1.056)<.019,'barcode missed');
            r.beam++;
          }
          if(id===78) {
              for(let j=0;j<48;j++){
                const v=V().set(.041*Math.sin(j),-.111,.041*Math.cos(j)).applyMatrix4(prop.matrix);
                if(v.z>.437)r.shelf=Math.max(r.shelf??0,1.076-v.y);
              }
            }
          if(mobile) {
            const x=V().set(0,.108,.007).applyMatrix4(mobile.matrix);
            r.mobileNear=Math.min(r.mobileNear??1,.528-x.z);
            for(const x of [-.037,.037])for(const y of [-.0315,.1215]){
              const point=V().set(x,y,.006).applyMatrix4(mobile.matrix);
              r.caseGap=Math.min(r.caseGap??1,.525-point.z);
            }
            if(u>.539&&u<.665) {
              const range=x.distanceTo(V().set(-.222,1.248,.528));
              r.mobileFar=Math.max(r.mobileFar??0,range);
            }
          }
          const k=42*72;
          const forward=point(k+36).sub(point(k)).normalize();
          const right=point(k+54).sub(point(k+18)).normalize();
          const up=forward.clone().cross(right).normalize();
          if(last)r.head=Math.max(r.head,last.angleTo(forward)*deg*fps);
          last=forward;
          const greeting=pair&&(u<.06||u>.865&&u<.987);
          const target=V();
          let watch=true;
          if(greeting)target.set(-peer.eyes.x,peer.eyes.y,1.084-peer.eyes.z);
          else if(id===78&&u>.21&&u<.35)target.set(0,.052,-.042).applyMatrix4(bottle.matrix);
          else if(id===78&&u>.53&&u<.685)target.set(.132,1.239,.475);
          else if(id>=80&&u>.201&&u<.351)target.set(id===81?-.127:.127,1.0131,id===81?.466:.618);
          else if(id>=80&&u>.569&&u<.697)target.set(id===80?-.127:.127,1.0131,id===80?.466:.618);
          else if(u>.517&&u<.608) {
            if(id===70||id===72)target.set(.221,id===72?1.241:1.179,.573);
            else if(id===71)target.set(-.221,1.189,.501);
            else if(id===73)target.set(-.222,1.249,.525);
            else watch=false;
          } else watch=false;
          if(watch){
            for(const i of indices){
              const top=point(i+12+275),bottom=point(i+12);
              if(top.distanceTo(bottom)<.0039)continue;
              const x=-stitch.getX(i+12)/10000,y=zero-stitch.getY(i)/10000;
              const ray=forward.clone().addScaledVector(right,x).addScaledVector(up,y);
              const error=ray.angleTo(target.clone().sub(top.lerp(bottom,.5)))*deg;
              if(greeting)r.mutual=Math.max(r.mutual,error);
              else r.miss=Math.max(r.miss,error);
              r.eyeSamples++;
            }
          }
          for(const shoe of shoes) {
            let sole=1;
            for(let i=shoe.vert;i<shoe.to/3;i++)sole=Math.min(sole,position.getY(i));
            r.sole=Math.max(r.sole,Math.abs(sole));
            const now=point(shoe.vert);
            shoe.initial??=now;
            r.slip=Math.max(r.slip,now.distanceTo(shoe.initial));
          }
          for(const {fore,hand} of arms) {
            const foreBase=average(fore.vert+10*15,15);
            const joint=average(fore.vert+14*15,15).lerp(average(fore.vert+15*15,15),.71);
            // The free hand and the register hand have different palms.
            const palm=stitch.getW(hand.vert)<-18000 ? average(hand.vert+122,20)
              : average(hand.vert+(hand.fingers?11*11:23*14),hand.fingers?11:23);
            const bend=joint.clone().sub(foreBase).angleTo(palm.clone().sub(joint))*deg;
            if(r.wrist<bend){r.wrist=bend;r.wristFrame=u;r.wristSide=hand.side}
            if(!hand.fingers) {
              const target=prop.position.clone();
              const actual=joint.clone().sub(foreBase).angleTo(target.sub(joint))*deg;
              r.flex=Math.max(r.flex??0,actual);
            }
            if(hand.last)r.speed=Math.max(r.speed,hand.last.distanceTo(palm)*fps);
            hand.last=palm;
            const xMax=id===78?.26:id>=80?.333:.415;
            for(let i=fore.vert;i<hand.to/3;i++){
              const v=point(i);
              if(mobile&&Math.abs(v.x+.222)<.054&&v.y>1.116&&v.y<1.276)
                r.terminal=Math.min(r.terminal??1,.525-v.z);
              if(Math.abs(v.x)<xMax&&v.z>(id===78?.437:id>=80?.283:.274)&&v.z<.79) {
                const gap=(id===78?1.076:id>=80?1.0131:.96)-v.y;
                if(gap>r.desk){r.desk=gap;r.deskSide=hand.side;r.deskIndex=i-hand.vert;r.deskFrame=u}
              }
            }
            if(id>=80&&hand.side===-1) {
              const a=id===81?.233:.619,b=id===81?.319:.691;
              if(u>a&&u<b) {
                let d=2,tip;
                for(let i=hand.fingers/3;i<hand.fingers/3+96;i++) {
                  const v=point(i);
                  if(v.y<d){d=v.y;tip=v}
                }
                r.touch=Math.max(r.touch??0,Math.abs(d-1.0131));
                r.contact++;
                r.xrange=[Math.min(r.xrange?.[0]??1,tip.x),Math.max(r.xrange?.[1]??-1,tip.x)];
                r.zrange=[Math.min(r.zrange?.[0]??1,tip.z),Math.max(r.zrange?.[1]??-1,tip.z)];
              }
            }
            if(!hand.fingers&&prop){
              const shell=v=>mobile?Math.max(Math.abs(v.x)-.037,Math.abs(v.y-.045)-.0765,Math.abs(v.z)-.006):
                basket?Math.hypot(v.x,v.y)-.015:Math.hypot(v.x,v.z)-.042;
              for(let i=hand.vert;i<hand.to/3;i++){
                const q=point(i).applyMatrix4(inv);
                r.overlap=Math.max(r.overlap,-shell(q));
              }
              const tips=[];
              for(let d=0;d<5;d++){
                const start=hand.vert+437+d*144;
                let dist=1;
                const tip=average(start+135,9);
                for(const prior of tips)r.separation=Math.min(r.separation,prior.distanceTo(tip));
                tips.push(tip);
                for(let i=start;i<start+144;i++)dist=Math.min(dist,shell(point(i).applyMatrix4(inv)));
                r.gap=Math.max(r.gap,dist);
              }
            }
          }
          if(j===3)first=point(arms[0].hand.vert+143);
        }
        root.userData.animate(3/fps);
        r.seek=first.distanceTo(point(arms[0].hand.vert+143));
        report.push(r);
        check(before.every((v,i)=>v===original.geometry.attributes.position.array[i]),'source modified');
        let released=!pair;
        if(pair)root.children[1].getObjectByName('Mouth lining').geometry.addEventListener('dispose',()=>released=true);
        dispose(root);
        check(released,'companion geometry retained');
        dispose(source);
      }
      return report;
    }""",args.ids)
    browser.close()
    for row in report:
        print(row)
    assert len(report)==(len(args.ids) or 14)
    for r in report:
        assert r['head']<135 and r['speed']<.45 and r['seek']<.000005
        assert r['eyeSamples']>10 and r['mutual']<1.1 and r['miss']<3
        assert r['desk']<.0001 and r['sole']<.0001 and r['slip']<.0001
        assert r['overlap']<.0001 and r['gap']<.0005 and r['separation']>.016
        # On a wide cylindrical grip the palm wraps around the tool. Measure
        # forearm deviation to its grip axis and record knuckle sweep too.
        assert r.get('flex',r['wrist'])<25 and r['wrist']<38
        if r['index'] in (97,99,238,240):
            assert r['beam']>=2 and abs(r['low']-.966)<.0001
        if r['index'] in (100,241):
            assert r['terminal']>.002 and r['caseGap']>.004 and r['mobileFar']<.026
        if r['index'] in (105,246):
            assert r['shelf']<.0001
        if r['index'] in (107,108,248,249):
            assert r['touch']<.0001 and r['contact']>7
            assert all(-.187<x<-.06 for x in r['xrange'])
            assert all(.439<z<.489 for z in r['zrange'])
