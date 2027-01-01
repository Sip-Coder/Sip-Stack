"""Check the posed, indexed free hands of both campus casts in Chromium."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
parser.add_argument("--seated", action="store_true", help="Check both hands of the paired café guests")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    result = page.evaluate("""async seated => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const {Vector3,Ray}=await import('three');
      // Checkout revisions can include a second actor. Keep the selected rig.
      let rig;
      for(const key of ['createCrew','createVisitor','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const r=build(...args);
          rig??=r;
          return r;
        };
      }
      // Keep the original free-hand sample separate from the seated pass.
      // Several of those share the same source vertex count as an idle hand.
      const jobs=new Map();
      for(const id of [3,11,14,15,17,19,20,21,23,24,25,26,27,28,29,30,31,32,79])jobs.set(id,'RL');
      for(const id of [4,5,7,8,9,10,16,18,22,71])jobs.set(id,'R');
      for(const id of [0,6,70,72,73,74,76,78,80,81,89,98])jobs.set(id,'L');
      if(seated){
        jobs.clear();
        for(const id of [12,13,84,85,99,100,101,102])jobs.set(id,'RL');
      }
      const report={actors:0,hands:0,poses:0,triangles:0,minFacing:1,normalError:0,driftMM:0,
        replayMM:0,minFingerMM:Infinity,minDifferenceMM:Infinity,gestures:[]};
      const {min,max,abs}=Math, vec=()=>new Vector3();
      const times=[0,.18,.55,1.03,1.82,2.36,2.65,3.79,4.1,5.41,6.15,7.41,8.03,9.85];
      if(seated)times.push(3.15,8.76,10.4);
      const wave=Array.from({length:53},(_,k)=>k/8);
      function handStudy(g,geo,label){
        const check=(ok,why)=>{if(!ok)throw Error(label+' '+why)};
        const first=g.vert, end=g.to/3, stride=end-first;
        const I=geo.index.array, P=geo.attributes.position.array, N=geo.attributes.normal.array;
        check(stride===681&&g.from===first*3,'unexpected hand layout');
        check(I===rig.indices&&P===rig.positions&&N===rig.normals,'detached draw buffers');
        // A single connected, consistently wound disc, open only at the
        // ten wrist edges. Count only vertices referenced by the draw.
        const neighbours=new Map(),edges=new Set();
        function edge(a,b){
          check(a>=0&&a<stride&&a!==b,'bad index '+a+' -> '+b);
          const key=a*stride+b;
          check(!edges.has(key),'duplicate oriented edge '+a+' -> '+b);
          edges.add(key);
          if(!neighbours.has(a))neighbours.set(a,[]);
          neighbours.get(a).push(b);
        }
        for(let i=g.start;i<g.end;i+=3) {
          const a=I[i]-first,b=I[i+1]-first,c=I[i+2]-first;
          edge(a,b);edge(b,c);edge(c,a);
        }
        const border=new Set();
        for(const [a,others] of neighbours)for(const b of others){
          if(edges.has(b*stride+a))continue;
          check(a<10&&b<10&&[1,9].includes(abs(a-b))&&!border.has(a),'open seam '+a+' -> '+b);
          border.add(a);
        }
        check(border.size===10,'missing wrist');
        const visit=new Set([0]);
        for(const v of visit)for(const w of neighbours.get(v))visit.add(w);
        check(visit.size===neighbours.size,'disconnected hand');
        check(visit.size-(edges.size+border.size)/2+edges.size/3===1,'non-disc hand');
        const used=Array.from(visit,v=>first+v);
        const fingers=Array.from({length:5},(_,f)=>{
          const base=209+96*f;
          const rings=[1,3,6,f===4?10:11];
          // Web and thumb roots share indices with the palm.
          for(let j=1;j<=rings[3];j++)for(let i=0;i<8;i++)
            check(visit.has(base+8*j+i),'unused digit vertex '+(base+8*j+i));
          return rings.map(r=>({start:first+base+8*r,p:vec()}));
        });
        const p=vec(),a=vec(),b=vec(),c=vec();
        function centre(start,count,v){
          v.set(0,0,0);
          for(let j=0;j<count;j++)v.add(p.fromArray(P,3*(start+j)));
          return v.divideScalar(count);
        }
        // Sweep the posed triangle bounds. Shared edges are intentional,
        // but even a pair sharing one vertex can cross away from that vertex.
        const points=Array.from({length:stride},vec),faces=[];
        for(let i=g.start;i<g.end;i+=3){
          const ids=[I[i]-first,I[i+1]-first,I[i+2]-first];
          faces.push({ids,p:ids.map(v=>points[v])});
        }
        const ray=new Ray(),hit=vec(),normal=vec(),mean=vec();
        function pierces(edges,[u,v,w]){
          for(let i=0;i<3;i++){
            ray.origin.copy(edges[i]);
            ray.direction.subVectors(edges[(i+1)%3],ray.origin);
            const length=ray.direction.length();
            ray.direction.divideScalar(length);
            if(!ray.intersectTriangle(u,v,w,false,hit))continue;
            const distance=hit.distanceTo(ray.origin);
            if(distance>1e-7&&distance<length-1e-7)return true;
          }
          return false;
        }
        function surface(t){
          for(const f of faces){
            const [p,q,r]=f.p;
            normal.crossVectors(a.subVectors(q,p),b.subVectors(r,p));
            mean.setScalar(0);
            for(const id of f.ids)mean.add(c.fromArray(N,3*(first+id)));
            const facing=normal.normalize().dot(mean.normalize());
            if(!(facing>0))check(false,'inverted or collapsed face '+f.ids+' t='+t);
            report.minFacing=min(report.minFacing,facing);
            f.x=min(p.x,q.x,r.x); f.x1=max(p.x,q.x,r.x);
            f.y=min(p.y,q.y,r.y); f.y1=max(p.y,q.y,r.y);
            f.z=min(p.z,q.z,r.z); f.z1=max(p.z,q.z,r.z);
          }
          faces.sort((a,b)=>a.y-b.y);
          for(let i=0;i<faces.length;i++){
            const a=faces[i];
            for(let j=i+1;j<faces.length;j++){
              const b=faces[j];
              if(b.y>a.y1)break;
              if(a.x>b.x1||b.x>a.x1||a.z>b.z1||b.z>a.z1)continue;
              let shared=0;
              for(const v of a.ids)if(b.ids.includes(v))shared++;
              if(shared<2&&(pierces(a.p,b.p)||pierces(b.p,a.p)))
                check(false,'crossed faces '+a.ids+' and '+b.ids+' t='+t);
            }
          }
        }
        const x=vec(),y=vec(),z=vec(),wrist=vec(),delta=vec();
        let saved,initial,lengths;
        const motion=[0,0,0,0,0];
        let separate=0,drift=0;
        function read(t,replay=false){
          for(const v of used){
            const n=p.fromArray(N,v*3).length();
            if(!Number.isFinite(points[v-first].fromArray(P,v*3).lengthSq())||!(abs(n-1)<.01))
              check(false,'position or normal at '+v+' t='+t);
            report.normalError=max(report.normalError,abs(n-1));
          }
          if(replay){
            for(const v of used)report.replayMM=max(report.replayMM,
              1000*a.fromArray(P,3*v).distanceTo(b.fromArray(saved,3*(v-first))));
            return;
          }
          surface(t);
          report.poses++;
          report.triangles+=(g.end-g.start)/3;
          if(t===1.82)saved=P.slice(g.from,g.to);
          for(const finger of fingers)for(const {start,p} of finger)centre(start,8,p);
          // Measure actual joint separations and tip movement relative to
          // the palm. Translating or rotating a rigid hand cannot pass.
          const spans=fingers.flatMap(d=>d.slice(1).map(({p},i)=>p.distanceTo(d[i].p)));
          lengths??=spans;
          spans.forEach((s,i)=>{
            check(s>.004&&s<.065,'implausible segment '+i+' '+s+' m at t='+t);
            drift=max(drift,1000*abs(s-lengths[i]));
          });
          centre(first,10,wrist);
          // Across the wrist, then along the fixed palm to its third row.
          // The reference must not turn with the moving finger roots.
          x.subVectors(points[5],points[0]).normalize();
          z.crossVectors(x,centre(first+22,20,y).sub(wrist)).normalize();
          y.crossVectors(z,x);
          const tips=fingers.map(d=>{
            delta.subVectors(d[3].p,wrist);
            return new Vector3(delta.dot(x),delta.dot(y),delta.dot(z)).multiplyScalar(1000);
          });
          initial??=tips.map(v=>v.clone());
          for(const [i,tip] of tips.entries()){
            tip.sub(initial[i]);
            motion[i]=max(motion[i],tip.length());
          }
          separate=max(separate,tips[0].distanceTo(tips[3]));
        }
        function finish(id,side){
          report.hands++;
          report.minFingerMM=min(report.minFingerMM,...motion);
          report.minDifferenceMM=min(report.minDifferenceMM,separate);
          report.driftMM=max(report.driftMM,drift);
          check(drift<.65,'segment length drift '+drift+' mm');
          check(min(...motion)>1.5&&separate>2,'rigid or identical fingers '+motion+' '+separate);
          if((id===0&&side==='L')||(id===31&&side==='R')||(id===32&&side==='L')||id===98){
            report.gestures.push({label,motion,separate});
            check(min(...motion)>10,'gesture never opens '+motion);
          }
        }
        return {read,finish};
      }
      for(const base of [27,168])for(const [id,sides] of jobs){
        rig=null;
        const actor=await revision(cast[base+id],new AbortController().signal);
        let geo;
        actor.traverseVisible(n=>{if(n.geometry?.attributes.position?.array===rig.positions)geo=n.geometry});
        const hands=Array.from(sides,side=>handStudy(
          rig.groups.find(g=>g.name==='Hand '+side),geo,[base+id,cast[base+id].name,side].join(' ')));
        const dense=[0,31,32].includes(id);
        const poses=dense?[...new Set([...times,...wave])].sort((a,b)=>a-b):times;
        for(const t of poses){
          actor.userData.animate(t);
          for(const h of hands)h.read(t);
        }
        actor.userData.animate(1.82);
        hands.forEach((h,i)=>{h.read(1.82,true);h.finish(id,sides[i])});
        dispose(actor);
        report.actors++;
      }
      return report;
    }""", args.seated)
    browser.close()
    print(result)
    if args.seated:
        assert result["actors"] == 16 and result["hands"] == 32
        assert result["poses"] == 544 and result["triangles"] == 685440
    else:
        assert result["actors"] == 82 and result["hands"] == 120
        assert result["poses"] == 2200 and result["triangles"] == 2772000
        assert len(result["gestures"]) == 8
    assert result["replayMM"] < .01
