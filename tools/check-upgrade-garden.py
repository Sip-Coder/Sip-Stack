"""A full landing, walking and scent cycle, and the faster wing and fin motions."""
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
    results = page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const T=await import('three'),{min,max,abs,PI,hypot}=Math;
      const results=[],v=new T.Vector3(),inv=new T.Matrix4(),m=new T.Matrix4();
      function vertices(n,frame,visit) {
        m.multiplyMatrices(inv.copy(frame.matrixWorld).invert(),n.matrixWorld);
        const p=n.geometry.attributes.position;
        for(let i=0;i<p.count;i++)visit(v.fromBufferAttribute(p,i).applyMatrix4(m),i);
      }
      const snapshot=root=>{
        const values=[];
        root.traverse(n=>{
          values.push(...n.matrixWorld.elements,Number(n.visible));
          const p=n.geometry?.attributes.position;
          if(p&&p.usage===T.DynamicDrawUsage)values.push(...p.array);
        });
        return values;
      };
      for(let id=398;id<=408;id++){
        const r=await revision(cast[id],new AbortController().signal);
        const at=t=>{r.userData.animate(t,1/60);r.updateMatrixWorld(true);};
        const find=name=>r.getObjectByName(name);
        at(.79);const points=snapshot(r);
        at(9.2);at(.79);const sample=snapshot(r);
        if(!points.every((p,i)=>abs(sample[i]-p)<1e-7))throw Error('Seek '+id);
        let stats={id};
        if(id<402||id===407) {
          const b=r.children[0],toe=find('Toes'),perch=find('Perch');
          const wings=[-1,1].map(s=>({s,part:find('wrist'+s),base:find('wing'+s)}));
          let gap=0,hop=0,inside=1,beat=0,bend=0,frames=0,speed=0;
          let prev=null;
          for(let k=0;k<=27*48;k++){
            const t=k/48,clock=(t+10)%27;
            at(t);
            const here=find('bird head').getWorldPosition(new T.Vector3());
            if(prev)speed=max(speed,prev.distanceTo(here)*48/b.scale.y);
            prev=here;
            for(const {s,base,part} of wings) {
              bend=max(bend,abs(part.rotation.z));beat=max(beat,abs(base.rotation.z));
              if(k%3===0)part.traverse(n=>{if(n.isMesh)vertices(n,b,p=>{inside=min(inside,p.x*s)});});
            }
            if(clock>=7||id===407)continue;
            const feet=[1,1];
            vertices(toe,perch,(p,i)=>{
              const side=toe.geometry.attributes.position.getX(i)<0?0:1;
              const d=id===399?p.y+.233:hypot(p.y+.278,p.z)-.046;
              feet[side]=min(feet[side],d);
            });
            if(clock>3.2&&clock<3.59)hop=max(hop,min(...feet));
            else {
              if(!perch.visible)throw Error('No support '+id);
              frames++;
              gap=max(gap,...feet.map(abs));
            }
          }
          Object.assign(stats,{gap,hop,inside,beat,bend,frames,speed});
        }else if(id===406) {
          const limbs=[0,1,2,3].map(i=>['Upper','Lower','Pastern','Paw'].map(key=>find(key+' '+i)));
          let limbError=0,nose=1,clearance=1,contact=4,slide=0,stride=0;
          let last=[],frames=0;
          for(let k=0;k<16.6*90;k++){
            const t=k/90;
            at(t);
            const planted=[],next=[];
            vertices(find('Nose'),r,p=>{nose=min(nose,p.y)});
            for(const [i,bones] of limbs.entries()){
              const front=i%2,d=front?[.151,.155,.054]:[.126,.153,.091];
              for(let b=0;b<3;b++){
                const end=v.set(0,-d[b],0).applyQuaternion(bones[b].quaternion).add(bones[b].position);
                limbError=max(limbError,end.distanceTo(bones[b+1].position));
              }
              const foot=bones[3];let low=1;
              vertices(foot,r,p=>{low=min(low,p.y)});
              clearance=min(clearance,low);
              if(low<1e-7){
                next[i]=foot.position.z;
                if(last[i]!==undefined)planted.push(next[i]-last[i]);
              }
            }
            contact=min(contact,next.filter(Number.isFinite).length);
            if(planted.length>1){
              slide=max(slide,max(...planted)-min(...planted));
              stride=max(stride,-min(...planted)*90);
            }
            last=next;frames++;
          }
          Object.assign(stats,{limbError,nose,clearance,contact,slide,stride,frames});
        }else if(id===402){
          const g=find('Trout').geometry,{position:p,flutter:f,troutRest:bind}=g.attributes;
          let flex=0,wave=0,stretch=0,pulse=0;
          const ring=(points,k)=>{const q=new T.Vector3();
            for(let i=k*20;i<(k+1)*20;i++)q.add(v.fromBufferAttribute(points,i));
            return q.divideScalar(20);
          };
          const length=points=>{
            let d=0;
            for(let k=1;k<=33;k++)d+=ring(points,k-1).distanceTo(ring(points,k));
            return d;
          };
          const rest=length(bind);
          for(let k=0;k<4*60;k++){
            at(k/60);
            stretch=max(stretch,abs(length(p)/rest-1));
            for(let i=0;i<p.count;i++){
              if(f.getX(i)===1)flex=max(flex,abs(p.getY(i)-bind.getY(i)));
              if(bind.getX(i)<-.60)wave=max(wave,abs(p.getZ(i)));
              if(bind.getX(i)>.49)pulse=max(pulse,abs(p.getY(i)-bind.getY(i)));
            }
          }
          Object.assign(stats,{stretch,flex,wave,pulse});
        }else{
          const wings=find('Forewing 1'),hind=find('Hindwing 1');
          const tip=find('Antenna 1');
          let legs=0,low=9,high=-9,split=0,lantern=0,dim=2,antenna=0,speed=0;
          let prev=null;
          r.traverse(n=>{if(n.name.startsWith('Tarsus '))legs++;});
          for(let k=0;k<3*120;k++){
            at(k/120);
            if(hind)split=max(split,abs(hind.rotation.z-wings.rotation.z));
            if(id===405) {
              const flux=find('Lantern').material.emissiveIntensity;
              lantern=max(lantern,flux);dim=min(dim,flux);
            }
            antenna=max(antenna,abs(tip.rotation.y));
            low=min(low,wings.rotation.z);high=max(high,wings.rotation.z);
            if(prev!==null)speed=max(speed,120*abs(wings.rotation.z-prev));
            prev=wings.rotation.z;
          }
          Object.assign(stats,{legs,low,high,split,antenna,speed,lantern,dim});
        }
        results.push(stats);
        dispose(r);
      }
      return results;
    }""")
    browser.close()
for row in results:
    print(row['id'], {k:round(v,6) for k,v in row.items() if k!='id'})
for r in results:
    i=r['id']
    if i<402 or i==407:
        assert r['beat']>.71 and r['bend']>.27 and r['inside']>.015 and r['speed']<3
        if i<402:
            assert r['frames']>300 and r['gap']<.004 and r['hop']>.077
    elif i==406:
        assert r['limbError']<1e-6 and .003<r['nose']<.05
        assert r['clearance']>-1e-6 and r['contact']>=2 and r['slide']<1e-5 and r['stride']>.27
    elif i==402:
        assert .05<r['wave']<.26 and r['stretch']<.02
        assert r['pulse']>.005 and r['flex']>.054
    else:
        assert r['legs']==6 and r['high']>.54 and r['low']<0 and r['antenna']>.07
        assert 10<r['speed']<52
        if i==405:
            assert r['lantern']>1 and r['dim']<.1
        else:
            assert r['split']>(.54 if i==404 else .15)
