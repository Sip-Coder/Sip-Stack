"""Solo campus student grips, arm motion and eye targets, both editions."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('url')
args=parser.parse_args()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const {model,dispose}=await import('./models.js');
      const {identity}=await import('../campus/identity.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const T=await import('three');
      const roster=await (await fetch('./campus-data/roster.json')).json();
      const rigs=new WeakMap();
      for(const key of ['createCrew','fromMesh']) {
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const rig=build(...args);
          rigs.set(rig.positions,rig);
          return rig;
        };
      }
      const reports=[];
      const V=()=>new T.Vector3(), deg=180/Math.PI;
      for(const base of [27,168])for(const id of [5,6,8]){
        const row=cast[base+id],signal=new AbortController().signal;
        const check=(pass,msg)=>{if(!pass)throw Error(row.image+' '+msg)};
        const jar=id===5, apple=id===6;
        const name=jar?'Brewing trial':apple?'Orchard apple':'Break coffee';
        const original=await model(row,signal);
        check(!original.getObjectByName(name),'prop leaked to original');
        dispose(original);
        const root=await revision(row,signal);
        try {
          const period=jar?7.34:apple?6.58:8.13;
          const side=apple?-1:1;
          let body;
          root.traverse(n=>{if(n.geometry?.attributes.locks)body=n;});
          const {position,stitch}=body.geometry.attributes;
          const {groups,indices}=rigs.get(position.array);
          const obj=root.getObjectByName(name);
          check(obj&&root.userData.upgradeAction,'missing activity');
          const hand=groups.find(g=>g.wrist&&g.side===side);
          const fore=groups.find(g=>g.name.startsWith('Forearm')&&g.side===side);
          const first=hand.vert+209;
          // Exact distal pad proximity to the rendered surface. The apple
          // has an asymmetric profile, so also check its real triangles.
          const skin=obj.getObjectByName(jar?'Trial jar':apple?'Apple peel':'Kraft sleeve');
          skin.updateMatrix();
          const triangles=[],probe=V();
          const vertex=i=>V().fromBufferAttribute(skin.geometry.attributes.position,
            skin.geometry.index.getX(i)).applyMatrix4(skin.matrix);
          for(let i=0;i<skin.geometry.index.count;i+=3){
            const tri=new T.Triangle(vertex(i),vertex(i+1),vertex(i+2));
            if(tri.getArea()>1e-14)triangles.push(tri);
          }
          const before=V(),initial=V();
          const point=i=>V().fromBufferAttribute(position,i);
          const ring=(g,k)=>{
            // The sewn hand widens from 10 to 20 vertices per ring.
            // Sample its metacarpals at the same distance from the wrist.
            const sewn=apple && g.wrist;
            const n=sewn?20:Math.max(indices[g.start+1],indices[g.start+2])-g.vert;
            const start=g.vert+(sewn?122:n*k);
            const c=V();
            for(let i=0;i<n;i++) c.add(point(start+i));
            return c.divideScalar(n);
          };
          const {slant,length}=identity(roster[id].identity);
          const inner=-.12-.5*slant,zero=inner*(inner<0?length:1)-.046;
          const eyes=[];
          for(let i=0;i<stitch.count;i++) if(stitch.getZ(i)===-2&&stitch.getZ(i-1)!==-2)eyes.push(i);
          const fps=24, prev=V(),turn=new T.Quaternion(),reference=V();
          let target=V(),previousHead=V(), minHeight=Infinity,maxHeight=0,maxPad=0,hits=0,level=0;
          let worst=0,closest=Infinity,slip=0,speed=0,spin=0,bend=0,miss=0,away=0,headSpeed=0;
          const count=Math.ceil(period*fps)+4;
          for(let j=0;j<count;j++){
            const t=j/fps,u=t/period;
            root.userData.animate(t);
            obj.updateMatrix();
            const inverse=obj.matrix.clone().invert();
            minHeight=Math.min(minHeight,obj.position.y);maxHeight=Math.max(maxHeight,obj.position.y);
            const origin=point(first+8*8).applyMatrix4(inverse);
            if(j){
              slip=Math.max(slip,reference.distanceTo(origin));
              speed=Math.max(speed,prev.distanceTo(obj.position)*fps);
              spin=Math.max(spin,turn.angleTo(obj.quaternion)*deg*fps);
            }else {
              reference.copy(origin);before.copy(obj.position);
              initial.copy(point(eyes[0]));
            }
            prev.copy(obj.position);
            turn.copy(obj.quaternion);
            const joint=ring(fore,15), low=ring(fore,9), palm=ring(hand,12);
            bend=Math.max(bend,joint.clone().sub(low).angleTo(palm.sub(joint))*deg);
            // Contact is measured independently on all five posed tubes.
            for(let f=0;f<5;f++){
              const start=first+96*f;
              let gap=Infinity,meshGap=Infinity;
              for(let i=start;i<start+(f===4?88:96);i++){
                const p=point(i).applyMatrix4(inverse),{x,y,z}=p;
                if(!j&&i>=start+7*8)for(const tri of triangles)
                  meshGap=Math.min(meshGap,tri.closestPointToPoint(p,probe).distanceTo(p));
                const radius=jar?.025:apple?.0408*Math.sqrt(Math.max(0,1-(y/.0419)**2))*(1+.069*y/.0419)
                  :.0348+.0028*(y+.038)/.073;
                const d=Math.hypot(x,z)-radius;
                closest=Math.min(closest,d);
                if(i>=start+7*8)gap=Math.min(gap,d);
              }
              if(!j)maxPad=Math.max(maxPad,meshGap);
              worst=Math.max(worst,Math.abs(gap));
            }
            const k=42*72;
            const forward=point(k+36).sub(point(k)).normalize();
            const right=point(k+54).sub(point(k+18)).normalize(),up=forward.clone().cross(right).normalize();
            if(j)headSpeed=Math.max(headSpeed,forward.angleTo(previousHead)*deg*fps);
            previousHead.copy(forward);
            target.set(0,jar?.082:apple?.018:.069,0).applyMatrix4(obj.matrix);
            for(const i of eyes){
              const top=point(i+12+275),bottom=point(i+12);
              if(top.distanceTo(bottom)<.004)continue;
              const ray=forward.clone().addScaledVector(right,-stitch.getX(i+12)/10000)
                .addScaledVector(up,zero-stitch.getY(i)/10000);
              if(jar&&u>.35&&u<.60)level=Math.max(level,Math.abs(target.y-.5*(top.y+bottom.y)));
              const error=target.clone().sub(top.lerp(bottom,.5)).angleTo(ray)*deg;
              if(jar?u>.28&&u<.6:apple?u>.2&&u<.59:u>.22&&u<.318){
                miss=Math.max(miss,error);
                hits++;
              }
              if(u>.81)away=Math.max(away,error);
            }
          }
          root.userData.animate(0);
          check(before.distanceTo(obj.position)<1e-6&&initial.distanceTo(point(eyes[0]))<1e-6,'non-repeatable seek');
          const lift=maxHeight-minHeight;
          const metrics={cast:base+id,level,count,hits,miss,away,speed,spin,bend,headSpeed,slip,worst,closest,maxPad,lift};
          const detail=JSON.stringify(metrics);
          check(hits>20&&miss<7&&away>31&&level<.03,'eye targets '+detail);
          check(speed<.42&&spin<65&&bend<42&&headSpeed<100&&lift>.13,'reach '+detail);
          check(slip<.0001&&worst<.0018&&closest>-.0012&&maxPad<.0016,'grip '+detail);
          reports.push(Object.fromEntries(Object.entries(metrics).map(([k,v])=>[k,+v.toPrecision(4)])));
        }finally{dispose(root);}
      }
      return reports;
    }"""))
    browser.close()
