"""Campus sealed bottle presentations, arm motion and eye targets, both editions."""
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
    report=page.evaluate("""async()=>{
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
      // Closest distance to the actual indexed shape at one stable grasp per
      // hand, in addition to the radial envelope sampled on every frame.
      function surface(obj){
        const g=obj.getObjectByName('Bottle body').geometry;
        const points=Array.from({length:g.attributes.position.count},(_,i)=>
          new T.Vector3().fromBufferAttribute(g.attributes.position,i));
        const triangles=[],nearest=new T.Vector3();
        for(let i=0;i<g.index.count;i+=3){
          const tri=new T.Triangle(...[0,1,2].map(k=>points[g.index.getX(i+k)]));
          if(tri.getArea()>1e-12)triangles.push(tri);
        }
        return point=>{
          let d=Infinity;
          for(const tri of triangles)
            d=Math.min(d,tri.closestPointToPoint(point,nearest).distanceToSquared(point));
          return Math.sqrt(d);
        };
      }
      const reports=[];
      const V=()=>new T.Vector3(), deg=180/Math.PI;
      for(const base of [27,168])for(const id of [91,103]){
        const row=cast[base+id],signal=new AbortController().signal;
        const check=(pass,msg)=>{if(!pass)throw Error(row.image+' '+msg)};

        const original=await model(row,signal);
        check(!original.getObjectByName('Decanter'),'prop leaked to original');
        original.userData.animate(.77);
        let old;
        original.traverse(n=>{if(rigs.has(n.geometry?.attributes.position?.array))old=n});
        const untouched=old.geometry.attributes.position.array.slice();
        const root=await revision(row,signal);
        try {
          let body;
          root.traverse(n=>{if(n.geometry?.attributes.locks)body=n;});
          const {position,stitch}=body.geometry.attributes;
          const {groups,indices}=rigs.get(position.array);
          const cycle=id===91?12.24:12.94;
          const arms=[-1,1].map(side=>{
            const hand=groups.find(g=>g.wrist&&g.side===side);
            const fore=groups.find(g=>g.name.startsWith('Forearm')&&g.side===side);
            return {side,hand,fore,first:hand.vert+(side<0?437:209)};
          });
          const cloth=root.getObjectByName('Linen service cloth');
          const bottle=root.getObjectByName('Decanter');
          const stand=root.getObjectByName('Selection stand');
          const dist=surface(bottle);
          const fabric=cloth?.geometry.attributes.position;
          check(Boolean(cloth)===(id===103),'wrong drape');
          const shoes=groups.filter(g=>g.shoe);
          const point=i=>V().fromBufferAttribute(position,i);
          const ring=(g,k)=>{
            const n=Math.max(indices[g.start+1],indices[g.start+2])-g.vert;
            const start=g.vert+n*k;
            const c=V();
            for(let i=0;i<n;i++) c.add(point(start+i));
            return c.divideScalar(n);
          };
          const {slant,length}=identity(roster[id].identity);
          const inner=-.12-.5*slant,zero=inner*(inner<0?length:1)-.046;
          const eyes=[];
          for(let i=0;i<stitch.count;i++) if(stitch.getZ(i)===-2&&stitch.getZ(i-1)!==-2)eyes.push(i);
          const fps=16,count=Math.ceil(cycle*fps)+1;
          const r={id:id+base,poses:count,drift:0,head:0,wrist:0,slow:0,fx:0,fy:0,released:1,
            right:0,surface:0,left:0,pressure:0,sink:0,through:0,floor:0,slide:0,walk:0,lift:0,
            sample:0,looks:0,eye:0};

          let prior,save,initial;
          const inverse=new T.Matrix4(),q=V(),goal=V(),home=V();
          for(let j=0;j<count;j++){
            const t=j/fps,u=t/cycle%1;
            root.userData.animate(t);
            const dz=bottle.parent.position.z;
            if(j===0)initial=dz;
            if(j===3)save=point(arms[1].hand.vert+135);
            r.walk=Math.max(r.walk,dz-initial);
            r.lift=Math.max(r.lift,bottle.position.y-1.095);
            if(u<.264||u>.776) {
              home.copy(bottle.position);
              home.z+=dz;home.y-=.138;
              r.drift=Math.max(r.drift,home.distanceTo(stand.position));
            }
            bottle.updateMatrix();
            inverse.copy(bottle.matrix).invert();
            for(const foot of shoes){
              let min=1;
              for(let k=foot.vert;k<foot.to/3;k++)min=Math.min(min,position.getY(k));
              const here=point(foot.vert);here.z+=dz;
              if(foot.flat&&min<1e-6&&Math.abs(here.y-foot.flat.y)<1e-8)
                r.slide=Math.max(r.slide,foot.flat.distanceTo(here));
              foot.flat=min<1e-6?here:null;
              foot.floor=min;
            }
            r.floor=Math.max(r.floor,Math.abs(Math.min(...shoes.map(g=>g.floor))));
            const k=42*72;
            const forward=point(k+36).sub(point(k)).normalize();
            const right=point(k+54).sub(point(k+18)).normalize(),up=forward.clone().cross(right).normalize();
            if(prior)r.head=Math.max(r.head,forward.angleTo(prior)*deg*fps);
            prior=forward;
            if(u>.388&&u<.417||u>.523&&u<.613) {
              if(u<.5)goal.set(0,.139,-.014).applyMatrix4(bottle.matrix);
              else goal.set(id===103?.231:-.385,id===103?1.524:1.615,1.896-dz);
              for(const i of eyes){
                const top=point(i+12+275),bottom=point(i+12);
                if(top.distanceTo(bottom)<.004)continue;
                const ray=forward.clone().addScaledVector(right,-stitch.getX(i+12)/10000)
                  .addScaledVector(up,zero-stitch.getY(i)/10000);
                const error=goal.clone().sub(top.lerp(bottom,.5)).angleTo(ray)*deg;
                r.eye=Math.max(r.eye,error);r.looks++;
              }
            }
            const hold=u>.265&&u<.773;
            const contact=u>.452&&u<.57;
            for(const arm of arms) {
              const {side,hand,fore,first}=arm;
              const joint=ring(fore,15),low=ring(fore,9),palm=ring(hand,12);
              const bend=joint.clone().sub(low).angleTo(palm.clone().sub(joint))*deg;
              if(side<0&&bend>r.fy){r.fy=bend;r.fyt=u}
              if(bend>r.wrist){r.wrist=bend;r.at=side*u}
              palm.z+=dz;joint.z+=dz;
              if(arm.last)r.slow=Math.max(r.slow,palm.distanceTo(arm.last)*fps);
              arm.last=palm;
              const pad=Array(5).fill(1),mesh=pad.slice();
              const capture=side<0&&hold&&!arm.captured;
              let top=1;
              for(let i=hand.vert;i<hand.to/3;i++) {
                q.fromBufferAttribute(position,i);
                const dr=Math.hypot(q.x-stand.position.x,q.z+dz-stand.position.z);
                if(dr<.177)r.through=Math.max(r.through,stand.position.y-q.y);
                q.applyMatrix4(inverse);
                const radius=Math.hypot(q.x,q.z),d=Math.max(radius-.0385,q.y-.071,-.138-q.y);
                if(side<0) {
                  if(-d>r.sink){r.sink=-d;r.sinkAt=u;r.offset=i-hand.vert}
                  if(u<.067||u>.945)r.released=Math.min(r.released,d);
                  const k=Math.floor((i-first)/144);
                  if(k>=0&&i>=first+k*144+81){
                    pad[k]=Math.min(pad[k],Math.abs(d));
                    if(capture)mesh[k]=Math.min(mesh[k],dist(q));
                  }
                }else{
                  if(-d>r.pressure){r.pressure=-d;r.hit=u}
                  if(radius>.027&&radius<.035)top=Math.min(top,Math.abs(q.y+.138));
                }
              }
              if(side<0&&hold)r.right=Math.max(r.right,...pad);
              if(capture){r.surface=Math.max(r.surface,...mesh);arm.captured=true}
              if(side>0&&contact&&!cloth)r.left=Math.max(r.left,top);
            }
            if(fabric) {
              // Use two vectors on the flat, doubled linen to recover
              // signed clearance from the cover to the posed palm.
              const at=(u,v)=>V().fromBufferAttribute(fabric,37*v+u);
              const origin=at(18,26),along=at(32,26).sub(origin).normalize();
              const across=at(18,20).sub(origin).normalize();
              const down=along.clone().cross(across);
              const hand=arms[1].hand;
              let gap=1;
              for(let i=hand.vert;i<hand.to/3;i++){
                q.fromBufferAttribute(position,i).sub(origin);
                if(Math.abs(along.dot(q))>.076||Math.abs(across.dot(q))>.061)continue;
                gap=Math.min(gap,down.dot(q));
              }
              r.fabricMin=Math.min(r.fabricMin??1,gap);
              r.fabricMax=Math.max(r.fabricMax??0,gap);
              let top=1;
              for(let i=0;i<fabric.count;i++){
                q.fromBufferAttribute(fabric,i);
                const dr=Math.hypot(q.x-stand.position.x,q.z+dz-stand.position.z);
                if(dr<.177)r.through=Math.max(r.through,stand.position.y-q.y);
                q.applyMatrix4(inverse);
                const radius=Math.hypot(q.x,q.z),d=Math.max(radius-.0385,q.y-.071,-.138-q.y);
                r.fx=Math.max(r.fx,-d);
                if(radius>.027&&radius<.035)top=Math.min(top,Math.abs(q.y+.138));
              }
              if(contact)r.left=Math.max(r.left,top);
            }
            if(contact)r.sample++;
          }
          root.userData.animate(3/fps);
          r.seek=save.distanceTo(point(arms[1].hand.vert+135));
          check(untouched.every((v,i)=>v===old.geometry.attributes.position.array[i]),'changed original');
          reports.push(Object.fromEntries(Object.entries(r).map(([k,v])=>[k,+v.toPrecision(5)])));
        }finally{dispose(original);dispose(root)}
      }
      return reports;
    }""")
    browser.close()
    for r in report:
        print(r)
    assert len(report)==4
    for r in report:
        assert r['drift']<.00001 and r['walk']>.22 and r['slide']<.00001 and r['floor']<.0001
        assert r['head']<70 and r['wrist']<28 and r['slow']<.62 and r['lift']>.18
        assert r['looks']>30 and r['eye']<1.5 and r['seek']<.00001
        assert r['sink']<.0003 and r['right']<.0009 and r['surface']<.001
        assert r['left']<.0001 and r['sample']>=20 and r['pressure']<.0002
        assert r['through']<.0001 and r['released']>.2 and r['fx']<.0002
        if r['id'] in (130,271):
            assert r['fabricMax']<.003 and r['fabricMin']>.0005
