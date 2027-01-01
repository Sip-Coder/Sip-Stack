"""Measure the visible outer edge of posed round grips, including hand opening."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    report = page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const {Vector3}=await import('three');
      const rigs=new WeakMap();
      for(const key of ['createCrew','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const rig=build(...args);
          rigs.set(rig.positions,rig);
          return rig;
        };
      }

      // Follow the actual indexed grip in its moving frame. Looking at root
      // clearance alone misses a visible notch where two pieces overlap.
      function inspect(body,side){
        const {attributes,index}=body.geometry;
        const g=rigs.get(attributes.position.array).groups.find(g=>g.wrist&&g.side===side);
        const n=g.to/3-g.vert;
        if(n!==681)throw Error('Unexpected grip size');
        const vertex=j=>index.getX(j)-g.vert;
        const edges=new Set();
        for(let i=g.start;i<g.end;i+=3)for(let j=0;j<3;j++){
          const a=vertex(i+j),b=vertex(i+(j+1)%3);
          if(edges.has(a*n+b)||a<0||a>=n||a===b)throw Error('Bad grip triangle');
          edges.add(a*n+b);
        }
        const segments=[];
        let open=0;
        for(const pair of edges){
          const a=Math.floor(pair/n),b=pair%n;
          if(!edges.has(b*n+a))open++;
          if(a<b||!edges.has(b*n+a))segments.push([a,b]);
        }
        const p=Array.from({length:n},()=>new Vector3());
        const centre=(i,count)=>{
          const c=new Vector3();
          for(let j=0;j<count;j++)c.add(p[i+j]);
          return c.divideScalar(count);
        };
        return ()=>{
          for(let i=0;i<n;i++)p[i].fromBufferAttribute(attributes.position,g.vert+i).multiplyScalar(1000);
          // Register at the metacarpals, so forearm twist cannot change
          // the measured depth. The earlier disconnected grip used a
          // shorter eleven-vertex ring here, the sewn hand uses twenty.
          const base=open===10?centre(82,20):centre(110,11);
          const roots=[0,1,2,3].map(f=>centre(209+96*f+8,8));
          const along=new Vector3();
          for(const root of roots)along.add(root);
          along.multiplyScalar(.25).sub(base).normalize();
          const across=roots[3].clone().sub(roots[0]);
          across.addScaledVector(along,-across.dot(along)).normalize();
          const normal=along.clone().cross(across);
          const x=[],y=[],z=[];
          for(const point of p){
            point.sub(base);
            x.push(point.dot(along));
            y.push(point.dot(across));
            z.push(point.dot(normal));
          }

          // Slice the triangle silhouette every mm, from midway down the
          // palm through the little finger's proximal segment. Compare its
          // depth to a 24 mm chord centred on each slice, from directly
          // behind the hand and from fifteen degrees on either side.
          const traces=[0,-15,15].map(angle=>({
            c:Math.cos(angle*Math.PI/180),s:Math.sin(angle*Math.PI/180),edge:Array(60).fill(-Infinity)
          }));
          for(const [a,b] of segments){
            const start=Math.max(0,Math.ceil(Math.min(x[a],x[b])));
            const end=Math.min(59,Math.floor(Math.max(x[a],x[b])));
            if(x[a]===x[b])continue;
            for(let i=start;i<=end;i++){
              const t=(i-x[a])/(x[b]-x[a]);
              const u=y[a]+t*(y[b]-y[a]),v=z[a]+t*(z[b]-z[a]);
              for(const {c,s,edge} of traces)edge[i]=Math.max(edge[i],c*u+s*v);
            }
          }
          const notch=traces.map(({edge})=>{
            let d=0;
            for(let i=12;i<edge.length-12;i++)
              d=Math.max(d,(edge[i-12]+edge[i+12])/2-edge[i]);
            if(!Number.isFinite(d))throw Error('Missing grip silhouette');
            return d;
          });
          return {open,back:notch[0],angled:Math.max(notch[1],notch[2])};
        };
      }

      const result=[];
      for(const base of [27,168])for(const id of [6,44,56,62,92]){
        const row=cast[base+id],actor=await revision(row,new AbortController().signal);
        try{
          let body;
          actor.traverse(obj=>{if(obj.geometry?.attributes.locks)body=obj;});
          const hands=(id===6?[-1]:id===92?[1]:[-1,1]).map(side=>{
            const record={actor:row.tab+' '+row.name,side,back:0,angled:0,open:0,poses:0};
            result.push(record);
            const sample=inspect(body,side);
            return t=>{
              const {open,back,angled}=sample();
              if(back>record.back){record.back=back;record.backTime=t;}
              if(angled>record.angled){record.angled=angled;record.angleTime=t;}
              record.open=open;
              record.poses++;
            };
          });
          for(const t of [0,.33,.88,1.54,2.04,2.75,3.22,3.96,4.79,5.59,6.58,7.31,8.19,9.78,10.66,11.52]){
            actor.userData.animate(t);
            for(const sample of hands)sample(t);
          }
        }finally{
          dispose(actor);
        }
      }
      return result;
    }""")
    browser.close()

print({
    'hands': len(report),
    'poses': sum(row['poses'] for row in report),
    'boundaryEdges': sorted({row['open'] for row in report}),
    'maxNotchMM': max(report, key=lambda row: row['back']),
    'maxObliqueMM': max(report, key=lambda row: row['angled']),
})
assert len(report) == 16
for row in report:
    assert row['open'] == 10, row  # Only the wrist is open.
    assert row['back'] < 3 and row['angled'] < 4.5, row
