"""Audit the studio batch vessels, hands and binocular fixation on both campuses."""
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
        const stats={headSpeed:0,eyeSpeed:0,near:0,far:0,workMiss:0,farMiss:0};
        const visitor=new T.Vector3(0,1.66,1.68);
        const raycaster=new T.Raycaster();
        function aim(t) {
          const phase=(t+role*.116)%10.43;
          if(phase>8.61&&phase<9.29)return visitor;
          if(phase>7.66&&phase<10.31)return;
          const surface=root.getObjectByName('Stirred surface'), a=utensils[0];
          surface.updateWorldMatrix(true,false);
          const axis=new T.Vector3(0,1,0).applyQuaternion(a.quaternion);
          raycaster.set(a.position.clone().addScaledVector(axis,.54),axis.negate());
          return raycaster.intersectObject(surface,false)[0].point;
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
              stats.near++;stats.workMiss=max(stats.workMiss,miss);
            }
          }
        }
        return {read,stats};
      }
      const results=[],actions=new Set();
      for(const [index,row] of cast.entries()) {
        if(!['Uni','Sip Academy'].includes(row.tab)||!/-(37|47|54|64)[.]webp$/.test(row.image)) continue;
        const role=Number(row.image.slice(-7,-5)), root=await revision(row,new AbortController().signal);
        const {groups,positions:P,indices:I}=rig;
        if(!root.userData.upgradeAction) throw Error('Missing batch action');
        actions.add(root.userData.upgradeAction);
        const tool=name=>root.getObjectByName(name);
        const paddle=tool('Paddle'), utensils=[paddle,paddle];
        const grips={37:[.682,.441],47:[.669,.428],54:[.667,.425],64:[.674,.429]}[role];
        // Read separate strips from each real grip (palm, four fingers,
        // thumb). Archived and current meshes can have different density.
        function strips(name) {
          const g=groups.find(gr=>gr.name===name),out=[];
          // The welded hand uses the same palm and finger vertex slots,
          // but the index buffer now also bridges the five roots.
          if(name.startsWith('Hand '))return [
            {first:g.vert,n:23,rows:19},
            ...Array.from({length:5},(_,i)=>({first:g.vert+437+144*i,n:9,rows:16}))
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
        function ring({first,n,rows},fraction) {
          const point=new T.Vector3(),start=first+n*Math.round(fraction*(rows-1));
          for(let i=start;i<start+n;i++)point.add(v.fromArray(P,3*i));
          return point.multiplyScalar(1/n);
        }
        const arms=utensils.map((obj,j)=>{
          const side=j?'L':'R';
          const hand=strips('Hand '+side), fore=strips('Forearm '+side)[0];
          if(hand.length!==6)throw Error('Missing grip fingers '+index+' '+JSON.stringify(hand).slice(0,450));
          return {obj,hand,fore,offset:grips[j]};
        });
        const level=tool('Stirred surface'),pot=tool('Open vessel'), matrix=new T.Matrix4();
        const solids=tool({37:'Grape skins',47:'Grist',54:'Tea leaves',64:'Calyces'}[role]);
        const radius=level.geometry.parameters.outerRadius-.001;
        const tray=pot.geometry;
        tray.computeBoundingBox();
        const base=tray.boundingBox.min.y, lip=tray.boundingBox.max.y;
        let contact=0,feet=0;
        for(const support of pot.children) if(support.isInstancedMesh&&support!==solids) {
          support.geometry.computeBoundingBox();
          for(let j=0;j<support.count;j++) {
            support.getMatrixAt(j,matrix);
            const box=support.geometry.boundingBox.clone().applyMatrix4(matrix);
            if(Math.abs(box.min.y)<1e-5) feet++;
            if(Math.abs(box.max.y-base)<1e-5)contact++;
          }
        }
        if(!feet||!contact)throw Error('Missing support '+feet+'/'+contact);
        let worstGap=-1,minGap=1,bend=0,speed=0,stretch=0,wall=1,depth=1,crest=0,low=0;
        const point=new T.Vector3(),head=groups.find(g=>g.name==='Portrait');
        let face=1,sweep=0,wake=0,bottom=2,high=0,grainDepth=0,handHeight=2,body=1;
        const gaze=sight(root,role,utensils),dt=1/15;
        const apron=groups.find(g=>g.name==='Work shirt apron');
        if(!apron)throw Error('Cannot test waist clearance');
        const blade=paddle.children.filter(m=>m.name==='Mash rake');
        const ends=[paddle,...blade].map(m=>m.geometry.attributes.position);
        for(let k=0;k<162;k++) {
          root.userData.animate(k*dt,dt);
          gaze.read(k*dt,dt);
          for(const [j,{obj,hand,fore,offset}] of arms.entries()) {
            inv.copy(obj.quaternion).invert();
            point.set(0,offset,0).applyQuaternion(obj.quaternion).add(obj.position);
            const elbow=ring(fore,3/11),wrist=ring(fore,9/11);
            if(k&&arms[j].last)speed=max(speed,wrist.distanceTo(arms[j].last)/dt);
            arms[j].last=wrist.clone();
            stretch=max(stretch,Math.abs(wrist.distanceTo(elbow)-.264));
            bend=max(bend,wrist.sub(elbow).angleTo(point.sub(arms[j].last))*180/Math.PI);
            for(const {first,n,rows} of hand) {
              let gap=Infinity;
              for(let i=first;i<first+n*rows;i++) {
                v.fromArray(P,3*i).sub(obj.position).applyQuaternion(inv);
                if(Math.abs(v.y-offset)<.06)gap=min(gap,hypot(v.x,v.z)-.018);
                handHeight=min(handHeight,P[3*i+1]-lip);
              }
              worstGap=max(worstGap,gap);
              minGap=min(minGap,gap);
            }
          }
          for(let i=head.from;i<head.to;i+=3) {
            v.fromArray(P,i).sub(paddle.position).applyQuaternion(inv);
            face=min(face,hypot(v.x,max(0,v.y-grips[0]-.109),v.z)-.023);
          }
          for(let i=apron.from;i<apron.to;i+=3) {
            if(P[i+1]>lip) continue;
            body=min(body,hypot(P[i],P[i+2]-pot.position.z)-radius-.037);
          }
          sweep=max(sweep,Math.abs(paddle.position.x));
          bottom=min(bottom,paddle.position.y);
          high=max(high,paddle.position.y);
          for(const p of ends)for(let i=0;i<p.count;i++) {
            v.fromBufferAttribute(p,i).applyQuaternion(paddle.quaternion).add(paddle.position);
            if(v.y>lip+.01) continue;
            depth=min(depth,v.y-base-.106);
            wall=min(wall,radius-hypot(v.x,v.z-pot.position.z));
          }
          for(let i=0;i<solids.count;i++) {
            solids.getMatrixAt(i,matrix);
            grainDepth=max(grainDepth,level.position.y-matrix.elements[13]);
          }
          // The wake must travel with the immersed blade. A static
          // rippled surface with the right height range is insufficient.
          const h=level.geometry.attributes.position;
          const axis=v.set(0,1,0).applyQuaternion(paddle.quaternion);
          const mid=paddle.position.clone().addScaledVector(axis,(level.position.y-paddle.position.y)/axis.y);
          let near=0;
          for(let i=0;i<h.count;i++) {
            const y=h.getY(i);
            if(hypot(h.getX(i)-mid.x,h.getZ(i)+pot.position.z-mid.z)<.09)near=max(near,Math.abs(y));
            crest=max(crest,y);
            low=min(low,y);
          }
          if(near>.0031)wake++;
        }
        results.push({index,role,...gaze.stats,face,sweep,wake,range:high-bottom,bend,
          stretch,minGap,worstGap,speed,depth,wall,crest,low,grainDepth,handHeight,body});
        dispose(root);
      }
      if(actions.size!==4)throw Error('Repeated task labels');
      return results;
    }""")
    browser.close()
    assert len(readings)==8
    for row in readings:
        print(row['index'], {k:round(v,5) for k,v in row.items() if k!='index'})
        assert -.0001 < row['minGap'] <= row['worstGap'] < .0004
        assert 0 < row['speed'] < .5 and row['bend'] < 28 and row['stretch'] < .003
        assert row['near'] > 180 and row['workMiss'] < 2
        assert row['far'] >= 12 and row['farMiss'] < 1.1
        assert 2 < row['headSpeed'] < 88 and 5 < row['eyeSpeed'] < 145
        assert row['face'] > .07 and row['body'] > .04 and row['handHeight'] > .025
        assert row['depth'] > .045 and row['wall'] > .028
        assert row['sweep'] > .055 and row['wake'] > 140 and row['grainDepth'] > .02
        assert row['crest'] > .008 and row['low'] < -.008
        minimum = {37:.13,47:.04,54:.024,64:.07}
        assert row['range'] > minimum[row['role']]
