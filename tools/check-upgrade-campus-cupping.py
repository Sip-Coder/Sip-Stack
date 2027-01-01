"""Audit sample handling, visual fixation and fluid levels in both campus editions."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    readings = page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js'), {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const T=await import('three'), {min,max,hypot}=Math;
      let rig;
      for(const key of ['createCrew','fromMesh']) {
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>rig=build(...args);
      }
      const v=new T.Vector3(), inv=new T.Quaternion();
      // The shader receives the fitted iris in each eye's stitch stream.
      // Reconstruct rays from those offsets and posed skull diameters. Do
      // not consult the pose controller or its requested direction.
      const {identity}=await import('../campus/identity.js');
      const roster=await (await fetch('./campus-data/roster.json')).json();
      function sight(root,role,utensils) {
        let body;
        root.traverse(n=>{if(n.geometry?.attributes.position?.array===rig.positions)body=n;});
        const {stitch,position}=body.geometry.attributes,eyes=[];
        const {slant,length}=identity(roster[role].identity);
        const inner=-.12-.5*slant,zero=inner*(inner<0?length:1)-.046;
        for(let i=0;i<stitch.count;i++)if(stitch.getZ(i)===-2&&stitch.getZ(i-1)!==-2)eyes.push(i);
        if(eyes.length!==2)throw Error('Missing pupils '+role+' '+JSON.stringify(eyes));
        const point=i=>new T.Vector3().fromBufferAttribute(position,i);
        const degrees=180/Math.PI;
        let prior;
        const last=[];
        const stats={headSpeed:0,eyeSpeed:0,first:0,second:0,far:0,workMiss:0,farMiss:0};
        const visitor=new T.Vector3(0,1.66,1.68);
        // The last vertex is the centre of the meniscus on the posed cup.
        function aim(u) {
          if(u>9.78&&u<10.65)return visitor;
          if(u>.92&&u<3.61||u>4.53&&u<8.26) {
            const first=[45,48,55].includes(role)?1:0;
            const glass=utensils[u>4?1-first:first];
            const top=glass.getObjectByName('Sample surface').geometry.attributes.position;
            return new T.Vector3().fromBufferAttribute(top,top.count-1)
              .applyQuaternion(glass.quaternion).add(glass.position);
          }
        }
        function read(t,dt) {
          const k=42*72;
          const forward=point(k+36).sub(point(k)).normalize();
          const right=point(k+54).sub(point(k+18)).normalize();
          const up=forward.clone().cross(right).normalize();
          if(prior)stats.headSpeed=max(stats.headSpeed,prior.angleTo(forward)*degrees/dt);
          prior=forward;
          const target=aim(t);
          for(const [side,i] of eyes.entries()) {
            const x=-stitch.getX(i+12)/10000, y=zero-stitch.getY(i)/10000;
            const ray=forward.clone().addScaledVector(right,x).addScaledVector(up,y).normalize();
            if(last[side])stats.eyeSpeed=max(stats.eyeSpeed,last[side].angleTo(ray)*degrees/dt);
            last[side]=ray;
            const top=point(i+12+275),bottom=point(i+12);
            if(!target||top.distanceTo(bottom)<.0039)continue;
            const miss=ray.angleTo(target.clone().sub(top.lerp(bottom,.5)))*degrees;
            if(target===visitor) {
              stats.far++;stats.farMiss=max(stats.farMiss,miss);
            } else {
              stats[t>4?'second':'first']++;stats.workMiss=max(stats.workMiss,miss);
            }
          }
        }
        return {read,stats};
      }
      const results=[],actions=new Set();
      for(const [index,row] of cast.entries()) {
        if(!['Uni','Sip Academy'].includes(row.tab)||!/-(40|43|45|48|55|59|63|65)[.]webp$/.test(row.image)) continue;
        const role=Number(row.image.slice(-7,-5)), root=await revision(row,new AbortController().signal);
        const {groups,positions:P,indices:I}=rig;
        if(!root.userData.upgradeAction) throw Error('Missing batch action');
        actions.add(root.userData.upgradeAction);
        const tool=name=>root.getObjectByName(name);
        const utensils=[tool('Sample A'),tool('Sample B')];
        const sealed=[43,45,55,65].includes(role);
        const tempo={40:.91,43:.97,45:1.04,48:.88,55:.94,59:1.02,63:.92,65:1}[role];
        const r=sealed?.0163:.0056;
        // Read separate strips from each real grip (palm, four fingers,
        // thumb). Archived and current meshes can have different density.
        function strips(name) {
          const g=groups.find(gr=>gr.name===name),out=[];
          // The palm web is indexed, while each digit retains 16 rings.
          if(name.startsWith('Hand '))return [
            {first:g.vert,n:23,rows:19},
            ...Array.from({length:5},(_,digit)=>({first:g.vert+437+144*digit,n:9,rows:16,digit}))
          ];
          for(let j=g.start;j<g.end;) {
            const first=I[j],n=max(I[j+1],I[j+2])-first;
            if(n<=0)throw Error('Bad hand strip');
            let rows=1;
            do {j+=n*6;rows++;} while(j<g.end&&I[j]===first+(rows-1)*n);
            out.push({first,n,rows});
          }
          return out;
        }
        function ring({first,n,rows,digit},fraction) {
          const point=new T.Vector3(),start=first+n*Math.round(fraction*(rows-1));
          for(let i=start;i<start+n;i++){
            // The three welded side vertices reference the preceding ray.
            const j=i-start;
            const shared=digit>0&&digit<4&&!fraction&&j>0&&j<4;
            point.add(v.fromArray(P,3*(shared?first-144+9-j:i)));
          }
          return point.multiplyScalar(1/n);
        }
        const arms=utensils.map((obj,j)=>{
          const side=j?'L':'R';
          const hand=strips('Hand '+side), fore=strips('Forearm '+side)[0];
          if(hand.length!==6)throw Error('Missing grip fingers '+index+' '+JSON.stringify(hand).slice(0,450));
          const pos=obj.getObjectByName('Sample surface').geometry.attributes.position;
          const skin=obj.geometry.attributes.position;
          if(sealed&&!obj.getObjectByName('Sample lid'))throw Error('Unsealed lab vial');
          return {obj,hand,fore,pos,skin};
        });
        let worstGap=-1,minGap=1,bend=0,speed=0,stretch=0,level=0,wall=1,nose=1;
        let separation=1,drift=0,thumb=1,heel=1,tilt=0,apronGap=1,breath=1;
        let width=0, reach=0, fingerError=0,pad=1;
        let padGap=0,opposition=1,pinkyDrop=1,restTravel=0,swirlTravel=0,seekError=0;
        let carryBend=0,offerPressure=Infinity;
        const poses=[],rest=utensils.map(o=>o.position.clone());
        // Compare both vessels and every posed finger at the same absolute
        // time after traversing the performance in the opposite direction.
        function capture(){
          return arms.map(({obj,hand})=>{
            obj.updateMatrix();
            const first=hand[0].first*3;
            return {matrix:obj.matrix.toArray(),points:P.slice(first,3*(hand[5].first+144))};
          });
        }
        const head=groups.find(g=>g.name==='Portrait');
        const apron=groups.find(g=>g.name==='Work shirt apron');
        const gaze=sight(root,role,utensils),dt=1/12;
        for(let k=0;k*dt*tempo<11.82;k++) {
          const u=k*dt*tempo;
          root.userData.animate(k*dt,dt);
          poses.push(capture());
          gaze.read(u,dt);
          let gapX=0;
          for(const [j,{obj,hand,fore,pos,skin}] of arms.entries()) {
            inv.copy(obj.quaternion).invert();
            const knuckle=ring({first:hand[0].first+309,n:24,rows:1},0).sub(obj.position).applyQuaternion(inv);
            drift=max(drift,Math.abs(knuckle.z)/hypot(knuckle.x,knuckle.z));
            if(role===63&&u<2.24){
              const travel=hypot(obj.position.x-rest[j].x,obj.position.z-rest[j].z);
              if(j)restTravel=max(restTravel,travel);
              // A is at full lift, before the approach to the nose.
              else if(u>1.30&&u<1.56)
                swirlTravel=max(swirlTravel,hypot(obj.position.x+.116,obj.position.z-.453));
            }
            // Check the distal pads separately from the knuckles. The thumb
            // opposes the palm across the shaft and the pinky sits below ring.
            const local=s=>ring(s,12/15).sub(obj.position).applyQuaternion(inv);
            const thumbPad=local(hand[5]);
            thumbPad.y=knuckle.y=0;
            opposition=min(opposition,-thumbPad.normalize().dot(knuckle.normalize()));
            pinkyDrop=min(pinkyDrop,local(hand[3]).y-local(hand[4]).y);
            let padRadius=0,samples=0;
            for(const digit of hand.slice(1)){
              let contact=Infinity;
              for(let i=11*digit.n;i<digit.rows*digit.n;i++){
                v.fromArray(P,3*(digit.first+i)).sub(obj.position).applyQuaternion(inv);
                const distance=hypot(v.x,v.z);
                contact=min(contact,distance-r);
                padRadius+=distance;
                samples++;
              }
              padGap=max(padGap,contact);
            }
            // Mean radial pad compression relative to the same hand at rest.
            if(!k)arms[j].relaxed=padRadius/samples;
            if(u>9.7&&u<10.3&&j===Number([45,48,55].includes(role)))
              offerPressure=min(offerPressure,arms[j].relaxed-padRadius/samples);
            const elbow=ring(fore,3/11),wrist=ring(fore,9/11);
            const outward=Math.abs(elbow.x);
            width=max(width,outward);
            if(u>3.7 && u<4.55)reach=max(reach,outward);
            if(k)speed=max(speed,wrist.distanceTo(arms[j].last)/dt);
            arms[j].last=wrist.clone();
            stretch=max(stretch,Math.abs(wrist.distanceTo(elbow)-.264));
            const angle=wrist.clone().sub(elbow).angleTo(obj.position.clone().sub(wrist))*180/Math.PI;
            bend=max(bend,angle);
            if(role!==63||j||u<1.56||u>3.83)carryBend=max(carryBend,angle);
            // Strip centrelines, each from its metacarpal to its tip.
            // The wider vials must not extend the shorter outer fingers.
            if(k%12===0) {
              const paths=hand.slice(1).map(s=>Array.from({length:s.rows},(_,n)=>ring(s,n/(s.rows-1))));
              for(const [i,path] of paths.slice(0,4).entries()){
                const length=path.reduce((a,b,i)=>i?a+b.distanceTo(path[i-1]):0,0);
                const nominal=[.0718,.0767,.0704,.0537][i]*(role===43||role===48?1.1:1);
                fingerError=max(fingerError,Math.abs(length-nominal));
              }
              for(const index of paths[0].slice(3))for(const thumb of paths[4].slice(3))
                pad=min(pad,index.distanceTo(thumb));
            }
            let edge=1;
            for(const [d,{first,n,rows}] of hand.entries()) {
              let gap=Infinity;
              for(let i=first;i<first+n*rows;i++) {
                v.fromArray(P,3*i).sub(obj.position).applyQuaternion(inv);
                if(Math.abs(v.y)<.055)gap=min(gap,hypot(v.x,v.z)-r);
                if(hypot(v.x,v.z)<.037&&!sealed) {
                  heel=min(heel,v.y+.056);
                  if(d===5)thumb=min(thumb,.058-v.y);
                }
              }
              worstGap=max(worstGap,gap);
              minGap=min(minGap,gap);
            }
            const top=v.fromBufferAttribute(pos,pos.count-1).applyQuaternion(obj.quaternion).y;
            for(let i=0;i<pos.count;i++) {
              if(pos.getY(i)<(sealed?.064:.092))continue;
              v.fromBufferAttribute(pos,i).applyQuaternion(obj.quaternion);
              level=max(level,Math.abs(v.y-top));
              wall=min(wall,(sealed?.095:.14)-pos.getY(i));
            }
            tilt=max(tilt,1-v.set(0,1,0).applyQuaternion(obj.quaternion).y);
            for(let i=0;i<skin.count;i++) {
              v.fromBufferAttribute(skin,i).applyQuaternion(obj.quaternion).add(obj.position);
              edge=min(edge,(j?1:-1)*v.x);
            }
            gapX+=edge;
            for(let i=head.from;i<head.to;i+=3) {
              v.fromArray(P,i).sub(obj.position).applyQuaternion(inv);
              const d=max(0,hypot(v.x,v.z)-(sealed?.017:.037));
              nose=min(nose,hypot(d,max(0,v.y-(sealed?.128:.156))));
              if(role===63&&!j&&u>2.46&&u<2.92)
                breath=min(breath,hypot(v.y-.156,hypot(v.x,v.z)-.0333));
            }
            if(apron)for(let i=apron.from;i<apron.to;i+=3) {
              v.fromArray(P,i).sub(obj.position).applyQuaternion(inv);
              apronGap=min(apronGap,hypot(v.x,v.z)-.037);
            }
          }
          separation=min(separation,gapX);
        }
        for(let k=poses.length-1;k>=0;k--){
          root.userData.animate(k*dt,0);
          capture().forEach(({matrix,points},i)=>{
            const expected=poses[k][i];
            for(let n=0;n<16;n++)seekError=max(seekError,Math.abs(matrix[n]-expected.matrix[n]));
            for(let n=0;n<points.length;n++)seekError=max(seekError,Math.abs(points[n]-expected.points[n]));
          });
        }
        results.push({index,role,padGap,opposition,pinkyDrop,restTravel,swirlTravel,seekError,reverse:poses.length,
          carryBend,offerCompressionMM:1000*offerPressure,
          width,reach,fingerError,pad,...gaze.stats,bend,stretch,minGap,worstGap,speed,separation,drift,
          thumb,heel,tilt,apronGap,level,wall,nose,breath});
        dispose(root);
      }
      if(actions.size!==8)throw Error('Repeated actions');
      return results;
    }""")
    browser.close()
    assert len(readings)==16
    for row in readings:
        print(row['index'], {k:round(v,5) for k,v in row.items() if k!='index'})
        # Each measured palm and digit approaches the handle. Vial labels
        # stay aligned with the wrist during tilt and pressure changes.
        assert -.0001 < row['minGap'] <= row['worstGap'] < .0004
        assert row['drift'] < .003
        assert row['padGap'] < .0004 and row['opposition'] > .3 and row['pinkyDrop'] > .015
        assert row['seekError'] < .000001 and row['reverse'] > 130
        assert row['carryBend'] < 24.5
        if row['role'] == 55:
            assert abs(row['offerCompressionMM']) < .001
        else:
            assert .005 < row['offerCompressionMM'] < .05
        assert row["fingerError"] < .005 and row["pad"] > .016
        assert row['first'] > 34 and row['second'] > 45 and row['far'] >= 13
        assert row['workMiss'] < 2.3 and row['farMiss'] < .97
        assert 2 < row['headSpeed'] < 90 and 5 < row['eyeSpeed'] < 145
        assert .08 < row['speed'] < .58 and row['bend'] < 28 and row['stretch'] < .003
        # Include the slight rise of the meniscus against the vessel.
        # Lateral distance from the body midline in the paired hold and
        # throughout the arc. Check both this and wrist bend above.
        assert .18 < row['reach'] < .318 and row['width'] < .344
        assert row['wall'] > .005 and row['tilt'] > .035 and row['level'] < .0011
        assert row['thumb'] > .004 and row['heel'] > .006 and row['separation'] > .04
        assert row['apronGap'] > .09 and row['nose'] > .008
        if row['role'] == 63:
            assert .009 < row['breath'] < .028
            assert row['restTravel'] < .002 and row['swirlTravel'] > .02
