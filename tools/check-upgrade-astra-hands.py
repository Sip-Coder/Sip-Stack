"""Check the moving guide hands where they meet the Villa Solara sleeves."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.on('console',lambda msg: print(msg.text,flush=True) if msg.type=='log' else None)
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const vec=()=>new T.Vector3();
      for(const name of ['Sippy','Roma']) {
        const row=cast.find(r=>r.tab==='Astra' && r.name===name);
        const actor=await revision(row,new AbortController().signal);
        const check=(ok,msg)=>{if(!ok)throw Error(name+' '+msg)};
        function study(pocket) {
          const hand=actor.getObjectByName(pocket?'Pocket hand':'Guide hand');
          const sleeve=hand.parent.geometry,first=sleeve.groups[0].count;
          const {position,normal,stitch}=hand.geometry.attributes;
          const index=hand.geometry.index.array;
          const count=position.count;
          const points=Array.from({length:count},vec),edges=new Set(),adj=new Map(),faces=[];
          for(let i=0;i<index.length;i+=3) {
            const ids=[index[i],index[i+1],index[i+2]];
            faces.push({ids,points:ids.map(i=>points[i])});
            for(let j=0;j<3;j++) {
              const a=ids[j],b=ids[(j+1)%3],key=a*count+b;
              check(a!==b && !edges.has(key),'inconsistent edge');
              edges.add(key);
              if(!adj.has(a))adj.set(a,[]);
              adj.get(a).push(b);
            }
          }
          const rim=new Set();
          for(const [a,others] of adj)for(const b of others)if(!edges.has(b*count+a)) {
            check(!rim.has(a),'unexpected opening');
            rim.add(a);
          }
          const used=new Set([0]);
          for(const a of used)for(const b of adj.get(a))used.add(b);
          check(used.size===adj.size && rim.size===(pocket?56:24) &&
            used.size-(edges.size+rim.size)/2+faces.length===(pocket?0:1),'detached or bridged fingers');
          // The nail and cuticle chart stays on the same skin as each tip.
          const plates=new Set();
          for(const i of used) {
            if(stitch.getY(i)>14800&&stitch.getW(i)<-20400)plates.add(i);
          }
          let nails=0;
          while(plates.size) {
            const stack=[plates.values().next().value];
            nails++;
            while(stack.length) {
              const v=stack.pop();
              if(plates.delete(v))stack.push(...adj.get(v));
            }
          }
          check(nails===(pocket?1:5),'nail count '+nails);
          const vecA=vec(),vecB=vec(),vecC=vec(),axis=vec(),hit=vec();
          const ray=new T.Ray();
          function crosses(tri,other){
            for(let i=0;i<3;i++){
              const length=axis.subVectors(tri[(i+1)%3],tri[i]).length();
              ray.set(tri[i],axis.normalize());
              if(ray.intersectTriangle(other[0],other[1],other[2],false,hit)){
                const at=hit.distanceTo(ray.origin);
                if(at>1e-7 && at<length-1e-7)return true;
              }
            }
            return false;
          }
          let minFacing=1, maxStretch=0, travel=[0,0,0,0,0], lengths,initial,saved;
          const center=(i,n=8)=>{
            const v=vec();
            for(let j=0;j<n;j++)v.add(points[i+j]);
            return v.divideScalar(n);
          };
          const samples=pocket?0:24*8;
          for(let k=0;k<=samples;k++){
            const t=k/8;
            actor.userData.animate(t);
            if(!k) saved=position.array.slice();
            for(const i of used){
              points[i].fromBufferAttribute(position,i);
              check(Number.isFinite(points[i].length()),'invalid skin vertex');
              check(Math.abs(vecA.fromBufferAttribute(normal,i).length()-1)<.01,'invalid skin normal');
            }
            for(const i of rim){
              let j=first+6*((i-681+18)%24);
              if(pocket){
                // Match the wrist and the existing hidden edge inside the pocket.
                check(i<28||i>=420&&i<448,'new opening in pocket hand');
                j=first+6*(i%28)+(i<28?0:14*28*6+5);
              }
              check(points[i].equals(vecA.fromBufferAttribute(sleeve.attributes.position,j)),'open wrist');
            }
            for(const face of faces){
              const [a,b,c]=face.points;
              const outward=vecA.subVectors(b,a).cross(vecB.subVectors(c,a)).normalize();
              vecC.setScalar(0);
              for(const j of face.ids)vecC.add(vecB.fromBufferAttribute(normal,j));
              const facing=outward.dot(vecC.normalize());
              check(facing>0,'folded triangle '+face.ids+' at '+t);
              minFacing=Math.min(minFacing,facing);
              face.x=Math.min(a.x,b.x,c.x);face.xx=Math.max(a.x,b.x,c.x);
              face.y=Math.min(a.y,b.y,c.y);face.yy=Math.max(a.y,b.y,c.y);
              face.z=Math.min(a.z,b.z,c.z);face.zz=Math.max(a.z,b.z,c.z);
            }
            faces.sort((a,b)=>a.y-b.y);
            for(let i=0;i<faces.length;i++){
              const a=faces[i];
              for(let j=i+1;j<faces.length;j++){
                const b=faces[j];
                if(b.y>a.yy)break;
                if(b.x>a.xx||b.xx<a.x||b.z>a.zz||b.zz<a.z)continue;
                let shared=0;
                for(const v of a.ids)if(b.ids.includes(v))shared++;
                if(shared<2 && (crosses(a.points,b.points)||crosses(b.points,a.points)))
                  check(false,'crossing '+a.ids+' and '+b.ids+' at '+t);
              }
            }
            if(pocket)continue;
            const wrist=center(22,20),x=vec().subVectors(points[32],points[22]).normalize();
            const z=x.clone().cross(center(62,20).sub(wrist)).normalize(),y=z.clone().cross(x);
            const distances=[];
            for(let f=0;f<5;f++){
              const base=209+96*f;
              const joints=[1,3,6,f===4?10:11].map(k=>center(base+8*k));
              for(let j=1;j<4;j++)distances.push(joints[j].distanceTo(joints[j-1]));
              const d=joints.at(-1).sub(wrist),tip=new T.Vector3(d.dot(x),d.dot(y),d.dot(z));
              initial??=[];
              initial[f]??=tip;
              travel[f]=Math.max(travel[f],tip.distanceTo(initial[f])*1000);
            }
            lengths??=distances;
            distances.forEach((d,i)=>maxStretch=Math.max(maxStretch,Math.abs(lengths[i]-d)*1000));
          }
          if(pocket){
            console.log(JSON.stringify({name,pocket,nails,minFacing,triangles:faces.length}));
            return;
          }
          check(position.array.every((x,i)=>x===saved[i]),'changed on loop');
          actor.userData.animate(2);
          const pose=position.array.slice();
          actor.userData.animate(22);
          actor.userData.animate(2);
          check(position.array.every((x,i)=>x===pose[i]),'changed on seek');
          console.log(JSON.stringify({name,poses:samples+1,triangles:faces.length*(samples+1),minFacing,maxStretch,travel}));
          check(Math.min(...travel)>5 && maxStretch<.5,'stiff or stretched digit');
        }
        study(false);
        study(true);
        dispose(actor);
      }
    }""")
    browser.close()
