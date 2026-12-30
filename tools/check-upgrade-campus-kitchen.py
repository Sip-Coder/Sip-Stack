"""Measure real posed hand, tool and liquid geometry on both campuses."""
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
        const stats={headSpeed:0,eyeSpeed:0,near:0,far:0,workMiss:0,farMiss:0,left:0,right:0};
        const visitor=new T.Vector3(0,1.66,1.68);
        // The innermost ring of the scoop or meniscus closes on a
        // single centre. Take it from the posed prop itself.
        function center(tool,name) {
          const pos=tool.getObjectByName(name).geometry.attributes.position;
          return new T.Vector3().fromBufferAttribute(pos,pos.count-1)
            .applyQuaternion(tool.quaternion).add(tool.position);
        }
        const raycaster=new T.Raycaster();
        function aim(t) {
          const [a,b]=utensils;
          if(role===0) {
            if(t<3.38||t>5.67)return visitor;
            if(t>4.26&&t<4.65)return center(a,'Spoon cup');
          } else if(role===1) {
            const dy=a.position.y-b.position.y;
            if(Math.abs(dy)<.2)return;
            const glass=dy>0?a:b;
            return center(glass,'Sample liquid');
          } else {
            if(t>4.38&&t<5.31)return visitor;
            if(t>3.29&&t<6.36)return;
            const surface=root.getObjectByName('Stirred surface');
            surface.updateWorldMatrix(true,false);
            const axis=new T.Vector3(0,1,0).applyQuaternion(a.quaternion);
            raycaster.set(a.position.clone().addScaledVector(axis,.54),axis.negate());
            return raycaster.intersectObject(surface,false)[0].point;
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
              stats.near++;stats.workMiss=max(stats.workMiss,miss);
              if(role===1) stats[target.x<0?'right':'left']++;
            }
          }
        }
        return {read,stats};
      }
      const results=[];
      for(const [index,row] of cast.entries()) {
        if(!['Uni','Sip Academy'].includes(row.tab)||!/-[012][.]webp$/.test(row.image)) continue;
        const role=Number(row.image.at(-6)), root=await revision(row,new AbortController().signal);
        const {groups,positions:P,indices:I}=rig;
        const tool=name=>root.getObjectByName(name);
        const utensils=role===0?[tool('Beech spoon')]:role===1?[tool('Blue sample'),tool('Amber sample')]:[tool('Paddle'),tool('Paddle')];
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
          return {obj,hand,fore,offset:role===2?(j?.37:.623):0};
        });
        // The waving hand has an indexed web. Its last full ring
        // before the knuckles spans vertices 142–161.
        const free=role===0&&groups.find(g=>g.name==='Hand L'),level=tool('Stirred surface');
        if(level) {
          const pot=tool('Copper pot'), matrix=new T.Matrix4();
          pot.geometry.computeBoundingBox();
          const base=pot.geometry.boundingBox.min.y;
          let contact=0, feet=0;
          for(const support of pot.parent.children) if(support.isInstancedMesh) {
            support.geometry.computeBoundingBox();
            for(let j=0;j<support.count;j++) {
              support.getMatrixAt(j,matrix);
              const box=support.geometry.boundingBox.clone().applyMatrix4(matrix);
              if(Math.abs(box.min.y)<1e-5) feet++;
              if(Math.abs(box.max.y-base)<1e-5&&box.min.z<.42&&box.max.z>.74)contact++;
            }
          }
          if(feet!==4||contact!==1)throw Error('Missing bench support '+feet+'/'+contact);
        }
        let worstGap=-1,minGap=1,bend=0,speed=0,stretch=0,wave=0,water=0,wall=1,depth=1,crest=0,low=0;
        const point=new T.Vector3(),last=new T.Vector3(),head=groups.find(g=>g.name==='Portrait');
        let face=1,sweep=0,wake=0,freeSpeed=0,minTilt=1,travel=0;
        const gaze=sight(root,role,utensils);
        const dt=1/18;
        for(let k=0;k<(role===2?198:129);k++) {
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
                if(Math.abs(v.y-offset)<.06)gap=min(gap,hypot(v.x,v.z)-(role?.018:.015));
              }
              worstGap=max(worstGap,gap);
              minGap=min(minGap,gap);
            }
            if(role===1) {
              const back=ring({first:hand[0].first+309,n:24,rows:1},0).sub(obj.position).applyQuaternion(inv);
              if(Math.abs(back.z)/hypot(back.x,back.z)>.003)throw Error('Slipping scale '+index);
              travel=max(travel,obj.position.y);
              minTilt=min(minTilt,v.set(0,1,0).applyQuaternion(obj.quaternion).y);
              const fill=obj.getObjectByName('Sample liquid').geometry.attributes.position;
              for(let i=0;i<fill.count;i++)if(fill.getY(i)>.04) {
                v.fromBufferAttribute(fill,i).applyQuaternion(obj.quaternion);
                const up=new T.Vector3(0,.063,0).applyQuaternion(obj.quaternion);
                water=max(water,Math.abs(v.y-up.y));
              }
            }
          }
          if(free) {
            const palm=ring({first:free.vert+142,n:20,rows:1},0);
            wave=max(wave,palm.y);
            if(k)freeSpeed=max(freeSpeed,palm.distanceTo(last)/dt);
            last.copy(palm);
          }
          if(level) {
            const paddle=utensils[0],p=paddle.geometry.attributes.position;
            inv.copy(paddle.quaternion).invert();
            for(let i=head.from;i<head.to;i+=3) {
              v.fromArray(P,i).sub(paddle.position).applyQuaternion(inv);
              face=min(face,hypot(v.x,max(0,v.y-.736),v.z)-.022);
            }
            sweep=max(sweep,Math.abs(paddle.position.x));
            for(let i=0;i<p.count;i++) {
              v.fromBufferAttribute(p,i).applyQuaternion(paddle.quaternion).add(paddle.position);
              if(v.y>1.125)continue;
              depth=min(depth,v.y-.858);
              const inner=min(.214,.17+(v.y-.91)*.236);
              wall=min(wall,inner-hypot(v.x,v.z-.58));
            }
            const h=level.geometry.attributes.position;
            // The high point must travel with the immersed blade. A static
            // rippled surface with the right height range is insufficient.
            const axis=v.set(0,1,0).applyQuaternion(paddle.quaternion);
            const mid=paddle.position.clone().addScaledVector(axis,(1.082-paddle.position.y)/axis.y);
            let near=-Infinity;
            for(let i=0;i<h.count;i++) {
              const y=h.getY(i);
              if(hypot(h.getX(i)-mid.x,h.getZ(i)+.58-mid.z)<.073)near=max(near,y);
              crest=max(crest,y);
              low=min(low,y);
            }
            if(near>.003)wake++;

          }
        }
        results.push({index,role,...gaze.stats,face,sweep,wake,freeSpeed,minTilt,travel,bend,stretch,minGap,worstGap,speed,wave,water,depth,wall,crest,low});
        dispose(root);
      }
      return results;
    }""")
    browser.close()
    assert len(readings)==6
    for row in readings:
        print(row['index'], {k:round(v,5) for k,v in row.items() if k!='index'})
        assert -.0001 < row['minGap'] <= row['worstGap'] < .0004
        assert 0 < row['speed'] < .65 and row['bend'] < 28 and row['stretch'] < .003
        assert row['near'] >= 10 and row['workMiss'] < 1.8
        assert 2 < row['headSpeed'] < 86 and 5 < row['eyeSpeed'] < 148
        if row['role']!=1:
            assert row['far'] >= 16 and row['farMiss'] < 1.1
        if row['role']==0:
            assert row['wave'] > 1.48 and 0 < row['freeSpeed'] < 3.5
        elif row['role']==1:
            assert min(row['left'],row['right']) > 60
            assert row['minTilt'] < .971 and row['travel'] > 1.36 and row['water'] < .0011
        else:
            assert row['face'] > .045 and row['sweep'] > .06 and row['wake'] >= 190
            assert row['depth'] > .03 and row['wall'] > .005
            assert row['crest'] > .007 and row['low'] < -.012
