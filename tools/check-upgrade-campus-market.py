"""Inspect the actual animated market samples, hands, eyes and liquid in both editions."""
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
      const {market}=await import('../upgrades/campus-market.js');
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

        const visitor=new T.Vector3(market[role].visitor,1.635,1.836);
        // Use the cap or the actual liquid plane on the turned sample.
        function aim(u) {
          if(u>.76&&u<.973)return visitor;
          if(u>.18&&u<.36||u>.468&&u<.645) {
            const first=role===93||role===95?0:1;
            const obj=utensils[u>.4?1-first:first];
            const top=obj.getObjectByName('Liquid')?.geometry.attributes.position;
            const cap=obj.getObjectByName('Safety cap');
            const point=new T.Vector3(0,cap?cap.position.y+.0115:.04,0);
            if(top)point.fromBufferAttribute(top,top.count-1);
            return point.applyQuaternion(obj.quaternion).add(obj.position);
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
              stats[t>.4?'second':'first']++;stats.workMiss=max(stats.workMiss,miss);
            }
          }
        }
        return {read,stats};
      }
      const results=[],actions=new Set();
      for(const [index,row] of cast.entries()) {

        if(!['Uni','Sip Academy'].includes(row.tab)||!/-9[2-7][.]webp$/.test(row.image))continue;
        const role=Number(row.image.slice(-7,-5));
        const root=await revision(row,new AbortController().signal);
        const {groups,positions:P,indices:I}=rig;
        if(!root.userData.upgradeAction)throw Error('Missing demonstration');
        actions.add(root.userData.upgradeAction);
        const utensils=['Market drink','Market pairing'].map(name=>root.getObjectByName(name));
        const {seconds}=market[role];
        const cues={92:['Pulp','Peel'],93:['Safety cap','Safety cap'],94:['Crema','Coffee beans'],
          95:['Safety cap','Liquid'],96:['Bubbles','Liquid'],97:['Safety cap','Stoneware']};
        cues[role].forEach((cue,i)=>{
          if(!utensils[i]?.getObjectByName(cue))throw Error('Missing '+cue+' '+index);
        });
        // Read separate strips from each real grip (palm, four fingers,
        // thumb). Archived and current meshes can have different density.
        function strips(name) {
          const g=groups.find(gr=>gr.name===name),out=[];
          // The peel grip shares vertices between the palm and digits.
          // Wrist angles use ring seven of the palm. Clearance uses all ten.
          if(role===92 && name==='Hand L') {
            const digits=Array.from({length:5},(_,i)=>({first:g.vert+209+96*i,n:8,rows:i===4?11:12}));
            return [{first:g.vert,n:1,rows:182,sewn:true},...digits];
          }
          for(let j=g.start;j<g.end;) {
            const first=I[j],n=max(I[j+1],I[j+2])-first;
            if(n<=0)throw Error('Bad hand strip');
            let rows=1;
            do {j+=n*6;rows++;} while(j<g.end&&I[j]===first+(rows-1)*n);
            out.push({first,n,rows});
          }
          return out;
        }
        function ring({first,n,rows,sewn},fraction) {
          if(sewn){first+=122;n=20;rows=1;}
          const point=new T.Vector3(),start=first+n*Math.round(fraction*(rows-1));
          for(let i=start;i<start+n;i++)point.add(v.fromArray(P,3*i));
          return point.multiplyScalar(1/n);
        }
        const arms=utensils.map((obj,j)=>{
          const side=j?'L':'R';
          const hand=strips('Hand '+side), fore=strips('Forearm '+side)[0];
          if(hand.length!==6)throw Error('Missing grip fingers '+index+' '+JSON.stringify(hand).slice(0,450));

          const pos=obj.getObjectByName('Liquid')?.geometry.attributes.position;
          const rim=obj.getObjectByName('Rim');
          const shape=obj.getObjectByName('Sealed bottle')||obj.getObjectByName('Peel')
            ||obj.getObjectByName('Cup')||obj.getObjectByName('Roast tin')||obj.getObjectByName('Stoneware');
          const geo=shape.geometry;geo.computeBoundingBox();
          const r=geo.boundingBox.max.x,high=geo.boundingBox.max.y;
          const round=j&&role===92;
          return {obj,hand,fore,pos,rim,r,high,round};
        });
        const head=groups.find(g=>g.name==='Portrait');
        const torso=groups.find(g=>g.name==='Work shirt apron');
        let overlap=0,contact=0,separation=1,thumb=1,space=1;
        let wrist=0,arm=0,level=0,lip=1,nose=1,speed=0,spin=0;
        let breath=1,palm=0,restSpan=0,clearance=1;
        const gaze=sight(root,role,utensils),dt=1/12,frames=Math.ceil(seconds/dt);
        const initial=[];
        for(let k=0;k<=frames;k++){
          const u=k*dt/seconds%1;
          root.userData.animate(k*dt);
          gaze.read(u,dt);
          const [a,b]=utensils;
          separation=min(separation,b.position.x-a.position.x-.084);
          for(const [j,{obj,hand,fore,pos,rim,r,high,round}] of arms.entries()) {
            inv.copy(obj.quaternion).invert();
            const elbow=ring(fore,5/18),joint=ring(fore,14/18).lerp(ring(fore,15/18),.71);
            const target=j?ring(hand[0],.72):obj.position;
            const angle=joint.clone().sub(elbow).angleTo(target.clone().sub(joint))*180/Math.PI;
            wrist=max(wrist,angle);
            if(k===0)restSpan+=Math.abs(elbow.x);
            // Keep the elbow centre more than a sleeve radius from the apron.
            for(let i=torso.from;i<torso.to;i+=3){
              clearance=min(clearance, v.fromArray(P,i).distanceTo(elbow));
            }
            if(!j){
              const knuckle=ring(hand[0],14/18).sub(obj.position).applyQuaternion(inv);
              spin=max(spin,Math.abs(Math.atan2(knuckle.x,knuckle.z)+1.38));
            }
            arm=max(arm,Math.abs(joint.distanceTo(elbow)-.264));
            if(k)speed=max(speed,joint.distanceTo(arms[j].last)/dt);
            arms[j].last=joint.clone();
            const tips=[];
            for(const [d,{first,n,rows}] of hand.entries()) {
              let gap=1;
              for(let i=first;i<first+n*rows;i++) {
                v.fromArray(P,3*i).sub(obj.position).applyQuaternion(inv);
                if(round&&Math.abs(v.y)>.0419)continue;
                const rad=round?.0408*Math.sqrt(1-(v.y/.0419)**2)*(1+.069*v.y/.0419):r;
                const actual=hypot(v.x,v.z)-rad;
                gap=min(gap,actual);
                overlap=max(overlap,-actual);
              }
              if(d===0)palm=max(palm,gap);
              else {
                contact=max(contact,gap);
                const tip=ring(hand[d],1);
                for(const t of tips)thumb=min(thumb,t.distanceTo(tip));
                tips.push(tip);
              }
            }
            if(pos){
              const center=v.fromBufferAttribute(pos,pos.count-1).applyQuaternion(obj.quaternion).y;
              for(let i=0;i<pos.count;i++)if(pos.getY(i)>pos.getY(pos.count-1)-.021){
                v.fromBufferAttribute(pos,i).applyQuaternion(obj.quaternion);
                level=max(level,Math.abs(v.y-center));
                lip=min(lip,rim.position.y-pos.getY(i));
              }
            }
            const top=high+(obj.getObjectByName('Safety cap')?.002:0);
            for(let i=head.from;i<head.to;i+=3){
              v.fromArray(P,i).sub(obj.position).applyQuaternion(inv);
              const d=hypot(max(0,hypot(v.x,v.z)-r),max(0,v.y-top));
              nose=min(nose,d);
              if(role===94&&!j&&u>.58&&u<.637)breath=min(breath,hypot(hypot(v.x,v.z)-r,v.y-high));
            }
            for(let i=torso.from;i<torso.to;i+=3){
              v.fromArray(P,i).sub(obj.position).applyQuaternion(inv);
              space=min(space,hypot(v.x,v.z)-r);
            }
            if(k===3)initial.push([ring(hand[1],1),obj.position.clone()]);
          }
        }
        root.userData.animate(3*dt);
        arms.forEach(({obj,hand},j)=>{
          if(obj.position.distanceTo(initial[j][1])>.000001||
             ring(hand[1],1).distanceTo(initial[j][0])>.00001)throw Error('Unstable seek '+index);
        });
        if(!P.every(Number.isFinite))throw Error('Invalid coordinates '+index);
        results.push({index,frames,...gaze.stats,wrist,arm,speed,contact,spin,palm,
          restSpan,clearance,overlap,separation,thumb,space,level,lip,nose,breath});
        dispose(root);
      }
      if(actions.size!==6)throw Error('Repeated actions');
      return results;
    }""")
    browser.close()
    assert len(readings)==12
    for row in readings:
        print(row['index'], {k:round(v,5) for k,v in row.items() if k!='index'})
    for r in readings:
        assert min(r['first'],r['second'],r['far']) >= 18
        assert r['workMiss'] < 1.4 and r['farMiss'] < 1.1
        assert 10 < r['headSpeed'] < 94 and 10 < r['eyeSpeed'] < 136
        assert r['wrist'] < 26 and r['arm'] < .003 and .10 < r['speed'] < .58
        assert r['contact'] < .00035 and r['overlap'] < .0004 and r['palm'] < .003
        assert r['spin'] < .001 and r['thumb'] > .014 and r['separation'] > .08
        assert r['space'] > .075 and r['lip'] > .005 and r['level'] < .0011
        assert .456 < r['restSpan'] < .61 and r['clearance'] > .055
        assert r['nose'] > .007
        if r['index'] in (121,262):
            assert .008 < r['breath'] < .026
